# KNIME Audit Workflow Documentation Pipeline

## Quick Start

### 1. Install Prerequisites

- [Claude Code](https://docs.anthropic.com/en/docs/claude-code) (with `claude` CLI available)
- `jq` (for JSON validation — optional but recommended)

### 2. Prepare a Workflow

Copy a KNIME workflow folder into `./workflow/`. The folder should contain:
- `workflow.knime`
- `workflow-metadata.xml`
- Component/Metanode folders (e.g., `Component (#9)`, `Statistics o (#153)`)

Example:
```bash
cp -r /path/to/knime_workspace/Duplicate_Transactions/* ./workflow/
```

### 3. Create the Manual Context File

Before running the pipeline, create `./artifacts/manual_context.json`. This file defines the authoritative audit objectives, stage objectives, and control mappings. **It must be human-authored — the pipeline will never create or modify it.**

```bash
mkdir -p ./artifacts/
```

Create `./artifacts/manual_context.json` with this schema:

```json
{
  "workflow": {
    "name": "Duplicate Transactions",
    "audit_objective": "Identify potentially duplicated transactions to detect repeated or erroneous payments",
    "risk_addressed": "Duplicate payment risk — undetected repeated payments leading to financial loss",
    "description": "This audit workflow analyzes transaction data to find records with matching attributes that may represent duplicate entries."
  },
  "stages": [
    {
      "stage_number": 1,
      "stage_name": "File Upload",
      "stage_objective": "Receive and preview the auditor's transaction dataset",
      "logical_role": "input",
      "risk_focus": "Ensuring correct data is loaded for analysis"
    },
    {
      "stage_number": 2,
      "stage_name": "Statistics Overview",
      "stage_objective": "Provide summary statistics of the uploaded dataset for audit documentation",
      "logical_role": "analysis",
      "risk_focus": "Establishing the data population baseline"
    }
  ],
  "control_objectives": [
    {
      "control_id": "CO-1",
      "description": "Ensure no duplicate payments exist in the transaction population",
      "risk_category": "Financial",
      "related_stage_numbers": [3, 4],
      "related_node_ids": ["#218", "#212"]
    }
  ]
}
```

**Rules for `manual_context.json`:**
- `stages[].stage_number` values must match the stages the scout discovers in the workflow
- `control_id` values must be unique
- `related_node_ids` must reference valid node IDs from the workflow
- `related_stage_numbers` must reference valid stage numbers
- `control_objectives` may be an empty array `[]` if no explicit control mapping is needed

**Tip:** Run the scout first (`Phase 1 only`) to discover stage numbers and node IDs, then create `manual_context.json` with accurate references before running the full pipeline.

### 4. Run the Pipeline

```bash
cd knime-docs/
claude
```

Then type:
```
Execute the full documentation pipeline defined in CLAUDE.md.
Start with Phase 0 and proceed through all phases automatically.
```

### 5. Collect Output

The final documentation will be at:
```
./output/FINAL_DOCUMENTATION.md
```

Additional machine-readable outputs:
```
./artifacts/audit_trace.json          ← Structured control → node traceability
./artifacts/node_comments.json        ← Hierarchy-enriched node descriptions
./artifacts/workflow_manifest.json    ← Pipeline status and QA results
```

---

## Project Structure

```
knime-docs/
├── CLAUDE.md                     ← Master orchestrator (Claude Code reads this)
├── README.md                     ← This file
├── .claude/
│   └── agents/                   ← Sub-agent definitions (self-contained)
│       ├── scout.md              ← Phase 1: Scan workflow structure
│       ├── meta-writer.md        ← Phase 2: Write document header
│       ├── stage-writer.md       ← Phase 3: Document one stage (runs N times)
│       ├── assembler.md          ← Phase 4: Merge + QA + audit trace
│       └── comment-injector.md   ← Phase 5: Inject annotations into KNIME UI
├── workflow/                     ← PUT YOUR KNIME WORKFLOW HERE
│   └── (empty — paste workflow contents here)
├── artifacts/                    ← Intermediate files (auto-generated + manual)
│   ├── manual_context.json       ← HUMAN-AUTHORED — audit objectives & controls
│   └── (other files auto-populated by agents)
└── output/                       ← Final output (auto-generated)
    └── (FINAL_DOCUMENTATION.md appears here)
```

All writing rules, behavioral guidelines, and terminology standards are embedded
directly in each agent file. No external dependencies — every agent is self-contained.

## Managing Agents

To view, edit, or create agents interactively:
```
/agents
```

The 5 agents are pre-configured in `.claude/agents/`. You can also invoke them by name:
```
Use the scout agent to scan the workflow folder.
Use the stage-writer agent to document Stage 3.
```

---

## Pipeline Phases

| Phase | Agent | Input | Output | Runs |
|-------|-------|-------|--------|------|
| 0 | (orchestrator) | `manual_context.json` | Validation result | Once |
| 1 | Scout | `./workflow/` | `inventory.json` + `overview.md` | Once |
| 2 | Meta Writer | Scout outputs + `manual_context.json` | `00_meta.md` | Once |
| 3 | Stage Writer | Inventory + stage folder + `manual_context.json` | `stage_NN_name.md` (or `__part_NN.md` for large stages) | Once per stage/chunk |
| 4 | Assembler | All artifacts + `manual_context.json` | `FINAL_DOCUMENTATION.md` + `node_comments.json` + `audit_trace.json` + `workflow_manifest.json` | Once |
| 5 | Comment Injector | `node_comments.json` + `inventory.json` | `workflow_annotated/` + `injection_report.json` | Once (optional) |

### Key Features
- **Manual semantic anchors:** Human-authored `manual_context.json` provides authoritative audit objectives — never AI-generated
- **Downward context propagation:** Workflow objectives flow to stages, stage objectives flow to nodes
- **Auto-chunking:** Stages with >60 nodes are split into parts to prevent context overload
- **Coverage IDs:** Each stage file includes machine-parsable node ID lists for structural QA
- **Semantic QA:** Assembler verifies that node audit purposes align with authoritative stage objectives
- **Hierarchy preservation:** `node_comments.json` retains parent/ancestor/path information for every node
- **Structured audit traceability:** `audit_trace.json` maps control objectives to stages and nodes
- **Resume capability:** Re-runs skip phases whose artifacts already exist
- **Consistent counting:** Both leaf nodes and container nodes are tracked as "documentable"

---

## Hierarchical Context & Structured Audit Traceability Layer

### Overview

This pipeline implements a hierarchical context system that ensures every node's documentation is semantically aligned with its parent stage's objective and the overall workflow's audit goal. The system consists of five interconnected capabilities:

### 1. Manual Semantic Anchors

The file `artifacts/manual_context.json` is the **authoritative source** of audit meaning. It is always human-authored and never generated or modified by any agent. It defines:
- The workflow's audit objective and the risk being mitigated
- Each stage's objective, logical role, and risk focus
- Control objectives with explicit mappings to stages and nodes

This ensures that audit intent originates from human expertise, not AI inference.

### 2. Downward Context Propagation

Context flows downward through the pipeline:
- **Phase 2 (Meta-writer)** reads `manual_context.json` to write accurate Purpose and Audit Objective sections
- **Phase 3 (Stage-writer)** reads `manual_context.json` to anchor every node's `audit_purpose` in the authoritative stage objective
- Each stage-writer receives its own stage's context only — it cannot see other stages' objectives

This means every node's documentation is grounded in human-defined audit intent, not AI-generated assumptions.

### 3. Hierarchy Preservation Across Artifacts

The `node_comments.json` output preserves every node's position in the hierarchy:
- `stage_number` and `stage_name` — which stage the node belongs to
- `parent_id` — the immediate parent container node
- `ancestor_ids` — the full chain from stage root to the node's parent
- `path` — the node's filesystem path from `inventory.json`
- `control_ids` — which control objectives map to this node

This enables downstream consumers to reconstruct the full hierarchy without re-reading `inventory.json`.

### 4. Structured Control Mapping (Audit Trace)

The `audit_trace.json` artifact provides a machine-readable mapping:
```
Workflow Objective → Control Objectives → Stages → Nodes
```

This enables queries like:
- "Which nodes support control objective CO-1?"
- "Which stages address the duplicate payment risk?"
- "Are all control objectives covered by documented nodes?"

### 5. Semantic QA Gating

The assembler (Phase 4) performs two levels of QA:
- **Structural QA:** Coverage ID verification (are all nodes documented?)
- **Semantic QA:** Alignment verification (does documentation connect to authoritative objectives?)

Both checks must pass before Phase 5 (annotation injection) can run. This prevents incomplete or misaligned documentation from being injected into the KNIME workflow.

### Upward Traceability

With all layers in place, the system supports upward traceability:
```
Node audit_purpose → references → Stage objective
Stage objective → references → Workflow audit objective
Workflow audit objective → addresses → Risk being mitigated
Control objectives → map to → Specific stages and nodes
```

This chain is captured in structured JSON artifacts (`node_comments.json`, `audit_trace.json`, `manual_context.json`) — not just embedded in narrative markdown.

---

## Documenting Multiple Workflows

To process all 10 audit workflows:

```bash
WORKFLOWS=(
  "Duplicate_Transactions"
  "Benford_Analysis"
  "Aging_Analysis"
  "Gap_Detection"
  "Stratification"
  "Summarization"
  "Fuzzy_Matching"
  "Journal_Entry_Testing"
  "Three_Way_Match"
  "Completeness_Check"
)

for wf in "${WORKFLOWS[@]}"; do
  echo "=== Documenting: $wf ==="
  rm -rf ./workflow/* ./artifacts/inventory.json ./artifacts/overview.md
  rm -rf ./artifacts/00_meta.md ./artifacts/stage_*.md
  rm -rf ./artifacts/node_comments.json ./artifacts/workflow_manifest.json
  rm -rf ./artifacts/audit_trace.json ./artifacts/injection_report.json
  rm -rf ./output/* ./workflow_annotated/*
  # NOTE: manual_context.json is NOT deleted — it must already exist for each workflow
  cp -r "/path/to/knime_workspace/$wf/"* ./workflow/
  cp "/path/to/context_files/${wf}_context.json" ./artifacts/manual_context.json
  claude --print "Execute the full documentation pipeline defined in CLAUDE.md."
  cp ./output/FINAL_DOCUMENTATION.md "./completed/${wf}_DOCUMENTATION.md"
  cp ./artifacts/audit_trace.json "./completed/${wf}_AUDIT_TRACE.json"
done
```

**Note:** Each workflow requires its own `manual_context.json`. Prepare these files in advance with the correct stage numbers and control mappings for each workflow.

---

## Troubleshooting

**Pipeline stops at Phase 0 — missing manual_context.json:**
Create `./artifacts/manual_context.json` following the schema in this README. The pipeline cannot run without it.

**Phase 0 reports stage number mismatch:**
Run the scout first to discover stage numbers, then update `manual_context.json` to match.

**Scout finds 0 nodes:**
Check that `./workflow/` contains the workflow files directly (not inside a subfolder).

**Stage Writer produces empty output:**
Re-run just that stage: "Re-run Phase 3 for Stage {N} only."

**Stage Writer loses quality on a large stage:**
The agent should auto-chunk stages with >60 nodes. If it doesn't, tell it explicitly:
"Document Stage 3 in chunks. Start with part 01 covering the first 3 top-level containers."

**Final document has missing nodes:**
Check the QA Report at the bottom of FINAL_DOCUMENTATION.md. It lists missing node IDs by stage.

**Semantic alignment fails:**
Check the QA Report for semantic warnings. Common causes: generic audit purpose descriptions that don't reference the stage objective, or STAGE_CONTEXT headers that don't match `manual_context.json`. Re-run the affected stage(s).

**Claude Code doesn't follow the pipeline:**
Use semi-manual mode — give it one phase at a time within the same session.

**Want to re-run just one phase:**
Delete that phase's artifact file(s) and re-run. The resume logic will skip completed phases. **Never delete `manual_context.json`.**

---

## Schema Reference

### manual_context.json

```json
{
  "workflow": {
    "name": "string — workflow display name",
    "audit_objective": "string — what this audit test aims to achieve",
    "risk_addressed": "string — the risk being mitigated",
    "description": "string — brief workflow description"
  },
  "stages": [
    {
      "stage_number": "integer — must match inventory.json",
      "stage_name": "string — stage display name",
      "stage_objective": "string — what this stage accomplishes",
      "logical_role": "string — e.g., input, analysis, validation, output",
      "risk_focus": "string — specific risk aspect this stage addresses"
    }
  ],
  "control_objectives": [
    {
      "control_id": "string — unique ID, e.g., CO-1",
      "description": "string — what this control ensures",
      "risk_category": "string — e.g., Financial, Compliance, Operational",
      "related_stage_numbers": ["array of integers — stages implementing this control"],
      "related_node_ids": ["array of strings — specific node IDs, e.g., #218"]
    }
  ]
}
```

### audit_trace.json (auto-generated by assembler)

```json
{
  "workflow_name": "string",
  "workflow_objective": "string — from manual_context.json",
  "risk_addressed": "string — from manual_context.json",
  "generated_at": "string — ISO timestamp",
  "controls": [
    {
      "control_id": "string",
      "description": "string",
      "risk_category": "string",
      "stages": ["array of integers"],
      "node_ids": ["array of strings"]
    }
  ],
  "warnings": ["array of warning strings"]
}
```
