'use strict';
function shiftReport(r) {
  const trace = r.trace.filter(e => e.workflowId === r.workflowId && e.siteId === r.siteId);
  if (!r.board.length || trace.length !== r.trace.length || !trace.every((e,i) => e.seq === i+1) ||
      trace.at(-1)?.kind !== 'board-assembled' ||
      (!r.sample && r.board.some(row => row.workflowId !== r.workflowId || row.scopeId !== r.scopeId)))
    throw Error('A complete, site-correlated shift receipt is required.');
  const source = r.sample ? 'Public sample' : r.executionMode === 'scheduled-job' ? 'Scheduled synthetic shift' : r.provenance === 'synthetic-site-fixtures' ? 'Operator shift' : 'Local shift';
  const lines = [`# Catalyst | End-of-shift report`, '', `${source} · synthetic site ${r.siteId} · ${r.scenario}`,
    `Workflow: ${r.workflowId}`, '', '## Operating plan and work completed', ''];
  let cited = 0;
  for (const row of r.board) {
    const steps = trace.filter(e => e.capabilityId === row.capabilityId);
    const plan = steps.find(e => e.kind === 'work-assigned');
    const binding = steps.find(e => e.kind === 'resources-attached');
    const read = steps.find(e => e.kind === 'source-read');
    const evidence = steps.find(e => e.kind === 'evidence-bound');
    const linked = read?.sourceRef && binding?.knowledgeRef && row.sources.includes(read.sourceRef) &&
      row.sources.includes(binding.knowledgeRef) && binding.seq < read.seq && read.seq < evidence?.seq;
    if (linked) cited++;
    lines.push(`### ${row.capabilityId} · ${row.state}`, row.summary,
      `Owner: ${row.owner || 'study supervisor'} · Case authority: ${row.autonomy}`,
      `Reason: ${plan?.reason || 'not recorded'}`,
      `Tool: ${binding?.tool || 'not recorded'} · Knowledge: ${binding?.knowledge || 'not recorded'} · Connector: ${binding?.connector || 'not recorded'}`,
      `Evidence: ${linked ? row.sources.join('; ') : 'incomplete citation chain'}`, '');
  }
  const pending = r.board.filter(row => row.state === 'awaiting-human').length;
  lines.push('## Day-end breakdown', '',
    `${r.board.length} work items; ${pending} pending human decisions; ${r.ledger.temporaryRoles} temporary roles.`,
    `Evidence coverage: ${cited}/${r.board.length} work items link a read signal and a work card to a finding. This is a receipt check, not clinical validation.`,
    `Missing-signal holds: ${r.holds.length ? r.holds.join('; ') : 'none recorded'}.`,
    `Model calls: ${r.ledger.modelCalls}; tokens: ${r.ledger.inputTokens} in / ${r.ledger.outputTokens} out; inference cost: USD ${r.ledger.inferenceUsd} (not total operating cost).`,
    `Processing: ${r.ledger.durationMs == null ? 'not measured for this sample' : `${r.ledger.durationMs} ms`}${r.executionMode === 'presenter-paced' ? ' including presenter pacing' : ''}.`,
    `Runtime events: ${r.events.map(e => `${e.kind}:${e.capabilityId}`).join(' → ')}.`,
    '', 'No external delivery, patient contact, clinical-record update or regulatory submission.', '');
  return lines.join('\n');
}
function wordReport(markdown){
  const body=markdown.replace(/[\\{}]|[^\x20-\x7e]/g,c=>{
    if(c==='\n')return '\\par\n';
    const v=c.charCodeAt(0);return v<=126?'\\'+c:`\\u${v>32767?v-65536:v}?`;
  });
  return '{\\rtf1\\ansi\\uc1 '+body+'}';
}
if (typeof module !== 'undefined') module.exports = {shiftReport,wordReport};
