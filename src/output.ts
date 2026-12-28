import { existsSync, mkdirSync, rmSync, writeFileSync } from "node:fs";
import { dirname, join } from "node:path";
import type { ReviewerResult } from "./types.js";

export interface WriteOptions {
  manifestPath?: string;
  outputDir?: string;
  round: number;
  overwrite: boolean;
}

export function outputPath(opts: WriteOptions, reviewerId: string): string {
  // Outputs live alongside the manifest, or in outputDir if specified (for tier-based runs)
  const baseDir = opts.outputDir ?? (opts.manifestPath ? dirname(opts.manifestPath) : ".");
  return join(baseDir, `${reviewerId}-ROUND_${opts.round}.md`);
}

// Reasoning gets its own file, because answer files get copied and published whole.
// The name doesn't match *-ROUND_N.md, and .gitignore covers it.
export function reasoningPath(answerPath: string): string {
  return answerPath.replace(/\.md$/, ".reasoning.md");
}

export function writeReviewerOutput(
  result: ReviewerResult,
  opts: WriteOptions,
): { path: string; written: boolean; reason?: string } {
  if (result.status !== "ok") {
    return { path: "", written: false, reason: `reviewer status: error — ${result.error}` };
  }
  const path = outputPath(opts, result.reviewer_id);
  if (existsSync(path) && !opts.overwrite) {
    return { path, written: false, reason: "file exists; pass --overwrite to allow" };
  }
  mkdirSync(dirname(path), { recursive: true });
  writeFileSync(path, `${(result.content ?? "").trim()}\n`, "utf8");
  const reasoning = (result.reasoning ?? "").trim();
  if (reasoning) {
    writeFileSync(reasoningPath(path), `<reasoning>\n${reasoning}\n</reasoning>\n`, "utf8");
  } else {
    rmSync(reasoningPath(path), { force: true });
  }
  return { path, written: true };
}
