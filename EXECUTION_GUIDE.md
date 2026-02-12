# Operational Execution Guide — KNIME Audit Workflow Documentation Pipeline

## How to Run This Pipeline and Get Bulletproof Results

---

## Table of Contents

1. [Pre-Flight Setup](#1-pre-flight-setup)
2. [The Scout-First Workflow](#2-the-scout-first-workflow)
3. [Writing manual_context.json](#3-writing-manual_contextjson)
4. [Executing the Full Pipeline](#4-executing-the-full-pipeline)
5. [Reading the QA Output](#5-reading-the-qa-output)
6. [Handling Failures and Reruns](#6-handling-failures-and-reruns)
7. [Batch Execution for All 10 Workflows](#7-batch-execution-for-all-10-workflows)
8. [The 10 Audit Workflows — Context Templates](#8-the-10-audit-workflows--context-templates)
9. [Bulletproofing Checklist](#9-bulletproofing-checklist)
10. [Common Failure Modes and Prevention](#10-common-failure-modes-and-prevention)

---

## 1. Pre-Flight Setup

### 1.1 Directory Structure

Make sure your workspace looks exactly like this before starting:

```
knime-docs/
├── CLAUDE.md
├── README.md
├── .claude/
│   └── agents/
│       ├── scout.md
│       ├── meta-writer.md
│       ├── stage-writer.md
│       ├── assembler.md
│       └── comment-injector.md
├── workflow/                  ← EMPTY (you'll paste workflow contents here)
├── artifacts/                 ← CREATE THIS FOLDER
│   └── manual_context.json    ← YOU WRITE THIS (per workflow)
└── output/                    ← CREATE THIS FOLDER
```

Create the folders if they don't exist:

```bash
cd knime-docs/
mkdir -p workflow artifacts output .claude/agents
```

### 1.2 Place Agent Files

Copy the 7 updated files to their correct locations:

```bash
# Orchestrator + README at project root
cp CLAUDE.md ./CLAUDE.md
cp README.md ./README.md

# Agents in .claude/agents/
cp scout.md .claude/agents/scout.md
cp meta-writer.md .claude/agents/meta-writer.md
cp stage-writer.md .claude/agents/stage-writer.md
cp assembler.md .claude/agents/assembler.md
cp comment-injector.md .claude/agents/comment-injector.md
```

### 1.3 Verify Claude Code Can See the Agents

```bash
cd knime-docs/
claude
```

Then type: `/agents`

You should see all 5 agents listed. If not, check that `.claude/agents/` contains the `.md` files with correct YAML frontmatter.

---

## 2. The Scout-First Workflow

**This is the most important operational pattern.** You cannot write `manual_context.json` correctly without knowing the stage numbers and node IDs. The scout discovers these.

### Step 1: Load the KNIME workflow

```bash
# Clear previous workflow
rm -rf ./workflow/*

# Copy the new workflow
cp -r /path/to/knime_workspace/Duplicate_Transactions/* ./workflow/
```

Verify the structure:
```bash
ls ./workflow/
# Should show: workflow.knime, workflow-metadata.xml, Component (#N) folders, etc.
```

**Common mistake:** Copying the folder itself instead of its contents. You need the files INSIDE `./workflow/`, not a subfolder.

```bash
# WRONG — creates ./workflow/Duplicate_Transactions/workflow.knime
cp -r /path/to/Duplicate_Transactions ./workflow/

# RIGHT — puts workflow.knime directly in ./workflow/
cp -r /path/to/Duplicate_Transactions/* ./workflow/
```

### Step 2: Run Scout Only (Phase 1)

```bash
cd knime-docs/
claude
```

Then type:

```
Run Phase 1 only. Use the scout agent to scan ./workflow/ and produce inventory.json and overview.md. Do NOT proceed to Phase 2.
```

### Step 3: Inspect the Results

After scout completes, review the outputs:

```bash
# Check stage numbers and names
cat artifacts/overview.md

# Check full inventory
cat artifacts/inventory.json | head -50
```

**What you need from overview.md:**
- The exact stage numbers (1, 2, 3, ...)
- The exact stage names
- Node counts per stage
- Node IDs for key analytical nodes (for control_objectives mapping)

**Write these down.** You will use them to fill `manual_context.json`.

---

## 3. Writing manual_context.json

This is the human step. The pipeline cannot do this for you, and it MUST NOT.

### 3.1 Start From the Template

```bash
cat > artifacts/manual_context.json << 'TEMPLATE'
{
  "workflow": {
    "name": "",
    "audit_objective": "",
    "risk_addressed": "",
    "description": ""
  },
  "stages": [
  ],
  "control_objectives": [
  ]
}
TEMPLATE
```

### 3.2 Fill In the Workflow Section

Open `artifacts/manual_context.json` in your editor and fill in:

```json
{
  "workflow": {
    "name": "Duplicate Transactions",
    "audit_objective": "Identify potentially duplicated transactions to detect repeated or erroneous payments that may indicate processing errors or fraud",
    "risk_addressed": "Duplicate payment risk — undetected repeated payments leading to financial loss or misstatement",
    "description": "Analyzes transaction data by comparing key attributes (vendor, amount, date, invoice number) to flag records with identical or near-identical characteristics for auditor review"
  }
}
```

**Guidelines for writing these:**
- `audit_objective` — What does this test prove or find? Write 1–2 sentences from the auditor's perspective.
- `risk_addressed` — What goes wrong if this test is NOT run? What risk does it mitigate?
- `description` — Brief technical summary of the analysis approach.

### 3.3 Fill In the Stages Array

Use the exact stage numbers and names from `overview.md`:

```json
"stages": [
  {
    "stage_number": 1,
    "stage_name": "File Upload",
    "stage_objective": "Receive and preview the auditor's transaction dataset for duplicate analysis",
    "logical_role": "input",
    "risk_focus": "Ensuring correct and complete data is loaded"
  },
  {
    "stage_number": 2,
    "stage_name": "Statistics Overview",
    "stage_objective": "Provide summary statistics of the uploaded dataset for audit documentation",
    "logical_role": "analysis",
    "risk_focus": "Establishing the data population baseline for the duplicate test"
  },
  {
    "stage_number": 3,
    "stage_name": "Duplicate Detection",
    "stage_objective": "Identify and flag records with matching transaction attributes that may represent duplicates",
    "logical_role": "analysis",
    "risk_focus": "Core duplicate identification logic"
  },
  {
    "stage_number": 4,
    "stage_name": "Results Summary",
    "stage_objective": "Present duplicate analysis results in a format suitable for audit documentation and follow-up",
    "logical_role": "output",
    "risk_focus": "Ensuring complete and accurate presentation of findings"
  }
]
```

**Rules:**
- `stage_number` MUST exactly match what scout found. If scout says stages 1, 2, 3, 4 — you must have exactly those four entries.
- `stage_name` should match but doesn't need to be exact (it's for human readability).
- `stage_objective` is the most important field. This is what every node's `audit_purpose` will be aligned to.
- `logical_role` — one of: `input`, `analysis`, `validation`, `output`, `configuration`.
- `risk_focus` — the specific risk aspect this stage handles.

### 3.4 Fill In Control Objectives (Optional but Recommended)

Control objectives map audit controls to specific stages and nodes. You can leave this as an empty array `[]` and the pipeline will still work, but adding them enables the `audit_trace.json` traceability layer.

```json
"control_objectives": [
  {
    "control_id": "CO-1",
    "description": "Ensure no duplicate payments exist in the transaction population",
    "risk_category": "Financial",
    "related_stage_numbers": [3],
    "related_node_ids": ["#218", "#212"]
  },
  {
    "control_id": "CO-2",
    "description": "Ensure the complete transaction population was tested",
    "risk_category": "Completeness",
    "related_stage_numbers": [1, 2],
    "related_node_ids": []
  }
]
```

**How to find node IDs for control mapping:**
```bash
# Search inventory.json for key analytical nodes
cat artifacts/inventory.json | python3 -c "
import json, sys
inv = json.load(sys.stdin)
for stage in inv['stages']:
    for node in stage['nodes']:
        if node['type_category'] in ('manipulation', 'validation'):
            print(f\"  Stage {stage['stage_number']}: {node['name']} ({node['id']})  [{node['type_category']}]\")
"
```

If you don't know which nodes to map yet, use empty arrays:
```json
"related_node_ids": []
```

The pipeline handles this gracefully.

### 3.5 Validate Your JSON

Before running the pipeline:

```bash
# Check valid JSON
python3 -c "import json; json.load(open('artifacts/manual_context.json')); print('Valid JSON')"

# Check stage numbers match inventory
python3 -c "
import json
inv = json.load(open('artifacts/inventory.json'))
ctx = json.load(open('artifacts/manual_context.json'))
inv_stages = {s['stage_number'] for s in inv['stages']}
ctx_stages = {s['stage_number'] for s in ctx['stages']}
if inv_stages == ctx_stages:
    print(f'Stage numbers match: {sorted(inv_stages)}')
else:
    print(f'MISMATCH! Inventory: {sorted(inv_stages)}, Context: {sorted(ctx_stages)}')
"
```

**If stage numbers don't match, the pipeline will STOP at Phase 0. Fix this before proceeding.**

---

## 4. Executing the Full Pipeline

### 4.1 Full Automatic Run (Recommended for First Time)

```bash
cd knime-docs/
claude
```

Then type:

```
Execute the full documentation pipeline defined in CLAUDE.md.
Start with Phase 0 and proceed through all phases automatically.
```

Claude Code will:
1. **Phase 0** — Validate `manual_context.json`
2. **Phase 1** — Scout (skip if `inventory.json` already exists from the scout-first step)
3. **Phase 0 continued** — Cross-validate stage numbers between manual_context and inventory
4. **Phase 2** — Meta-writer produces `00_meta.md`
5. **Phase 3** — Stage-writers run one per stage
6. **Phase 4** — Assembler merges, runs QA (structural + semantic)
7. **Phase 5** — (Only if you asked for annotations AND both QA gates pass)

### 4.2 Semi-Manual Mode (Recommended for Large or Complex Workflows)

For workflows with large stages (>60 nodes) or when you want more control:

```
Execute Phase 0: Validate manual_context.json.
```

Wait for confirmation, then:

```
Execute Phase 1: Run the scout agent.
```

Wait, then:

```
Execute Phase 2: Run the meta-writer agent.
```

Wait, then for each stage:

```
Execute Phase 3: Run the stage-writer for Stage 1.
```

```
Execute Phase 3: Run the stage-writer for Stage 2.
```

(Continue for all stages. For large stages, the agent will auto-chunk.)

Then:

```
Execute Phase 4: Run the assembler agent.
```

Finally (optional):

```
Execute Phase 5: Run the comment-injector agent.
```

### 4.3 Including Annotation Injection

If you want Phase 5 (inject descriptions into KNIME UI):

```
Execute the full documentation pipeline defined in CLAUDE.md,
including Phase 5 annotation injection.
```

Or in semi-manual mode:

```
Execute Phase 5: Run the comment-injector agent.
```

Phase 5 will only run if BOTH `qa.coverage_match` AND `qa.semantic_alignment` are `true`.

---

## 5. Reading the QA Output

### 5.1 Check the QA Report

After Phase 4, look at the bottom of the final document:

```bash
tail -60 output/FINAL_DOCUMENTATION.md
```

You should see:
- **Coverage Match: ✅ PASS** — All nodes documented
- **Semantic Alignment: ✅ PASS** — All stage contexts verified

### 5.2 Check the Manifest

```bash
cat artifacts/workflow_manifest.json | python3 -m json.tool
```

Look for:
- Every stage has `"status": "done"` and `"semantic_status": "aligned"`
- `qa.coverage_match` is `true`
- `qa.semantic_alignment` is `true`
- `qa.rerun_targets` is empty `[]`
- `qa.semantic_warnings` is empty `[]`

### 5.3 Check the Audit Trace

```bash
cat artifacts/audit_trace.json | python3 -m json.tool
```

Verify:
- `workflow_objective` matches your `manual_context.json`
- `controls` array reflects your control objectives
- `warnings` array is empty

### 5.4 Check Node Comments Hierarchy

```bash
# Verify hierarchy fields are populated
cat artifacts/node_comments.json | python3 -c "
import json, sys
data = json.load(sys.stdin)
total = len(data['nodes'])
with_parent = sum(1 for n in data['nodes'] if n.get('parent_id'))
with_controls = sum(1 for n in data['nodes'] if n.get('control_ids'))
print(f'Total nodes: {total}')
print(f'With parent_id: {with_parent}')
print(f'With control_ids: {with_controls}')
print(f'Sample: {json.dumps(data[\"nodes\"][0], indent=2)}')
"
```

---

## 6. Handling Failures and Reruns

### 6.1 Phase 0 Fails — manual_context.json Issues

**Symptom:** Pipeline stops immediately with a schema error.

**Fix:** Edit `manual_context.json` to match the required schema. Common issues:
- Missing required fields (`audit_objective`, `risk_addressed`)
- Stage numbers that don't match inventory
- Invalid JSON syntax

Then just re-run — Phase 0 always re-validates.

### 6.2 Phase 3 Fails — Stage Writer Produces Empty/Bad Output

**Symptom:** A stage file is empty or missing the STAGE_CONTEXT header.

**Fix:** Delete the bad file and re-run that stage:

```bash
rm artifacts/stage_03_*.md
rm artifacts/workflow_manifest.json
```

Then:
```
Re-run Phase 3 for Stage 3 only. Then re-run Phase 4.
```

### 6.3 Phase 4 Reports Missing Nodes

**Symptom:** `qa.coverage_match: false` with `rerun_targets`.

**Fix:** Check which stages are incomplete:

```bash
cat artifacts/workflow_manifest.json | python3 -c "
import json, sys
m = json.load(sys.stdin)
for t in m['qa']['rerun_targets']:
    print(f\"Stage {t['stage']}: {t['reason']} — missing: {t['missing_ids']}\")
"
```

Delete the affected stage files and rerun:

```bash
rm artifacts/stage_03_*.md
rm artifacts/workflow_manifest.json
```

```
Re-run Phase 3 for Stage 3, then re-run Phase 4.
```

### 6.4 Phase 4 Reports Semantic Warnings

**Symptom:** `qa.semantic_alignment: false` with warnings.

**Check warnings:**
```bash
cat artifacts/workflow_manifest.json | python3 -c "
import json, sys
m = json.load(sys.stdin)
for w in m['qa']['semantic_warnings']:
    print(f'  ⚠️ {w}')
"
```

**Common causes and fixes:**

| Warning | Cause | Fix |
|---------|-------|-----|
| STAGE_CONTEXT header missing | Stage-writer didn't produce the header | Re-run that stage |
| STAGE_CONTEXT doesn't match manual_context | Stage-writer paraphrased instead of copying exactly | Re-run that stage |
| Generic audit purpose | Node description too vague, no connection to stage objective | Re-run that stage with explicit instruction to align |

### 6.5 Full Reset

If things are badly stuck:

```bash
# Nuclear option — delete everything EXCEPT manual_context.json
find artifacts/ -not -name 'manual_context.json' -not -name '.' -delete
rm -rf output/* workflow_annotated/*
```

Then run the full pipeline from scratch.

---

## 7. Batch Execution for All 10 Workflows

### 7.1 Preparation Phase (Do This First for All 10)

**Step A: Scout all 10 workflows**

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

mkdir -p ./scouted

for wf in "${WORKFLOWS[@]}"; do
  echo "=== Scouting: $wf ==="
  rm -rf ./workflow/*
  cp -r "/path/to/knime_workspace/$wf/"* ./workflow/
  
  # Run scout only
  claude --print "Run Phase 1 only: Use the scout agent to scan ./workflow/."
  
  # Save the results
  mkdir -p "./scouted/$wf"
  cp artifacts/inventory.json "./scouted/$wf/inventory.json"
  cp artifacts/overview.md "./scouted/$wf/overview.md"
  
  echo "=== Scouted $wf ==="
  echo ""
done
```

**Step B: Review all 10 overviews**

```bash
for wf in "${WORKFLOWS[@]}"; do
  echo "==============================="
  echo "$wf"
  echo "==============================="
  head -20 "./scouted/$wf/overview.md"
  echo ""
done
```

**Step C: Write all 10 manual_context.json files**

For each workflow, create a context file based on the scout output. Save them as:

```
context_files/
├── Duplicate_Transactions_context.json
├── Benford_Analysis_context.json
├── Aging_Analysis_context.json
├── Gap_Detection_context.json
├── Stratification_context.json
├── Summarization_context.json
├── Fuzzy_Matching_context.json
├── Journal_Entry_Testing_context.json
├── Three_Way_Match_context.json
└── Completeness_Check_context.json
```

**This is the most time-consuming step.** Budget 15–30 minutes per workflow. See Section 8 for starter templates.

**Step D: Validate all context files against their inventories**

```bash
for wf in "${WORKFLOWS[@]}"; do
  echo "--- Validating: $wf ---"
  python3 -c "
import json
inv = json.load(open('./scouted/$wf/inventory.json'))
ctx = json.load(open('./context_files/${wf}_context.json'))
inv_stages = {s['stage_number'] for s in inv['stages']}
ctx_stages = {s['stage_number'] for s in ctx['stages']}
if inv_stages == ctx_stages:
    print(f'  ✅ {len(inv_stages)} stages match')
else:
    print(f'  ❌ MISMATCH! Inventory: {sorted(inv_stages)}, Context: {sorted(ctx_stages)}')
"
done
```

**Do not proceed until all 10 show ✅.**

### 7.2 Full Batch Run

```bash
mkdir -p ./completed

for wf in "${WORKFLOWS[@]}"; do
  echo ""
  echo "=============================================="
  echo "=== Processing: $wf ==="
  echo "=============================================="
  
  # 1. Clean previous run (preserve structure)
  rm -rf ./workflow/*
  find artifacts/ -not -name '.' -delete 2>/dev/null
  rm -rf output/* workflow_annotated/*
  mkdir -p artifacts output
  
  # 2. Load workflow
  cp -r "/path/to/knime_workspace/$wf/"* ./workflow/
  
  # 3. Load context file
  cp "./context_files/${wf}_context.json" ./artifacts/manual_context.json
  
  # 4. Run full pipeline
  claude --print "Execute the full documentation pipeline defined in CLAUDE.md. Start with Phase 0 and proceed through all phases automatically."
  
  # 5. Collect outputs
  mkdir -p "./completed/$wf"
  cp ./output/FINAL_DOCUMENTATION.md "./completed/$wf/${wf}_DOCUMENTATION.md"
  cp ./artifacts/audit_trace.json "./completed/$wf/${wf}_AUDIT_TRACE.json"
  cp ./artifacts/node_comments.json "./completed/$wf/${wf}_NODE_COMMENTS.json"
  cp ./artifacts/workflow_manifest.json "./completed/$wf/${wf}_MANIFEST.json"
  
  # 6. Quick QA check
  python3 -c "
import json
m = json.load(open('./artifacts/workflow_manifest.json'))
cov = '✅' if m['qa']['coverage_match'] else '❌'
sem = '✅' if m['qa']['semantic_alignment'] else '❌'
print(f'  Coverage: {cov}  Semantic: {sem}')
if m['qa'].get('rerun_targets'):
    print(f'  ⚠️ Rerun targets: {m[\"qa\"][\"rerun_targets\"]}')
if m['qa'].get('semantic_warnings'):
    for w in m['qa']['semantic_warnings']:
        print(f'  ⚠️ {w}')
"
  
  echo "=== Completed: $wf ==="
done

echo ""
echo "=============================================="
echo "BATCH COMPLETE — Final Status:"
echo "=============================================="

for wf in "${WORKFLOWS[@]}"; do
  if [ -f "./completed/$wf/${wf}_MANIFEST.json" ]; then
    python3 -c "
import json
m = json.load(open('./completed/$wf/${wf}_MANIFEST.json'))
cov = '✅' if m['qa']['coverage_match'] else '❌'
sem = '✅' if m['qa']['semantic_alignment'] else '❌'
print(f'  $wf: Coverage {cov}  Semantic {sem}')
"
  else
    echo "  $wf: ❌ NO MANIFEST (pipeline did not complete)"
  fi
done
```

### 7.3 Fix Any Failures

After the batch run, check the final status output. For any workflow showing ❌:

```bash
# Reload that specific workflow
rm -rf ./workflow/*
cp -r "/path/to/knime_workspace/FAILED_WORKFLOW/"* ./workflow/

# Reload its context
cp "./context_files/FAILED_WORKFLOW_context.json" ./artifacts/manual_context.json

# Copy back its partial artifacts
cp "./completed/FAILED_WORKFLOW/"*_MANIFEST.json ./artifacts/workflow_manifest.json

# Resume
claude --print "Resume the documentation pipeline. Check the manifest for what needs rerunning."
```

---

## 8. The 10 Audit Workflows — Context Templates

Use these as starting points. **You must verify and customize after running scout.**

### Duplicate Transactions

```json
{
  "workflow": {
    "name": "Duplicate Transactions",
    "audit_objective": "Identify potentially duplicated transactions to detect repeated or erroneous payments",
    "risk_addressed": "Duplicate payment risk — undetected repeated payments leading to financial loss",
    "description": "Compares transaction attributes to find records with matching characteristics that may represent duplicate entries"
  },
  "stages": [],
  "control_objectives": [
    {
      "control_id": "CO-1",
      "description": "Ensure no duplicate payments exist in the transaction population",
      "risk_category": "Financial",
      "related_stage_numbers": [],
      "related_node_ids": []
    }
  ]
}
```

### Benford Analysis

```json
{
  "workflow": {
    "name": "Benford Analysis",
    "audit_objective": "Apply Benford's Law to transaction amounts to detect anomalous digit distributions that may indicate data manipulation or fraud",
    "risk_addressed": "Fraudulent transaction risk — fabricated or manipulated amounts deviating from expected statistical patterns",
    "description": "Analyzes the first-digit distribution of transaction values and compares it to the expected Benford's Law distribution to identify statistical anomalies"
  },
  "stages": [],
  "control_objectives": [
    {
      "control_id": "CO-1",
      "description": "Ensure transaction amounts follow expected statistical distributions",
      "risk_category": "Fraud",
      "related_stage_numbers": [],
      "related_node_ids": []
    }
  ]
}
```

### Aging Analysis

```json
{
  "workflow": {
    "name": "Aging Analysis",
    "audit_objective": "Analyze the age distribution of outstanding transactions to identify overdue items and assess collection or resolution risk",
    "risk_addressed": "Aging receivables risk — unresolved aged items indicating potential bad debt or process failures",
    "description": "Categorizes transactions into aging buckets based on elapsed time and provides summary statistics for each category"
  },
  "stages": [],
  "control_objectives": [
    {
      "control_id": "CO-1",
      "description": "Ensure outstanding items are identified and aged appropriately",
      "risk_category": "Financial",
      "related_stage_numbers": [],
      "related_node_ids": []
    }
  ]
}
```

### Gap Detection

```json
{
  "workflow": {
    "name": "Gap Detection",
    "audit_objective": "Identify gaps in sequential transaction numbering to detect missing or deleted records",
    "risk_addressed": "Completeness risk — missing transactions due to deletion, system error, or deliberate removal",
    "description": "Analyzes sequential identifiers to find breaks or gaps in the expected sequence"
  },
  "stages": [],
  "control_objectives": [
    {
      "control_id": "CO-1",
      "description": "Ensure the transaction sequence is complete with no missing records",
      "risk_category": "Completeness",
      "related_stage_numbers": [],
      "related_node_ids": []
    }
  ]
}
```

### Stratification

```json
{
  "workflow": {
    "name": "Stratification",
    "audit_objective": "Stratify transaction data into defined value ranges to identify unusual concentrations or distribution patterns",
    "risk_addressed": "Concentration risk — disproportionate transaction volumes in specific ranges indicating control circumvention or error",
    "description": "Groups transactions into configurable strata based on value ranges and provides distribution statistics"
  },
  "stages": [],
  "control_objectives": [
    {
      "control_id": "CO-1",
      "description": "Ensure transaction distributions are consistent with expected patterns",
      "risk_category": "Analytical",
      "related_stage_numbers": [],
      "related_node_ids": []
    }
  ]
}
```

### Summarization

```json
{
  "workflow": {
    "name": "Summarization",
    "audit_objective": "Summarize transaction volumes and values by key dimensions to identify unusual patterns or spikes",
    "risk_addressed": "Anomalous activity risk — unusual volume or value concentrations that may indicate errors or irregularities",
    "description": "Aggregates transaction data by configurable grouping fields and computes summary statistics for each group"
  },
  "stages": [],
  "control_objectives": [
    {
      "control_id": "CO-1",
      "description": "Ensure transaction summaries accurately reflect the underlying data population",
      "risk_category": "Analytical",
      "related_stage_numbers": [],
      "related_node_ids": []
    }
  ]
}
```

### Fuzzy Matching

```json
{
  "workflow": {
    "name": "Fuzzy Matching",
    "audit_objective": "Identify records with similar but not identical names or descriptions that may represent the same entity",
    "risk_addressed": "Duplicate entity risk — same vendor, customer, or entity recorded under slightly different names, enabling duplicate payments or policy circumvention",
    "description": "Applies string similarity algorithms to find near-matches in name fields across the transaction population"
  },
  "stages": [],
  "control_objectives": [
    {
      "control_id": "CO-1",
      "description": "Ensure master data does not contain duplicate entities under variant names",
      "risk_category": "Data Integrity",
      "related_stage_numbers": [],
      "related_node_ids": []
    }
  ]
}
```

### Journal Entry Testing

```json
{
  "workflow": {
    "name": "Journal Entry Testing",
    "audit_objective": "Identify unusual or high-risk journal entries based on configurable criteria such as amount, timing, preparer, or description keywords",
    "risk_addressed": "Fraudulent journal entry risk — unauthorized or unusual manual entries used to manipulate financial statements",
    "description": "Filters and flags journal entries meeting auditor-defined risk criteria for detailed review"
  },
  "stages": [],
  "control_objectives": [
    {
      "control_id": "CO-1",
      "description": "Ensure all high-risk journal entries are identified for review",
      "risk_category": "Fraud",
      "related_stage_numbers": [],
      "related_node_ids": []
    }
  ]
}
```

### Three-Way Match

```json
{
  "workflow": {
    "name": "Three-Way Match",
    "audit_objective": "Compare purchase orders, receiving reports, and invoices to identify unmatched or discrepant records",
    "risk_addressed": "Payment without receipt risk — payments made for goods not ordered or not received, or at incorrect amounts",
    "description": "Performs three-way matching across procurement documents to find records that do not reconcile across all three sources"
  },
  "stages": [],
  "control_objectives": [
    {
      "control_id": "CO-1",
      "description": "Ensure all payments are supported by matching purchase orders and receiving confirmations",
      "risk_category": "Financial",
      "related_stage_numbers": [],
      "related_node_ids": []
    }
  ]
}
```

### Completeness Check

```json
{
  "workflow": {
    "name": "Completeness Check",
    "audit_objective": "Verify that all expected records from a source system are present in the target dataset with no gaps or omissions",
    "risk_addressed": "Data completeness risk — missing records leading to understated totals or incomplete audit coverage",
    "description": "Compares source and target datasets to identify records present in one but missing from the other"
  },
  "stages": [],
  "control_objectives": [
    {
      "control_id": "CO-1",
      "description": "Ensure the target dataset contains all records from the source system",
      "risk_category": "Completeness",
      "related_stage_numbers": [],
      "related_node_ids": []
    }
  ]
}
```

**Remember:** The `stages` arrays are empty in these templates. You MUST fill them in after running scout for each workflow. The stage numbers, names, and counts will be different for each workflow.

---

## 9. Bulletproofing Checklist

Run through this checklist before, during, and after each workflow:

### Before Execution

- [ ] `workflow/` contains files directly (not in a subfolder)
- [ ] `workflow/workflow.knime` exists
- [ ] `artifacts/manual_context.json` exists and is valid JSON
- [ ] Stage numbers in `manual_context.json` match `inventory.json` exactly
- [ ] Every `related_node_id` in control_objectives exists in inventory
- [ ] Every `related_stage_number` in control_objectives exists in inventory
- [ ] `control_id` values are unique
- [ ] `.claude/agents/` contains all 5 agent `.md` files

### During Execution

- [ ] Phase 0 validates without errors
- [ ] Phase 1 produces `inventory.json` with `total_documentable_count > 0`
- [ ] Cross-validation (Phase 0 Step 4) passes after Phase 1
- [ ] Phase 2 produces `00_meta.md` with all required sections
- [ ] Each Phase 3 stage produces a file with STAGE_CONTEXT header
- [ ] Each Phase 3 stage produces a file with COVERAGE_IDS footer
- [ ] Phase 4 produces `FINAL_DOCUMENTATION.md`, `node_comments.json`, `workflow_manifest.json`, `audit_trace.json`
- [ ] Phase 4 QA report shows Coverage: ✅ and Semantic: ✅

### After Execution

- [ ] `workflow_manifest.json` shows all stages `"done"` with `"semantic_status": "aligned"`
- [ ] `qa.coverage_match` is `true`
- [ ] `qa.semantic_alignment` is `true`
- [ ] `qa.rerun_targets` is `[]`
- [ ] `qa.semantic_warnings` is `[]`
- [ ] `audit_trace.json` has no warnings
- [ ] `node_comments.json` has `node_count` matching `total_documentable_count` from inventory
- [ ] Final document is readable top-to-bottom with no broken headings or missing sections
- [ ] `workflow/` is completely untouched (verify with `diff` if paranoid)

---

## 10. Common Failure Modes and Prevention

### Failure Mode 1: Stage Number Mismatch

**What happens:** Pipeline stops at Phase 0 cross-validation.

**Prevention:** Always run scout first, then write manual_context.json based on scout output.

**Detection:** Phase 0 reports exact mismatches.

**Fix:** Edit manual_context.json to match inventory.json stage numbers.

---

### Failure Mode 2: Large Stage Context Overflow

**What happens:** Stage-writer produces incomplete or degraded output for stages with >60 nodes.

**Prevention:** The chunking logic handles this automatically. But if it fails:

**Detection:** Coverage check shows missing nodes in that stage.

**Fix:** Explicitly instruct chunking:
```
Document Stage 3 in chunks. Start with part 01 covering the first 3 top-level containers.
```

---

### Failure Mode 3: Generic Audit Purposes

**What happens:** Stage-writer produces vague audit purposes like "Supports data processing" that fail semantic QA.

**Prevention:** Write specific, detailed `stage_objective` values in manual_context.json. The more specific your stage objectives, the more specific the node audit purposes will be.

**Detection:** Semantic QA flags generic audit purposes.

**Fix:** Re-run the affected stage. Optionally, make the stage_objective more specific in manual_context.json first.

---

### Failure Mode 4: STAGE_CONTEXT Header Paraphrasing

**What happens:** Stage-writer paraphrases the values instead of copying them exactly from manual_context.json. Assembler semantic QA detects a mismatch.

**Prevention:** The stage-writer instructions explicitly say "copied exactly." But LLM behavior can vary.

**Detection:** Semantic QA reports "STAGE_CONTEXT header does not match."

**Fix:** Re-run the affected stage. In semi-manual mode, add emphasis:
```
Document Stage 2. IMPORTANT: Copy the STAGE_CONTEXT values exactly from manual_context.json — do not paraphrase.
```

---

### Failure Mode 5: Claude Code Loses Pipeline Context

**What happens:** In long sessions, Claude Code may lose track of which phase it's on or skip validation steps.

**Prevention:** Use semi-manual mode for important runs. Give one phase at a time.

**Detection:** Output files missing, wrong phase order, skipped validation.

**Fix:** Use semi-manual mode. Or start a fresh claude session and resume — the manifest enables smart resume.

---

### Failure Mode 6: Workflow Folder Structure Issues

**What happens:** Scout finds 0 stages or produces incorrect inventory.

**Prevention:** Verify the folder structure before running:
```bash
ls ./workflow/workflow.knime  # Must exist
ls ./workflow/Component*      # Should show component folders
```

**Detection:** Scout reports 0 stages or inventory has wrong counts.

**Fix:** Check that you copied the workflow contents (not the folder itself) into `./workflow/`.

---

### Failure Mode 7: Assembler Produces Incomplete node_comments.json

**What happens:** node_comments.json is missing hierarchy fields or has wrong parent_ids.

**Prevention:** This is the assembler's responsibility. The instructions are explicit.

**Detection:** Check after Phase 4:
```bash
python3 -c "
import json
data = json.load(open('artifacts/node_comments.json'))
missing = [n['id'] for n in data['nodes'] if 'parent_id' not in n]
print(f'Nodes missing parent_id field: {len(missing)}')
if missing[:5]: print(f'  Examples: {missing[:5]}')
"
```

**Fix:** Re-run Phase 4 only:
```bash
rm output/FINAL_DOCUMENTATION.md artifacts/workflow_manifest.json
rm artifacts/node_comments.json artifacts/audit_trace.json
```
Then: `Execute Phase 4: Run the assembler agent.`

---

## Summary: The Golden Path

For bulletproof results across all 10 workflows:

```
1. Set up workspace (once)
2. For each workflow:
   a. Copy workflow into ./workflow/
   b. Run scout only → get stage numbers and node IDs
   c. Write manual_context.json (human step — 15-30 min)
   d. Validate context against inventory
   e. Run full pipeline
   f. Check QA output — both gates must be ✅
   g. If any ❌ → fix and rerun affected phases
   h. Collect outputs to ./completed/
3. Review all 10 final documents
4. Done
```

The pipeline is deterministic. If manual_context.json is correct and the workflow folder is properly loaded, the pipeline will produce complete, semantically aligned documentation every time.
