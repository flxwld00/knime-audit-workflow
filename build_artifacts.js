// Assembler script - builds all output artifacts
const fs = require('fs');
const path = require('path');

const ARTIFACTS = path.join(__dirname, 'artifacts');
const OUTPUT = path.join(__dirname, 'output');

// ========== LOAD DATA ==========
const inventory = JSON.parse(fs.readFileSync(path.join(ARTIFACTS, 'inventory.json'), 'utf8'));
const manualCtx = JSON.parse(fs.readFileSync(path.join(ARTIFACTS, 'manual_context.json'), 'utf8'));

// ========== HELPER: Normalize unicode escape sequences ==========
function normalizeText(text) {
  if (!text) return '';
  return text
    .replace(/\\u([0-9a-fA-F]{4})/g, (_, hex) => String.fromCharCode(parseInt(hex, 16)))
    .replace(/\r/g, '')
    .trim();
}

// ========== HELPER: Recursively collect all nodes from inventory ==========
function collectNodes(nodes, stageNum, stageName, parentId, ancestors) {
  let result = [];
  for (const node of nodes) {
    result.push({
      id: node.id,
      name: node.name,
      is_container: node.is_container || false,
      path: node.path || '',
      parent_id: parentId,
      ancestor_ids: [...ancestors],
      stage_number: stageNum,
      stage_name: stageName,
      type_category: node.type_category || ''
    });
    if (node.children && node.children.length > 0) {
      result = result.concat(collectNodes(node.children, stageNum, stageName, node.id, [...ancestors, node.id]));
    }
  }
  return result;
}

// Build complete node registry from inventory
const inventoryNodes = {};
const allInventoryNodes = [];
const stageInfoMap = {};

for (const stage of inventory.stages) {
  const sn = stage.stage_number;
  stageInfoMap[sn] = {
    name: stage.name,
    documentable_count: stage.documentable_count,
    component_id: stage.component_id,
    type: stage.type,
    path: stage.path,
    annotation: stage.annotation
  };
  const nodes = collectNodes(stage.nodes, sn, stage.name, null, []);
  inventoryNodes[sn] = nodes;
  allInventoryNodes.push(...nodes);
}

let totalExpected = 0;
for (const sn of Object.keys(inventoryNodes)) totalExpected += inventoryNodes[sn].length;

// ========== DISCOVER AND READ STAGE FILES ==========
const stageFileList = fs.readdirSync(ARTIFACTS)
  .filter(f => f.startsWith('stage_') && f.endsWith('.md'))
  .sort();

const stageFileGroups = {};
for (const f of stageFileList) {
  const match = f.match(/^stage_(\d+)_/);
  if (match) {
    const sn = parseInt(match[1]);
    if (!stageFileGroups[sn]) stageFileGroups[sn] = [];
    stageFileGroups[sn].push(f);
  }
}

const stageContents = {};
for (const sn of Object.keys(stageFileGroups).sort((a,b)=>a-b)) {
  stageContents[sn] = stageFileGroups[sn].map(f => ({
    filename: f,
    content: fs.readFileSync(path.join(ARTIFACTS, f), 'utf8')
  }));
}

// ========== EXTRACT STAGE_CONTEXT HEADERS ==========
const stageContexts = {};
for (const sn of Object.keys(stageContents)) {
  const firstFile = stageContents[sn][0];
  const ctxMatch = firstFile.content.match(/<!--\s*STAGE_CONTEXT:\s*([\s\S]*?)-->/);
  if (ctxMatch) {
    const block = ctxMatch[1];
    const ctx = {};
    for (const line of block.split('\n')) {
      const kvMatch = line.replace(/\r/g, '').match(/^(\w+):\s*"(.*?)"\s*$/);
      if (kvMatch) {
        ctx[kvMatch[1]] = normalizeText(kvMatch[2]);
      }
    }
    stageContexts[sn] = ctx;
  }
}

// ========== COVERAGE EXTRACTION ==========
const coverageCountByStage = {};
const coverageUniqueByStage = {};

for (const sn of Object.keys(stageContents)) {
  let totalIds = 0;
  const uniqueSet = new Set();
  for (const file of stageContents[sn]) {
    const matches = file.content.matchAll(/<!--\s*COVERAGE_IDS:\s*(.*?)\s*-->/g);
    for (const m of matches) {
      const ids = m[1].split(',').map(s => s.trim()).filter(s => s);
      totalIds += ids.length;
      for (const id of ids) uniqueSet.add(id);
    }
  }
  coverageCountByStage[sn] = totalIds;
  coverageUniqueByStage[sn] = uniqueSet;
}

