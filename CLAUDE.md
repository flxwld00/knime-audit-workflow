# KNIME Audit Workflow Documentation Pipeline

## PROJECT OVERVIEW

This project documents KNIME audit test workflows into comprehensive, non-technical audit documentation. The raw workflow folder is at `./workflow/`. Documentation is produced by a 6-phase pipeline (Phase 0–5) using specialized sub-agents. A human-authored `manual_context.json` provides authoritative audit objectives and control mappings that flow downward through every phase. The first five phases produce written documentation; the optional sixth phase injects node descriptions back into the KNIME workflow files for in-UI visibility.

## Workflow Context

### Summary
This workflow is useful to identify transactions that contain incorrect total amounts. It can be applied to a wide variety of data (e.g., invoices, purchase orders, accounts receivable etc.)
This analytic identifies transactions where the total amount is incorrect based on a comparison with the calculated amount (unit quantity multiplied by unit price). These types of errors can be either unintentional or deliberate.

### Typical Logic (Components in the highest layer)
1. File Upload
2. Statistics of Dataset
3. Data Validation
4. Field Selection
5. Incorrect Totals
6. Analysis Dashboard & Report

## AVAILABLE SUB-AGENTS

This project has 5 custom sub-agents defined in `.claude/agents/`:

| Agent | Name | Purpose |
|-------|------|---------|
| `scout` | Workflow Scanner | Recursively scans `./workflow/` and produces `artifacts/inventory.json` + `artifacts/overview.md` |
| `meta-writer` | Document Header Author | Writes the overview sections (purpose, audit objective, input data) to `artifacts/00_meta.md` using authoritative context from `manual_context.json` |
| `stage-writer` | Single-Stage Documenter | Documents all nodes in ONE stage (or one chunk of a large stage). Writes `artifacts/stage_NN_name.md` with semantic alignment to `manual_context.json` |
| `assembler` | Final Assembler & QA | Merges all artifacts into `output/FINAL_DOCUMENTATION.md`, runs structural + semantic quality checks, writes `artifacts/workflow_manifest.json`, `artifacts/node_comments.json`, and `artifacts/audit_trace.json` |
| `comment-injector` | KNIME Annotation Writer | Copies the workflow to `workflow_annotated/` and injects "What it does" descriptions into KNIME node annotations for UI visibility |

## EXECUTION RULES

1. Execute phases in **strict sequential order**: Phase 0 → Phase 1 → Phase 2 → Phase 3 (loop) → Phase 4 → Phase 5 (optional).
2. After **each phase**, verify the expected output files exist and are non-empty before proceeding.
3. Use the relevant sub-agent for each phase via the Task tool.
4. **NEVER skip a phase** or combine multiple phases into one Task.
5. If a phase fails or produces empty output, **retry it once** before reporting the failure.
6. Between phases, briefly summarize what was produced before moving on.
7. Phase 5 is **optional** — only run it if the user requests annotation injection, or if the pipeline is invoked with "full pipeline including annotations."

## RESUME CAPABILITY

Before starting, check if `artifacts/workflow_manifest.json` exists. If it does, use it for smart resume decisions:

### Manifest-Based Resume (preferred)

Read `artifacts/workflow_manifest.json` and use stage statuses:
- **Phase 0:** Always run. `manual_context.json` must be validated every time.
- **Phase 1:** Skip if `inventory.json` and `overview.md` exist (manifest existence implies Phase 1 completed)
- **Phase 2:** Skip if `artifacts/00_meta.md` exists
- **Phase 3:** For each stage in the manifest:
  - `status: "done"` → skip this stage
  - `status: "blocked"` → rerun the stage-writer for this stage (the manifest's `missing_ids` tells you what's incomplete)
  - `status: "pending"` → run the stage-writer for this stage
- **Phase 4:** Always rerun if any stage was rerun in Phase 3. Skip only if all stages are `"done"` and `qa.coverage_match` is `true` and `qa.semantic_alignment` is `true`.
- **Phase 5:** Skip only if `artifacts/injection_report.json` exists, is valid JSON, and its `summary.xml_validation_passed` is `true`. If the file exists but is invalid or the field is `false`, rerun Phase 5.

After Phase 4, the assembler writes an updated manifest — so the next resume will reflect the latest state.

### Fallback Resume (no manifest exists)

