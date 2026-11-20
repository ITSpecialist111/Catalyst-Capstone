[CmdletBinding()]
param(
  [Parameter(Mandatory)][ValidatePattern('^shift-[a-f0-9]{8}(?:-[a-f0-9]{4}){3}-[a-f0-9]{12}$')][string]$Workflow,
  [Parameter(Mandatory)][ValidateSet('BE-01','NL-01','DE-01','ES-01','PL-01')][string]$Site,
  [Parameter(Mandatory)][ValidatePattern('^ca-capstone-v3--[a-z0-9-]{1,24}$')][string]$Revision,
  [Parameter(Mandatory)][ValidateRange(1,512)][int]$ExpectedCheckpoints
)
$ErrorActionPreference='Stop'
$sub='52b1bd41-c8f7-4949-b6a5-62c99d3b64e6'
$ws=az monitor log-analytics workspace show --subscription $sub -g rg-catalyst-dev-943d -n log-catalyst-dev-943d --query customerId --only-show-errors -o tsv
if($LASTEXITCODE -or $ws -notmatch '^[a-f0-9-]{36}$'){throw 'Cannot resolve the Diamond monitoring workspace'}
$jwt=az account get-access-token --subscription $sub --resource 'https://api.loganalytics.io' --query accessToken --only-show-errors -o tsv
if($LASTEXITCODE -or !$jwt){throw 'Azure Monitor operator authorization unavailable'}
$kql=@"
ContainerAppConsoleLogs_CL
| where TimeGenerated > ago(1d) and ContainerAppName_s == 'ca-capstone-v3' and RevisionName_s == '$Revision'
| extend event=parse_json(Log_s)
| where tostring(event.workflowId) == '$Workflow' and tostring(event.siteId) == '$Site'
| extend checkpoint=tostring(event.event)=='catalyst.shift.checkpoint', seq=toint(event.seq)
| summarize checkpoints=countif(checkpoint), seqs=make_set_if(seq,checkpoint,513), minSeq=minif(seq,checkpoint), maxSeq=maxif(seq,checkpoint), starts=countif(checkpoint and seq==1 and tostring(event.kind)=='shift-started'), finishes=countif(checkpoint and seq==$ExpectedCheckpoints and tostring(event.kind)=='board-assembled'), completions=countif(tostring(event.event)=='catalyst.shift.completed')
| project checkpoints, uniqueSeq=array_length(seqs), minSeq, maxSeq, starts, finishes, completions
"@
try {
  $result=Invoke-RestMethod -Method Post -Uri "https://api.loganalytics.io/v1/workspaces/$ws/query" -Headers @{Authorization="Bearer $jwt"} -ContentType 'application/json' -Body (@{query=$kql;timespan='P1D'}|ConvertTo-Json -Compress) -TimeoutSec 60
} finally {Remove-Variable jwt}
if($result.error -or $result.tables.Count -ne 1 -or $result.tables[0].rows.Count -ne 1 -or
   ($result.tables[0].columns.name -join ',') -cne 'checkpoints,uniqueSeq,minSeq,maxSeq,starts,finishes,completions'){
  throw 'Azure Monitor did not return the expected aggregate proof'
}
$r=$result.tables[0].rows[0]
if(($r -join ',') -ne "$ExpectedCheckpoints,$ExpectedCheckpoints,1,$ExpectedCheckpoints,1,1,1"){
  throw "Trace not verified. Checkpoints, distinct sequences, first, last, starts, finishes, completions: $($r -join ','). Allow for ingestion delay; do not redispatch."
}
[pscustomobject]@{source='Azure Monitor';workflow=$Workflow;site=$Site;revision=$Revision;checkpoints=$ExpectedCheckpoints;completions=1;status='verified'}