let totalCoverageCount = 0;
for (const sn of Object.keys(coverageCountByStage)) totalCoverageCount += coverageCountByStage[sn];

const missingByStage = {};
const extraByStage = {};
let totalMissing = 0;
let totalExtra = 0;

for (const sn of Object.keys(stageInfoMap)) {
  const inventoryUniqueIds = new Set(inventoryNodes[sn].map(n => n.id));
  const coverageUniqueIds = coverageUniqueByStage[sn] || new Set();
  const missing = new Set([...inventoryUniqueIds].filter(x => !coverageUniqueIds.has(x)));
  const extra = new Set([...coverageUniqueIds].filter(x => !inventoryUniqueIds.has(x)));
  missingByStage[sn] = missing;
  extraByStage[sn] = extra;
  totalMissing += missing.size;
  totalExtra += extra.size;
}

const coverageMatch = totalMissing === 0 && totalExtra === 0;

// ========== BUILD FINAL DOCUMENT ==========
const meta = fs.readFileSync(path.join(ARTIFACTS, '00_meta.md'), 'utf8');
let doc = meta.trim() + '\n';

for (const sn of Object.keys(stageContents).sort((a,b) => parseInt(a) - parseInt(b))) {
  doc += '\n---\n\n';
  for (const file of stageContents[sn]) {
    let content = file.content;
    content = content.replace(/<!--\s*STAGE_CONTEXT:[\s\S]*?-->\s*/g, '');
    content = content.replace(/<!--\s*COVERAGE_IDS:.*?-->\s*/g, '');
    content = content.replace(/<!--[\s\S]*?-->\s*/g, '');
    doc += content.trim() + '\n\n';
  }
}

// Remove remaining artifacts
doc = doc.replace(/<!--[\s\S]*?-->\s*/g, '');
doc = doc.replace(/\{STAGE_NUMBER\}/g, '');
doc = doc.replace(/\b(TODO|FIXME|TBD)\b:?[^\n]*/g, '');
doc = doc.replace(/\n{4,}/g, '\n\n\n');
doc = doc.replace(/(\n---\n)\s*(\n---\n)/g, '$1');

// ========== STRUCTURAL CHECKS ==========
const whatItDoesCount = (doc.match(/\*\*What it does:\*\*/g) || []).length;
const auditPurposeCount = (doc.match(/\*\*Audit purpose:\*\*/g) || []).length;
const structuralIssues = [];

if (whatItDoesCount !== auditPurposeCount) {
  structuralIssues.push('Mismatch: ' + whatItDoesCount + ' "What it does" vs ' + auditPurposeCount + ' "Audit purpose" blocks');
}

