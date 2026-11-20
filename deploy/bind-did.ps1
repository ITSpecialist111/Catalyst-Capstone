#requires -Version 7.2
<#
.SYNOPSIS
Build a disabled, web-only ARM release candidate. Never applies it.
.DESCRIPTION
ACA merge-patch replaces arrays; GET redacts inline secrets. Build from the
reviewed owning release, not a live export. See diamond-service-parity.md for
the identity, secure release-input, drift, budget mount and browser gates.
#>
[CmdletBinding(PositionalBinding=$false)]
param(
    [Parameter(Mandatory)][string]$SecretUri,
    [Parameter(Mandatory)][string]$AgentId
)
$ErrorActionPreference = 'Stop'
if ($SecretUri -cnotmatch '\Ahttps://kv-cap3-did-dia943d\.vault\.azure\.net/secrets/did-basic/[0-9a-f]{32}\z') {
    throw 'Expected a versioned HTTPS identifier for did-basic in the dedicated Diamond vault.'
}
if ($AgentId -cnotmatch '\Aagt_[A-Za-z0-9_-]{1,110}\z') { throw 'Expected a Catalyst D-ID agent ID.' }

$source = Join-Path $PSScriptRoot 'archive-workday.bicep'
$sourceText = [IO.File]::ReadAllText($source).Replace("`r`n","`n")
$digest = [Convert]::ToHexString([Security.Cryptography.SHA256]::HashData([Text.Encoding]::UTF8.GetBytes($sourceText)))
if ($digest -ne '0AC0214DC396CDAA0AFEE6076D10E5E9399547E735AD43FEF516524A13F3F3EE') {
    throw 'Archive release source changed. Re-review scope and secure parameter expressions before generating any output.'
}
$raw = az bicep build --file $source --stdout --only-show-errors
if ($LASTEXITCODE -ne 0) { throw 'Cannot compile the owning release; no binding produced.' }
$text = $raw -join "`n"
$arm = ConvertFrom-Json -AsHashtable -InputObject $text
$name = 'ca-cap3-archive-web'
$apps = @($arm.resources | Where-Object { $_.type -ceq 'Microsoft.App/containerApps' -and $_.name -ceq $name })
if ($apps.Count -ne 1) { throw 'Expected exactly one archive web app in the release.' }
$app = $apps[0]
$cfg = $app.properties.configuration
$containers = $app.properties.template.containers
$envExpr = $containers[0].env
if ($app.properties.environmentId -cne "[resourceId('Microsoft.App/managedEnvironments', 'cae-capstone-v3-archive')]" -or
    $cfg.ingress.external -ne $false -or $cfg.ingress.allowInsecure -ne $false -or
    $containers.Count -ne 1 -or $containers[0].name -cne 'web' -or
    $cfg.secrets -isnot [array] -or $envExpr -isnot [string] -or $envExpr -notmatch '^\[concat\(.*\)\]$' -or
    $arm.parameters.operatorId.type -ine 'securestring' -or
    $app.identity.type -cne 'SystemAssigned, UserAssigned' -or
    (ConvertTo-Json $app.identity.userAssignedIdentities -Compress) -cne (ConvertTo-Json $arm.variables.azureIdentity.userAssignedIdentities -Compress) -or
    $text -match 'CATALYST_DID_|"did-basic"|"didHandoffWebEnv"') {
    throw 'Release shape changed or D-ID bindings already exist. Reconcile in the owning release; do not overwrite.'
}

$arm.variables.didHandoffWebEnv = @(
    @{ name='CATALYST_DID_BASIC'; secretRef='did-basic' }
    @{ name='CATALYST_DID_AGENT'; value=$AgentId }
    @{ name='CATALYST_DID_MODE'; value='off' }
)
# Keep the original runtime reference() at resource-property scope. Do not lift it into a variable.
$containers[0].env = "[concat($($envExpr.Substring(1,$envExpr.Length-2)), variables('didHandoffWebEnv'))]"
$cfg.secrets += @{name='did-basic'; keyVaultUrl=$SecretUri; identity='system'}
$app.condition = "[and(equals(subscription().tenantId,'4685bc10-12cd-485d-a7aa-bd31d387dda0'),equals(resourceGroup().id,'/subscriptions/52b1bd41-c8f7-4949-b6a5-62c99d3b64e6/resourceGroups/rg-capstone-v3-diamond'))]"
$arm.resources = @($app)
$arm.Remove('metadata') # The compiler hash describes the original multi-resource template.
# No origin or budget directory is invented. Mode remains off even after successful resolution.
ConvertTo-Json -InputObject $arm -Depth 60