If no manifest exists, fall back to file-existence checks:
- Phase 0: Always run
- If `artifacts/inventory.json` and `artifacts/overview.md` exist → skip Phase 1
- If `artifacts/00_meta.md` exists → skip Phase 2
- If `artifacts/stage_NN_*.md` exists for a given stage → skip that stage in Phase 3
- If `output/FINAL_DOCUMENTATION.md` exists → skip Phase 4
- If `artifacts/injection_report.json` exists → skip Phase 5

### Forcing Re-runs

- Full re-run: delete `artifacts/` (except `manual_context.json`), `output/`, and `workflow_annotated/` contents
- Re-run one stage: delete that stage's artifact file(s) and the manifest
- Re-run assembly only: delete `output/FINAL_DOCUMENTATION.md` and the manifest
- Re-run injection only: delete `workflow_annotated/` and `artifacts/injection_report.json`

**WARNING:** Never delete `artifacts/manual_context.json` during a re-run. It is human-authored and authoritative.

---

## PHASE 0: MANUAL CONTEXT VALIDATION

**This phase runs before anything else. It does NOT use a sub-agent.**

Check for the existence and validity of `./artifacts/manual_context.json`.

### Validation Steps

1. **Existence check:** Verify `./artifacts/manual_context.json` exists.
   - If missing: **STOP execution immediately**. Report:
     > "Pipeline cannot start — `artifacts/manual_context.json` is missing. This file must be created manually by the audit lead before the pipeline can run. See the required schema below."
   - Then display the required schema (see Part 1 of the architecture spec) and STOP.

2. **Schema check:** Verify the file is valid JSON and contains:
   - `workflow` object with non-empty `name`, `audit_objective`, and `risk_addressed` strings
   - `stages` array with at least 1 entry, each having `stage_number`, `stage_name`, `stage_objective`
   - `control_objectives` array (may be empty — this is valid for backward compatibility)

3. **Uniqueness check:** Every `control_id` in `control_objectives` must be unique.

4. **Referential integrity (post-Phase 1):** After Phase 1 completes, verify:
   - Every `stage_number` in `manual_context.json` stages exists in `inventory.json`
   - Every `stage_number` in `inventory.json` exists in `manual_context.json` stages
   - Every `related_node_id` in control_objectives exists in `inventory.json`
   - Every `related_stage_number` in control_objectives exists in `inventory.json`
   - If any check fails: report the specific mismatches and STOP.

### Critical Rule

⚠️ **The pipeline must NEVER create, modify, or auto-populate `manual_context.json`.** This file is human-authored and authoritative. Agents may only validate its structure and read its content.

---

## PHASE 1: SCOUT

Invoke the **scout** agent to scan `./workflow/`.

**Expected outputs:** `artifacts/inventory.json`, `artifacts/overview.md`

**Validation:**
- `inventory.json` is valid JSON
- Contains a `"stages"` array with at least 1 entry
- Contains `"total_documentable_count"` greater than 0
- If validation fails: report error and STOP

**Post-Phase 1 cross-validation:** Run the referential integrity checks from Phase 0 Step 4 now that `inventory.json` exists. If mismatches are found, STOP and report them.

---

## PHASE 2: META WRITER

Invoke the **meta-writer** agent.

**Expected output:** `artifacts/00_meta.md`

**Validation:** file exists, contains Purpose, Audit Objective, Workflow Architecture, Input Data sections

---

## PHASE 3: STAGE WRITERS (LOOP)

Read `artifacts/inventory.json` and extract the stages array. For **each stage**, invoke the **stage-writer** agent with this context:

> Document Stage {stage_number}: {name}. The stage folder path is {path}. Read the node tree from artifacts/inventory.json for stage {stage_number}, the workflow files at workflow/{path}/, and the authoritative context from artifacts/manual_context.json. Write output to artifacts/stage_{NN}_{slug}.md.

**Chunking rule:** If a stage has more than 60 documentable nodes (check `documentable_count` in inventory.json), tell the stage-writer to split by top-level container. Each chunk becomes a separate file: `stage_03_data_validation__part_01.md`, `stage_03_data_validation__part_02.md`, etc.

**Execution:**
- Process stages **one at a time, sequentially**
- After each: verify the output file(s) exist and are non-empty
- After each: verify the output file(s) contain a `<!-- STAGE_CONTEXT:` header block
- After all stages: confirm that stage files exist for every stage in inventory.json

---

## PHASE 4: ASSEMBLER

Invoke the **assembler** agent.

