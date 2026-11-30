<#
.SYNOPSIS
Deploys the web edition with its sign-in gate, then checks it as a signed-out visitor.

.DESCRIPTION
Run after build/build-web.mjs. It splits web/dist into the public files and the gate (build/package-web.mjs), installs
the gate's one dependency, deploys both to Azure Static Web Apps and then checks, signed out, that every page of the
paper sends the reader to sign in, that only the public files open, and that version.json names the commit built.

.EXAMPLE
./deploy.ps1                          # production
./deploy.ps1 -Environment check       # a preview environment, to try a change first
#>
param(
  [string] $Environment = 'production',
  [string] $Name = 'swa-governance-doesnt-copy',
  [string] $ResourceGroup = 'rg-governance-doesnt-copy'
)
$ErrorActionPreference = 'Stop'
Push-Location $PSScriptRoot
try {
  node ../build/package-web.mjs
  if ($LASTEXITCODE) { throw 'Packaging failed.' }
  Push-Location out/api
  try {
    npm ci --omit=dev --no-audit --no-fund
    if ($LASTEXITCODE) { throw 'npm ci failed in out/api.' }
  } finally { Pop-Location }

  $token = az staticwebapp secrets list -n $Name -g $ResourceGroup --query properties.apiKey -o tsv
  if (-not $token) { throw "No deployment token for $Name in $ResourceGroup. Check: az account show" }
  npx --yes @azure/static-web-apps-cli@2.1.0 deploy ./out/static --api-location ./out/api --api-language node --api-version 22 `
    --swa-config-location ./out/static --deployment-token $token --env $Environment
  if ($LASTEXITCODE) { throw 'Deployment failed.' }

  $hostName = if ($Environment -eq 'production') {
    az staticwebapp show -n $Name -g $ResourceGroup --query defaultHostname -o tsv
  } else {
    az staticwebapp environment list -n $Name -g $ResourceGroup --query "[?name=='$Environment'].hostname | [0]" -o tsv
  }
  if (-not $hostName) { throw "Could not find the address of environment $Environment." }
  $site = "https://$hostName"
  $built = (Get-Content dist/version.json -Raw | ConvertFrom-Json).commit
  $problems = @()
  foreach ($path in '/', '/index.html', '/site.js', '/governance-doesnt-copy.pdf', '/governance-doesnt-copy-short.pdf', '/media/dragons-den-clip.mp4', '/api/paper') {
    $result = curl.exe -s -o NUL -w '%{http_code} %{redirect_url}' "$site$path"
    if ($result -notmatch '^302 .*/\.auth/login/aad') { $problems += "$path should send a signed-out reader to sign in, but gave: $result" }
  }
  foreach ($path in '/version.json', '/robots.txt', '/denied.html', '/site.css', '/favicon.svg') {
    $code = curl.exe -s -o NUL -w '%{http_code}' "$site$path"
    if ($code -ne '200') { $problems += "$path should be public, but gave $code" }
  }
  if ((curl.exe -s -o NUL -w '%{http_code}' "$site/.auth/login/github") -ne '404') { $problems += 'GitHub sign-in should be switched off' }
  $live = (curl.exe -s "$site/version.json" | ConvertFrom-Json).commit
  if ($live -ne $built) { $problems += "version.json says $live, but web/dist was built from $built" }
  if ($problems) { throw ("Signed-out checks failed on ${site}:`n" + ($problems -join "`n")) }
  Write-Output "Deployed $built to $site. Signed out, every page of the paper asks for sign-in and only the public files open."
  Write-Output 'Now open it signed in with your work account to check the gate admits you.'
} finally {
  Pop-Location
}
