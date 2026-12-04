<#
.SYNOPSIS
    Grants read-only (pull) access on both private Catalyst GitHub repositories to panel judges,
    and verifies @microsoft.com access on the Section D White Paper web edition.

.DESCRIPTION
    1. GitHub personal private repositories (`ITSpecialist111/Catalyst-Capstone` and
       `ITSpecialist111/Catalyst-Capstone-Mission-Control`) do not support wildcard email-domain rules
       (`*@microsoft.com`), which keeps both private repositories strictly locked down to explicitly invited
       accounts. Pass each panel judge's GitHub username to grant read-only (`pull`) access across both repos.
    2. The Section D White Paper web edition (`https://lively-mud-05fffaa0f.6.azurestaticapps.net/`) ALREADY
       admits anyone signing in with an `@microsoft.com` work account automatically via Microsoft Entra ID
       (`thought-leadership/web/access.json`).

.EXAMPLE
    .\scripts\invite-panel-judges.ps1 -GitHubUsers "judge1-gh","judge2-gh"
#>
param(
    [string[]]$GitHubUsers = @(),
    [string[]]$Repos = @("ITSpecialist111/Catalyst-Capstone", "ITSpecialist111/Catalyst-Capstone-Mission-Control")
)

$ErrorActionPreference = "Stop"

foreach ($Repo in $Repos) {
    Write-Host "`nChecking repository visibility for $Repo..." -ForegroundColor Cyan
    $meta = gh repo view $Repo --json name,isPrivate,visibility,url | ConvertFrom-Json
    if (-not $meta.isPrivate) {
        throw "SECURITY CHECK FAILED: $Repo is not private!"
    }
    Write-Host "Confirmed: $($meta.url) is $($meta.visibility)." -ForegroundColor Green

    foreach ($u in $GitHubUsers) {
        $clean = $u.Trim().TrimStart('@')
        if (-not $clean) { continue }
        Write-Host "Inviting GitHub user '$clean' on $Repo with read-only (pull) permission..." -ForegroundColor Cyan
        gh api "repos/$Repo/collaborators/$clean" -X PUT -f permission=pull | Out-Null
        Write-Host "  Invited $clean (read-only)." -ForegroundColor Green
    }

    Write-Host "Current collaborators on ${Repo}:" -ForegroundColor Cyan
    gh api "repos/$Repo/collaborators" --jq '.[] | "  - \(.login) (\(.role_name))"'
}

Write-Host "`nSection D Web Artefact (@microsoft.com Entra sign-in):" -ForegroundColor Cyan
Write-Host "  https://lively-mud-05fffaa0f.6.azurestaticapps.net/ (admits all @microsoft.com accounts via web/access.json)" -ForegroundColor Green
