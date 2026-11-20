#requires -Version 7.2
[CmdletBinding()]param()
$ErrorActionPreference='Stop'
$node=(Get-Command node -CommandType Application).Source
$agent=(Read-Host 'D-ID agent ID (agt_...)').Trim()
if($agent -cnotmatch '^agt_[a-zA-Z0-9_-]{1,110}$'){throw 'Expected the D-ID agent ID, starting with agt_.'}
$secret=Read-Host 'D-ID API credential (hidden; do not enter it into chat)' -AsSecureString
try {
  $raw=[Net.NetworkCredential]::new('', $secret).Password.Trim()
  $raw=$raw -replace '^Basic\s+',''
  if($raw.Contains(':')){$raw=[Convert]::ToBase64String([Text.Encoding]::UTF8.GetBytes($raw))}
  if($raw -cnotmatch '^[A-Za-z0-9+/=]{12,1024}$'){throw 'Expected a D-ID Basic credential or username:password pair.'}
  Write-Host 'Opening the local Catalyst presenter. No charge is requested until you confirm and click Connect.'
  @{agent=$agent;basic=$raw}|ConvertTo-Json -Compress|& $node (Join-Path $PSScriptRoot 'start-did.cjs')
  if($LASTEXITCODE){throw 'The local presenter exited with an error.'}
}finally{$secret.Dispose();Remove-Variable raw,secret -ErrorAction SilentlyContinue}
