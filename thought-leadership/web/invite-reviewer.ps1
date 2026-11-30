<#
.SYNOPSIS
Invites one reader who does not have a Microsoft work account to the web edition of Governance Doesn't Copy.

.DESCRIPTION
The site opens for anyone who signs in with Microsoft Entra ID using an address in a domain listed in access.json
(@microsoft.com), so colleagues need no invitation. For anyone else, an invitation gives the custom "reviewer" role,
which the gate (api/src/gate.js) also admits, and returns a link. The reader opens the link once and signs in with the
account it names. Invitations last at most 168 hours, and at most 25 people can hold the role.

To remove someone, run: az staticwebapp users update -n <app> -g <group> --authentication-provider aad --user-details <email> --roles authenticated

.EXAMPLE
./invite-reviewer.ps1 -Email reader@example.org
#>
param(
  [Parameter(Mandatory)] [string] $Email,
  [ValidateRange(1, 168)] [int] $Hours = 168,
  [string] $Name = 'swa-governance-doesnt-copy',
  [string] $ResourceGroup = 'rg-governance-doesnt-copy'
)
$ErrorActionPreference = 'Stop'
$domain = az staticwebapp show -n $Name -g $ResourceGroup --query defaultHostname -o tsv
if (-not $domain) { throw "Static Web App $Name not found in $ResourceGroup. Check: az account show" }
$link = az staticwebapp users invite -n $Name -g $ResourceGroup --authentication-provider aad --user-details $Email `
  --roles reviewer --domain $domain --invitation-expiration-in-hours $Hours --query invitationUrl -o tsv
if (-not $link) { throw "The invitation was not created." }
Write-Output "Invitation for $Email, valid for $Hours hours. Send it to them directly; it works once:"
Write-Output $link