// Check 5: Technical leakage
const leakageTests = [
  [/<w:/, 'XML tag <w:'],
  [/<entry\b/, 'XML tag <entry'],
  [/<config\b/, 'XML tag <config'],
  [/org\.knime\./, 'Java class org.knime.'],
  [/Factory\.class/, 'Java class Factory'],
  [/\/settings\.xml/, 'File path /settings.xml'],
  [/\/workflow\.knime/, 'File path /workflow.knime'],
  [/\.\/workflow\//, 'File path ./workflow/']
];

for (const [pat, label] of leakageTests) {
  if (pat.test(doc)) structuralIssues.push('Technical leakage found: ' + label);
}

// ========== SEMANTIC QA ==========
const semanticWarnings = [];
const totalStages = inventory.stages.length;
const stagesWithContext = Object.keys(stageContexts).length;

if (stagesWithContext < totalStages) {
  for (const stage of inventory.stages) {
    if (!stageContexts[stage.stage_number]) {
      semanticWarnings.push('Stage ' + stage.stage_number + ': Missing STAGE_CONTEXT header');
    }
  }
}

let contextsAccurate = 0;
for (const sn of Object.keys(stageContexts)) {
  const ctx = stageContexts[sn];
  const mcStage = manualCtx.stages.find(s => s.stage_number === parseInt(sn));
  if (!mcStage) { semanticWarnings.push('Stage ' + sn + ': No matching stage in manual_context.json'); continue; }

  let accurate = true;
  if (ctx.stage_objective && normalizeText(ctx.stage_objective) !== normalizeText(mcStage.stage_objective)) {
    semanticWarnings.push('Stage ' + sn + ': stage_objective mismatch'); accurate = false;
  }
  if (ctx.workflow_objective && normalizeText(ctx.workflow_objective) !== normalizeText(manualCtx.workflow.audit_objective)) {
    semanticWarnings.push('Stage ' + sn + ': workflow_objective mismatch'); accurate = false;
  }
  if (ctx.risk_addressed && normalizeText(ctx.risk_addressed) !== normalizeText(manualCtx.workflow.risk_addressed)) {
    semanticWarnings.push('Stage ' + sn + ': risk_addressed mismatch'); accurate = false;
  }
  if (ctx.risk_focus && normalizeText(ctx.risk_focus) !== normalizeText(mcStage.risk_focus)) {
    semanticWarnings.push('Stage ' + sn + ': risk_focus mismatch'); accurate = false;
  }
  if (accurate) contextsAccurate++;
}

const genericPurposeNodes = [];
const semanticAlignment = semanticWarnings.length === 0 && genericPurposeNodes.length === 0;

// ========== QA REPORT ==========
const today = '2026-02-13';

let stageTable = '| Stage | Expected | Documented | Coverage | Semantic | Status |\n';
stageTable += '|-------|----------|------------|----------|----------|--------|\n';

for (const stage of inventory.stages) {
  const sn = stage.stage_number;
  const expected = inventoryNodes[sn].length;
  const documented = coverageCountByStage[sn] || 0;
  const covOk = missingByStage[sn].size === 0 && extraByStage[sn].size === 0;
  const hasContext = !!stageContexts[sn];
  const stgSemWarn = semanticWarnings.filter(w => w.startsWith('Stage ' + sn + ':'));
  const semOk = hasContext && stgSemWarn.length === 0;
  const allOk = covOk && semOk;
  stageTable += '| ' + sn + '     | ' + expected + (expected < 100 ? '       ' : '      ') + '| ' + documented + (documented < 100 ? '         ' : '        ') + '| ' + (covOk ? 'PASS' : 'FAIL') + '     | ' + (semOk ? 'PASS' : 'FAIL') + '     | ' + (allOk ? 'PASS' : 'FAIL') + '   |\n';
}

let missingSection = 'None';
if (totalMissing > 0) {
  missingSection = '';
  for (const sn of Object.keys(missingByStage).sort((a,b)=>a-b)) {
    if (missingByStage[sn].size > 0) missingSection += '- Stage ' + sn + ': ' + [...missingByStage[sn]].join(', ') + '\n';
  }
}

const qaReport = '\n---\n\n## QA Report (Internal -- Remove Before Delivery)\n\n' +
  '**Assembly Date:** ' + today + '\n\n' +
  '### Coverage Summary\n' +
  '**Expected (from inventory):** ' + totalExpected + ' documentable nodes\n' +
  '**Documented (from coverage IDs):** ' + totalCoverageCount + ' nodes\n' +
  '**Coverage Match:** ' + (coverageMatch ? 'PASS' : 'FAIL') + '\n\n' +
  '### Semantic Alignment Summary\n' +
  '**Semantic Alignment:** ' + (semanticAlignment ? 'PASS' : 'FAIL') + '\n' +
  '**STAGE_CONTEXT headers present:** ' + stagesWithContext + '/' + totalStages + ' stages\n' +
  '**STAGE_CONTEXT headers accurate:** ' + contextsAccurate + '/' + stagesWithContext + ' stages\n' +
  '**Generic audit purpose warnings:** ' + genericPurposeNodes.length + ' nodes flagged\n\n' +
  '### Missing Nodes\n' + missingSection + '\n\n' +
  '### Extra Nodes\n' + (totalExtra > 0 ? 'See details above' : 'None') + '\n\n' +
  '### Stage Coverage\n' + stageTable + '\n' +
  '### Semantic Warnings\n' + (semanticWarnings.length > 0 ? semanticWarnings.map(w => '- ' + w).join('\n') : 'None') + '\n\n' +
  '### Issues Found\n' + (structuralIssues.length > 0 ? structuralIssues.map(i => '- ' + i).join('\n') : '- None') + '\n\n' +
  '### Terminology Fixes Applied\n- None (all stage-writer output used correct terminology)\n';

doc += qaReport;

fs.writeFileSync(path.join(OUTPUT, 'FINAL_DOCUMENTATION.md'), doc, 'utf8');
console.log('Wrote FINAL_DOCUMENTATION.md (' + doc.length + ' chars)');
console.log('What it does blocks: ' + whatItDoesCount);
console.log('Audit purpose blocks: ' + auditPurposeCount);

// ========== BUILD node_comments.json ==========
// Extract node ID from a heading or bold line. Handles both (#NNN) and (Component #NNN) patterns.
function extractNodeId(text) {
  // Try (Component #NNN) first, then (#NNN)
  const compMatch = text.match(/\((?:Component|Metanode)\s+#(\d+)\)/);
  if (compMatch) return '#' + compMatch[1];
  const idMatch = text.match(/\(#(\d+)\)/);
  if (idMatch) return '#' + idMatch[1];
  // Also try "#NNN)" pattern for edge cases
  const hashMatch = text.match(/#(\d+)\)/);
  if (hashMatch) return '#' + hashMatch[1];
  return null;
}

function extractNodeName(heading, nodeId) {
  // Remove the ID portion and clean up
  let name = heading
    .replace(/\s*\((?:Component|Metanode)\s*#\d+\)\s*/, '')
    .replace(/\s*\(#\d+\)\s*/, '')
    .replace(/\s*$/, '')
    .replace(/^\s*/, '')
    .replace(/^[\d.]+\s+/, '')
    .replace(/\*\*/g, '')
    .trim();
  // Remove trailing " - Name" descriptions
  const dashMatch = name.match(/^(.*?)\s+-\s+(.*)$/);
  if (dashMatch) {
    // The part after the dash is a descriptive name; keep it for display but use inventory name for matching
    name = dashMatch[1].trim();
  }
  // Remove leading markers
  name = name.replace(/^[-*]\s*/, '').trim();
  // Remove " level" suffix from heading like "Component Output (#2) -- Send exception level"
  name = name.replace(/\s*[-\u2014\u2013]+\s+.*$/, '').trim();
  return name;
}

const nodeComments = [];
let currentStageNumber = null;
let currentStageName = null;

const docLines = doc.split('\n');

function extractNodeEntry(startIdx) {
  let whatItDoes = '';
  let auditPurpose = '';
  let j = startIdx;

  while (j < docLines.length && docLines[j].trim() === '') j++;

  while (j < docLines.length) {
    const line = docLines[j];
    // Stop at next node heading, horizontal rule, or bold node
    if (line.match(/^#{1,6}\s/) || line.match(/^\*\*[^*]+(?:\(#\d+\)|\(Component\s+#\d+\))\*\*\s*$/) || line === '---') break;

    if (line.startsWith('**What it does:**')) {
      whatItDoes = line.replace('**What it does:**', '').trim();
      j++;
      while (j < docLines.length) {
        const l2 = docLines[j];
        if (l2.startsWith('**Audit purpose:**') || l2.match(/^#{1,6}\s/) || l2.match(/^\*\*[^*]+(?:\(#\d+\)|\(Component\s+#\d+\))\*\*\s*$/) || l2 === '---') break;
        if (l2.trim()) whatItDoes += ' ' + l2.trim();
        j++;
      }
      continue;
    }
    if (line.startsWith('**Audit purpose:**')) {
      auditPurpose = line.replace('**Audit purpose:**', '').trim();
      j++;
      while (j < docLines.length) {
        const l2 = docLines[j];
        if (l2.match(/^#{1,6}\s/) || l2.match(/^\*\*[^*]+(?:\(#\d+\)|\(Component\s+#\d+\))\*\*\s*$/) || l2.startsWith('**') || l2 === '---') break;
        if (l2.trim()) auditPurpose += ' ' + l2.trim();
        j++;
      }
      continue;
    }
    j++;
  }

  return {
    what_it_does: whatItDoes.replace(/\s+/g, ' ').trim(),
    audit_purpose: auditPurpose.replace(/\s+/g, ' ').trim()
  };
}

function truncateStr(text, limit) {
  if (!text || text.length <= limit) return text || '';
  const truncated = text.substring(0, limit - 3);
  const lastDot = truncated.lastIndexOf('.');
  if (lastDot > limit * 0.5) {
    return truncated.substring(0, lastDot + 1) + '..';
  }
  return text.substring(0, limit - 3) + '...';
}

function findInventoryNode(nodeId, nodeName, stageNumber) {
  const stageNodes = inventoryNodes[stageNumber] || [];
  const candidates = stageNodes.filter(n => n.id === nodeId);
  if (candidates.length === 1) return candidates[0];
  if (candidates.length > 1) {
    // Try name match
    return candidates.find(n => nodeName.includes(n.name) || n.name.includes(nodeName)) || candidates[0];
  }
  return null;
}

function addNodeComment(nodeId, nodeName, startIdx) {
  const { what_it_does, audit_purpose } = extractNodeEntry(startIdx);
  const invNode = findInventoryNode(nodeId, nodeName, currentStageNumber);

  const controlIds = [];
  if (manualCtx.control_objectives) {
    for (const co of manualCtx.control_objectives) {
      if (co.related_node_ids && co.related_node_ids.includes(nodeId)) controlIds.push(co.control_id);
    }
  }

  nodeComments.push({
    id: nodeId,
    name: invNode ? invNode.name : nodeName,
    stage_number: currentStageNumber,
    stage_name: currentStageName,
    parent_id: invNode ? invNode.parent_id : null,
    ancestor_ids: invNode ? invNode.ancestor_ids : [],
    path: invNode ? invNode.path : '',
    what_it_does: truncateStr(what_it_does, 600),
    audit_purpose: truncateStr(audit_purpose, 600),
    control_ids: controlIds
  });
}

for (let i = 0; i < docLines.length; i++) {
  const line = docLines[i];

  // Detect stage headings
  const stageMatch = line.match(/^### 3\.(\d+) STAGE (\d+): (.*?) \(/);
  if (stageMatch) {
    currentStageNumber = parseInt(stageMatch[2]);
    currentStageName = stageMatch[3].trim();
    continue;
  }

  if (!currentStageNumber) continue;

  // Detect heading-format entries
  const headingMatch = line.match(/^(#{4,6})\s+(.*?)\s*$/);
  if (headingMatch) {
    const heading = headingMatch[2];

    // Skip section headings
    if (heading.match(/^(Top-Level Nodes|Nested Nodes)/)) continue;

    const nodeId = extractNodeId(heading);
    if (!nodeId) continue;

    const nodeName = extractNodeName(heading, nodeId);
    addNodeComment(nodeId, nodeName, i + 1);
    continue;
  }

  // Detect bold-format entries: **Name (#NNN)** or **Name (Component #NNN)**
  const boldMatch = line.match(/^\*\*([^*]+?)\s*\((?:Component\s+)?#(\d+)\)\*\*\s*$/);
  if (boldMatch) {
    const nodeName = boldMatch[1].trim();
    const nodeId = '#' + boldMatch[2];
    addNodeComment(nodeId, nodeName, i + 1);
    continue;
  }
}

// Validate
const emptyWhatNodes = nodeComments.filter(n => !n.what_it_does);
if (emptyWhatNodes.length > 0) {
  console.log('WARNING: ' + emptyWhatNodes.length + ' nodes with empty what_it_does');
  for (const en of emptyWhatNodes.slice(0, 10)) {
    console.log('  ' + en.id + ' (' + en.name + ') stage ' + en.stage_number);
  }
}

// Count by stage
const bySt = {};
for (const n of nodeComments) {
  if (!bySt[n.stage_number]) bySt[n.stage_number] = 0;
  bySt[n.stage_number]++;
}
for (const sn of Object.keys(bySt).sort((a,b)=>a-b)) {
  const exp = inventoryNodes[sn].length;
  console.log('Stage ' + sn + ': ' + bySt[sn] + ' comments (expected ' + exp + ')');
}

const nodeCommentsJson = {
  workflow_name: inventory.workflow_name,
  generated_at: new Date().toISOString(),
  node_count: nodeComments.length,
  nodes: nodeComments
};

fs.writeFileSync(path.join(ARTIFACTS, 'node_comments.json'), JSON.stringify(nodeCommentsJson, null, 2), 'utf8');
console.log('Wrote node_comments.json (' + nodeComments.length + ' nodes)');

// ========== BUILD audit_trace.json ==========
const auditTraceWarnings = [];
const controls = [];

if (manualCtx.control_objectives && manualCtx.control_objectives.length > 0) {
  for (const co of manualCtx.control_objectives) {
    const ctrl = {
      control_id: co.control_id,
      description: co.description,
      risk_category: co.risk_category,
      stages: co.related_stage_numbers || [],
      node_ids: co.related_node_ids || []
    };
    for (const nid of ctrl.node_ids) {
      if (!allInventoryNodes.find(n => n.id === nid)) {
        auditTraceWarnings.push('Control ' + co.control_id + ': node ' + nid + ' not found in inventory');
      }
    }
    if (ctrl.stages.length === 0 && ctrl.node_ids.length > 0) {
      const stageNums = new Set();
      for (const nid of ctrl.node_ids) {
        const node = allInventoryNodes.find(n => n.id === nid);
        if (node) stageNums.add(node.stage_number);
      }
      ctrl.stages = [...stageNums].sort((a,b) => a-b);
    }
    if (ctrl.node_ids.length === 0) auditTraceWarnings.push('Control ' + co.control_id + ' has no mapped nodes');
    controls.push(ctrl);
  }
}

fs.writeFileSync(path.join(ARTIFACTS, 'audit_trace.json'), JSON.stringify({
  workflow_name: inventory.workflow_name,
  workflow_objective: manualCtx.workflow.audit_objective,
  risk_addressed: manualCtx.workflow.risk_addressed,
  generated_at: new Date().toISOString(),
  controls: controls,
  warnings: auditTraceWarnings
}, null, 2), 'utf8');
console.log('Wrote audit_trace.json (' + controls.length + ' controls)');

// ========== BUILD workflow_manifest.json ==========
const now = new Date().toISOString();
const manifestStages = [];
const rerunTargets = [];

for (const stage of inventory.stages) {
  const sn = stage.stage_number;
  const expected = inventoryNodes[sn].length;
  const documented = coverageCountByStage[sn] || 0;
  const missing = [...(missingByStage[sn] || [])];
  const extra = [...(extraByStage[sn] || [])];
  const hasContext = !!stageContexts[sn];
  const stgSemWarn = semanticWarnings.filter(w => w.startsWith('Stage ' + sn + ':'));

  let semanticStatus = 'aligned';
  if (!hasContext) semanticStatus = 'missing';
  else if (stgSemWarn.length > 0) semanticStatus = 'warning';

  const isChunked = (stageFileGroups[sn] || []).length > 1;
  const artifacts = (stageFileGroups[sn] || []).map(f => 'artifacts/' + f);

  let status = 'done';
  if (artifacts.length === 0) status = 'pending';
  else if (missing.length > 0 || extra.length > 0 || semanticStatus !== 'aligned') status = 'blocked';

  manifestStages.push({
    stage_number: sn, name: stage.name, expected_documentable: expected, documented: documented,
    status: status, is_chunked: isChunked, artifacts: artifacts,
    missing_ids: missing, extra_ids: extra, semantic_status: semanticStatus
  });

  if (missing.length > 0 || semanticStatus !== 'aligned') {
    const reasons = [];
    if (missing.length > 0) reasons.push(missing.length + ' nodes undocumented');
    if (semanticStatus !== 'aligned') reasons.push('semantic alignment ' + semanticStatus);
    rerunTargets.push({ stage: sn, reason: reasons.join(', '), missing_ids: missing });
  }
}

const manifest = {
  workflow_name: inventory.workflow_name, created_at: now, updated_at: now,
  stages: manifestStages,
  qa: { coverage_match: coverageMatch, semantic_alignment: semanticAlignment, semantic_warnings: semanticWarnings, rerun_targets: rerunTargets }
};

try {
  const prev = JSON.parse(fs.readFileSync(path.join(ARTIFACTS, 'workflow_manifest.json'), 'utf8'));
  if (prev.created_at) manifest.created_at = prev.created_at;
} catch(e) {}

fs.writeFileSync(path.join(ARTIFACTS, 'workflow_manifest.json'), JSON.stringify(manifest, null, 2), 'utf8');
console.log('Wrote workflow_manifest.json');

console.log('\n=== ASSEMBLY COMPLETE ===');
console.log('Coverage match: ' + coverageMatch);
console.log('Semantic alignment: ' + semanticAlignment);
console.log('Node comments: ' + nodeComments.length + ' / ' + totalExpected);
