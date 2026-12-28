import { existsSync, mkdtempSync, readFileSync, readdirSync, rmSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { afterEach, beforeEach, describe, expect, it } from "vitest";
import { reasoningPath, writeReviewerOutput } from "./output.js";
import type { ReviewerResult } from "./types.js";

let dir: string;
beforeEach(() => { dir = mkdtempSync(join(tmpdir(), "roundtable-output-")); });
afterEach(() => { rmSync(dir, { recursive: true, force: true }); });

const result = (over: Partial<ReviewerResult>) =>
  ({ reviewer_id: "m", status: "ok", content: "The answer.", ...over }) as ReviewerResult;
const opts = (overwrite = false) => ({ outputDir: dir, round: 1, overwrite });

describe("writeReviewerOutput", () => {
  it("keeps reasoning out of the answer file and saves it beside it", () => {
    const { path } = writeReviewerOutput(result({ reasoning: "Private working." }), opts());
    expect(readFileSync(path, "utf8")).toBe("The answer.\n");
    expect(readFileSync(reasoningPath(path), "utf8")).toContain("Private working.");
  });

  it("gives reasoning a name that a *-ROUND_1.md copy doesn't match", () => {
    writeReviewerOutput(result({ reasoning: "Private working." }), opts());
    expect(readdirSync(dir).filter((f) => /-ROUND_1\.md$/.test(f))).toEqual(["m-ROUND_1.md"]);
  });

  it("writes no reasoning file when there is none", () => {
    const { path } = writeReviewerOutput(result({}), opts());
    expect(existsSync(reasoningPath(path))).toBe(false);
  });

  it("drops the last run's reasoning when a rerun returns none", () => {
    writeReviewerOutput(result({ reasoning: "Old." }), opts());
    const { path } = writeReviewerOutput(result({}), opts(true));
    expect(existsSync(reasoningPath(path))).toBe(false);
  });
});
