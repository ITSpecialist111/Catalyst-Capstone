#requires -Version 7.2
# Offline contract test. The URI is only a string; no vault, operator data or vendor is accessed.
$ErrorActionPreference = 'Stop'
$binder = Join-Path $PSScriptRoot 'bind-did.ps1'
$prefix = 'https://kv-cap3-did-dia943d.vault.azure.net/secrets/did-basic/'
$uri = $prefix + ('0' * 32)
foreach ($invalid in @($prefix, $uri.Replace('943d.', '943d.other.'), "$uri#fragment", "$uri`n", 'not-a-uri')) {
    try { $null = & $binder -SecretUri $invalid -AgentId agt_offline }
    catch { if ($_.Exception.Message -like 'Expected a versioned HTTPS identifier*') { continue }; throw }
    throw 'Accepted an invalid secret identifier.'
}
try { $null = & $binder -SecretUri $uri -AgentId 'agt_bad/id'; throw 'Accepted invalid agent ID.' }
catch { if ($_.Exception.Message -ne 'Expected a Catalyst D-ID agent ID.') { throw } }

$base = az bicep build --file (Join-Path $PSScriptRoot 'archive-workday.bicep') --stdout --only-show-errors
if ($LASTEXITCODE) { throw 'Baseline compile failed.' }
$original = $base | Out-String | ConvertFrom-Json -AsHashtable
$original.resources = @($original.resources | Where-Object name -CEQ 'ca-cap3-archive-web')
$original.Remove('metadata')
$candidate = & $binder -SecretUri $uri -AgentId agt_offline | ConvertFrom-Json -AsHashtable
if ($candidate.resources.Count -ne 1) { throw 'The handoff must target only the archive web app.' }
$app = $candidate.resources[0]
$secrets = $app.properties.configuration.secrets
$envs = $candidate.variables.didHandoffWebEnv
if ($secrets[-1].Count -ne 3 -or $secrets[-1].name -cne 'did-basic' -or
    $secrets[-1].keyVaultUrl -cne $uri -or $secrets[-1].identity -cne 'system' -or
    $envs.Count -ne 3 -or $envs[0].secretRef -cne 'did-basic' -or $envs[0].Contains('value') -or
    $envs[1].value -cne 'agt_offline' -or $envs[2].value -cne 'off') { throw 'Unsafe binding.' }

# Reverse only the intended edits. Any dropped secret, changed mount, image, env,
# registry, secure parameter expression, scale setting etc. must fail the comparison.
$baseApp = $original.resources[0]
$baseEnv = $baseApp.properties.template.containers[0].env
$expected = "[concat($($baseEnv.Substring(1,$baseEnv.Length-2)), variables('didHandoffWebEnv'))]"
if ($app.properties.template.containers[0].env -cne $expected -or
    (ConvertTo-Json $app.identity -Compress) -cne (ConvertTo-Json $baseApp.identity -Compress) -or
    $app.condition -notlike '*rg-capstone-v3-diamond*') { throw 'Invalid app scope or composition.' }
$app.properties.template.containers[0].env = $baseEnv
$app.properties.configuration.secrets = @($secrets | Select-Object -SkipLast 1)
$app.identity = $baseApp.identity
$app.Remove('condition')
$candidate.variables.Remove('didHandoffWebEnv')
if ((ConvertTo-Json $candidate -Depth 60 -Compress) -cne (ConvertTo-Json $original -Depth 60 -Compress)) {
    throw 'Candidate contains unrelated release changes.'
}
'PASS: invalid inputs rejected; disabled web-only reference; unrelated release configuration preserved.'
