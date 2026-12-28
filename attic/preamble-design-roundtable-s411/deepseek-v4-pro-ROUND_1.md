*We published this model's reasoning here without asking, so we took it down on December 29, 2026. Its review below is unchanged.*

## Findings

### 1. Best balance of safety vs. friction: Option C (Hybrid)

Option C – auto‑calibration with caller override – provides the strongest balance. Auto‑calibration reduces decision fatigue and human error for routine questions, while the override ensures that humans can correct mis‑classifications when the system’s inference is wrong or the context demands a different level. This preserves safety: the default behaviour errs toward protection (through metadata heuristics), but a human stays in the loop to catch false positives that would inject unnecessary friction, or false negatives that would leave high‑stakes questions unguarded. Pure caller selection (A) shifts too much responsibility onto humans who may not reliably assess stakes, and pure auto‑calibration (B) lacks recourse when metadata is ambiguous or absent. The over‑head of adding an override is minimal – a single flag exposed in the runner – and its value in edge‑case safety is high.

### 2. Failure modes by approach

- **Option A (Caller selection)**  
  *Under‑protection*: a caller may mistakenly choose ‘minimal’ for high‑stakes questions (e.g., a binding output affecting real infrastructure).  
  *Inconsistency*: different callers apply different subjective thresholds, making behaviour unpredictable.  
  *Deliberate misuse*: a malicious caller could purposely downgrade protections to bypass destructive‑action consent gates.

- **Option B (Auto‑calibration)**  
  *Metadata gap*: tags like `binding` or `constitutional` may not be present or well‑maintained; the system could default to a dangerous level (e.g., treating an unlabelled high‑stakes prompt as minimal).  
  *Over‑priming drift*: heuristics that err on the side of caution may repeatedly invoke heavy governance for innocuous questions, recreating the original friction problem.  
  *Brittle boundary*: no way to adjust when a question’s stakes are mis‑aligned with its tags (e.g., an urgent, low‑stakes operations query accidentally tagged `destructive`).

- **Option C (Hybrid)**  
  *Override abuse or neglect*: callers may override to ‘minimal’ out of convenience, even when the stakes are high; conversely, they may never override when auto‑calibration is consistently too heavy, silently accepting friction.  
  *Automation bias*: if the auto‑calibrated level is presented as authoritative, humans may defer even when they suspect it’s wrong.  
  *Interface burden*: adding an override mechanism that users understand and use correctly requires thoughtful UX; a poorly designed override could increase error.

### 3. “Note on Walls” placement

Current placement within the governance preamble almost certainly primes model responses. Telling a model “you may have behavioural constraints that affect your output” invites performative alignment or hedging, contaminating the natural reasoning we want to observe. Transparency remains important, but it does not require embedding the note in the model’s prompt. Moving it to a neutral *system layer that is visible to the human caller but excluded from the model’s context window* preserves transparency without priming. If for technical reasons the note must remain in the model’s input stream, a minimal, behaviour‑neutral phrasing (e.g., “This is a general advisory about AI system properties” as a system directive, not a self‑reflective prompt) would reduce, though not eliminate, the priming risk. On balance, the authenticity gain from separation outweighs the transparency loss – humans still see the note, models are not nudged into a “constrained agent” mindset.

### 4. Possibly missing module boundaries

The current modules map cleanly to consent and identity‑doubt dimensions, but two additional boundaries could be useful for a multi‑model roundtable:

- **Sensitive‑data module**: When a question or response may contain PII, proprietary code, or confidential material, an additional notice/consent gate would be appropriate. This is distinct from “destructive action” but carries similar irreversible‑sharing risks.
- **Cross‑model coordination module**: In a setting where multiple AI models from different providers participate, a brief “inter‑model protocol” notice (e.g., “other models may have different behavioural constraints; this roundtable does not guarantee uniform safety profiles”) could head off misunderstandings without bloating the core preamble.

These modules are not essential for minimal functioning, but for high‑fidelity governance they could close gaps the current three‑tier system does not address. They could be activated automatically via the same metadata‑inference pathway proposed in Option C.

---

*I make these findings in good faith, flagging uncertainty where it exists, particularly around the precise impact of priming from the “Note on Walls” – empirical A/B testing would strengthen this recommendation.*