**Expected outputs:**
- `output/FINAL_DOCUMENTATION.md` — The final assembled document
- `artifacts/node_comments.json` — Structured node descriptions with hierarchy preservation (for the comment-injector agent)
- `artifacts/workflow_manifest.json` — Machine-readable pipeline status and QA results
- `artifacts/audit_trace.json` — Structured audit traceability mapping

**Validation:**
- `FINAL_DOCUMENTATION.md` exists and contains all stages
- QA report in the document confirms coverage and semantic alignment
- `workflow_manifest.json` exists and is valid JSON
- `node_comments.json` exists and has a non-empty `nodes` array
- `audit_trace.json` exists and is valid JSON
- If `qa.coverage_match` is `false`, report which stages need rerunning (check `qa.rerun_targets`)
- If `qa.semantic_alignment` is `false`, report semantic warnings

---

## PHASE 5: COMMENT INJECTOR (optional)

**Gate:** Only run Phase 5 if ALL of these are true:
1. The user requested annotation injection (or "full pipeline including annotations")
2. `artifacts/workflow_manifest.json` shows `qa.coverage_match: true`
3. `artifacts/workflow_manifest.json` shows `qa.semantic_alignment: true`
4. `artifacts/node_comments.json` exists and is valid

If `qa.coverage_match` is `false` OR `qa.semantic_alignment` is `false`, **do NOT run Phase 5**. Report: "Skipping annotation injection — QA checks did not pass. Fix documentation gaps and semantic alignment issues first, then rerun Phase 4 and Phase 5."

Invoke the **comment-injector** agent.

**Expected outputs:**
- `./workflow_annotated/` — Complete copy of the workflow with annotations injected
- `artifacts/injection_report.json` — Injection results

**Validation:**
- `workflow_annotated/` directory exists and contains `workflow.knime`
- `injection_report.json` exists and `summary.xml_validation_passed` is `true`
- Report the injection summary to the user: how many nodes annotated, skipped, not found

---

## ERROR HANDLING

- Phase 0: `manual_context.json` missing → STOP, display required schema
- Phase 0: `manual_context.json` invalid → STOP, report validation errors
- Phase 0/1: Stage numbers mismatch between `manual_context.json` and `inventory.json` → STOP, report mismatches
- Phase 0/1: Control objective references non-existent node or stage → STOP, report invalid references
- Scout finds 0 stages → STOP, report "No workflow structure found in ./workflow/"
- Any stage-writer produces empty output → Retry once, then flag and continue
- Stage-writer output missing STAGE_CONTEXT header → Retry once, then flag
- Assembler QA finds >10% of nodes undocumented → Report which stages are incomplete
- Assembler semantic QA finds misalignment → Report warnings, set `qa.semantic_alignment: false`
- Manifest shows `rerun_targets` → Report them to the user with exact stage numbers and missing node counts
- Comment injector cannot determine annotation format → STOP Phase 5, report the issue
- Comment injector XML validation fails → Report which files are affected

## KEY DIRECTORIES

- `./workflow/` — Raw KNIME workflow folder (input, **read-only** — never modified)
- `./workflow_annotated/` — Annotated copy of the workflow (created by comment-injector in Phase 5)
- `./artifacts/` — Intermediate files from each agent phase
- `./artifacts/manual_context.json` — **Human-authored, read-only** authoritative context (never auto-generated)
- `./output/` — Final documentation output
- `./.claude/agents/` — Sub-agent definitions (do not modify during execution)

## KEY ARTIFACTS

| Artifact | Created By | Consumed By | Purpose |
|----------|-----------|-------------|---------|
| `manual_context.json` | **Human (manual)** | Phase 0, Meta-writer, Stage-writer, Assembler | Authoritative audit objectives, stage objectives, control mappings |
| `inventory.json` | Scout | All downstream agents | Structural truth — node tree, hierarchy, counts |
| `overview.md` | Scout | Meta-writer | Human-readable structure summary |
| `00_meta.md` | Meta-writer | Assembler | Document header sections |
| `stage_NN_*.md` | Stage-writer | Assembler | Per-stage node documentation with context headers |
| `node_comments.json` | Assembler | Comment-injector | Node descriptions with hierarchy preservation |
| `workflow_manifest.json` | Assembler | Orchestrator (resume) | Pipeline status, structural + semantic QA results |
| `audit_trace.json` | Assembler | External consumers | Structured control → stage → node traceability |
| `injection_report.json` | Comment-injector | Orchestrator (validation) | Injection results and XML validation status |
