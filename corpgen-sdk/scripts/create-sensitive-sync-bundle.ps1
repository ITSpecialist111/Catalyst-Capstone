param(
    [string]$RepoRoot = (Resolve-Path (Join-Path $PSScriptRoot '..')).Path,
    [string]$OutputDirectory = (Join-Path (Resolve-Path (Join-Path $PSScriptRoot '..')).Path '.sensitive-sync'),
    [string]$PassphraseFile
)

$ErrorActionPreference = 'Stop'

function ConvertFrom-SecureStringToPlainText {
    param([System.Security.SecureString]$SecureString)

    $bstr = [Runtime.InteropServices.Marshal]::SecureStringToBSTR($SecureString)
    try {
        [Runtime.InteropServices.Marshal]::PtrToStringBSTR($bstr)
    }
    finally {
        [Runtime.InteropServices.Marshal]::ZeroFreeBSTR($bstr)
    }
}

function Get-Passphrase {
    param([string]$Path)

    if ($Path) {
        return (Get-Content -LiteralPath $Path -Raw).Trim()
    }

    $secure = Read-Host 'Sensitive sync passphrase' -AsSecureString
    $plain = ConvertFrom-SecureStringToPlainText -SecureString $secure
    if ([string]::IsNullOrWhiteSpace($plain)) {
        throw 'Passphrase cannot be empty.'
    }
    return $plain
}

function Test-ExcludedPath {
    param([string]$RelativePath)

    $segments = $RelativePath -split '[\\/]'
    foreach ($segment in $segments) {
        if ($segment -in @('node_modules', '.venv', 'venv', 'dist', 'coverage', '.git')) {
            return $true
        }
    }

    return ($RelativePath -match '\.tsbuildinfo$' -or $RelativePath -match '\.log$')
}

function Copy-FilePreservingPath {
    param(
        [string]$SourcePath,
        [string]$BasePath,
        [string]$DestinationRoot
    )

    $relative = [System.IO.Path]::GetRelativePath($BasePath, $SourcePath)
    if (Test-ExcludedPath -RelativePath $relative) {
        return $null
    }

    $target = Join-Path $DestinationRoot $relative
    New-Item -ItemType Directory -Force -Path (Split-Path -Parent $target) | Out-Null
    Copy-Item -LiteralPath $SourcePath -Destination $target -Force
    return $relative
}

function Protect-FileWithAesGcm {
    param(
        [string]$InputPath,
        [string]$OutputPath,
        [string]$Passphrase
    )

    $salt = [byte[]]::new(16)
    [Security.Cryptography.RandomNumberGenerator]::Fill($salt)

    $kdf = [Security.Cryptography.Rfc2898DeriveBytes]::new(
        $Passphrase,
        $salt,
        300000,
        [Security.Cryptography.HashAlgorithmName]::SHA256
    )
    $key = $kdf.GetBytes(32)

    $nonce = [byte[]]::new(12)
    [Security.Cryptography.RandomNumberGenerator]::Fill($nonce)

    $plain = [IO.File]::ReadAllBytes($InputPath)
    $cipher = [byte[]]::new($plain.Length)
    $tag = [byte[]]::new(16)

    $aes = [Security.Cryptography.AesGcm]::new($key, 16)
    try {
        $aes.Encrypt($nonce, $plain, $cipher, $tag)
    }
    finally {
        $aes.Dispose()
        [Array]::Clear($key, 0, $key.Length)
    }

    $header = [Text.Encoding]::UTF8.GetBytes('MSAFSYNC1')
    $output = [byte[]]::new($header.Length + $salt.Length + $nonce.Length + $tag.Length + $cipher.Length)
    [Array]::Copy($header, 0, $output, 0, $header.Length)
    [Array]::Copy($salt, 0, $output, $header.Length, $salt.Length)
    [Array]::Copy($nonce, 0, $output, $header.Length + $salt.Length, $nonce.Length)
    [Array]::Copy($tag, 0, $output, $header.Length + $salt.Length + $nonce.Length, $tag.Length)
    [Array]::Copy($cipher, 0, $output, $header.Length + $salt.Length + $nonce.Length + $tag.Length, $cipher.Length)
    [IO.File]::WriteAllBytes($OutputPath, $output)
}

$repoRootPath = (Resolve-Path $RepoRoot).Path
New-Item -ItemType Directory -Force -Path $OutputDirectory | Out-Null

$timestamp = Get-Date -Format 'yyyyMMddTHHmmssZ'
$workRoot = Join-Path ([IO.Path]::GetTempPath()) "morgan-sensitive-sync-$timestamp"
$payloadRoot = Join-Path $workRoot 'payload'
$repoPayloadRoot = Join-Path $payloadRoot 'repo'
$vscodePayloadRoot = Join-Path $payloadRoot 'vscode-workspaceStorage'
New-Item -ItemType Directory -Force -Path $repoPayloadRoot, $vscodePayloadRoot | Out-Null

$included = [System.Collections.Generic.List[string]]::new()

try {
    Get-ChildItem -LiteralPath $repoRootPath -Force -Recurse -File -ErrorAction SilentlyContinue |
        Where-Object {
            $relative = [System.IO.Path]::GetRelativePath($repoRootPath, $_.FullName)
            $include = $false
            if (-not (Test-ExcludedPath -RelativePath $relative) -and -not $relative.StartsWith('.sensitive-sync')) {
                $include = ($relative -match '(^|[\\/])\.env($|\.)' -or $relative.StartsWith('.generated'))
            }
            $include
        } |
        ForEach-Object {
            $copied = Copy-FilePreservingPath -SourcePath $_.FullName -BasePath $repoRootPath -DestinationRoot $repoPayloadRoot
            if ($copied) { $included.Add("repo/$($copied -replace '\\','/')") }
        }

    $workspaceStorageRoot = Join-Path $env:APPDATA 'Code\User\workspaceStorage'
    if (Test-Path $workspaceStorageRoot) {
        Get-ChildItem -LiteralPath $workspaceStorageRoot -Force -Directory -ErrorAction SilentlyContinue |
            ForEach-Object {
                $chatRoot = Join-Path $_.FullName 'GitHub.copilot-chat'
                if (Test-Path $chatRoot) {
                    $workspaceId = $_.Name
                    Get-ChildItem -LiteralPath $chatRoot -Force -Recurse -File -ErrorAction SilentlyContinue |
                        ForEach-Object {
                            $relative = [System.IO.Path]::GetRelativePath($chatRoot, $_.FullName)
                            $targetRoot = Join-Path (Join-Path $vscodePayloadRoot $workspaceId) 'GitHub.copilot-chat'
                            $target = Join-Path $targetRoot $relative
                            New-Item -ItemType Directory -Force -Path (Split-Path -Parent $target) | Out-Null
                            Copy-Item -LiteralPath $_.FullName -Destination $target -Force
                            $included.Add("vscode-workspaceStorage/$workspaceId/GitHub.copilot-chat/$($relative -replace '\\','/')")
                        }
                }
            }
    }

    $manifest = [ordered]@{
        createdUtc = (Get-Date).ToUniversalTime().ToString('o')
        repoRoot = $repoRootPath
        machine = $env:COMPUTERNAME
        user = $env:USERNAME
        encrypted = $true
        algorithm = 'AES-256-GCM; PBKDF2-SHA256; 300000 iterations'
        includedFileCount = $included.Count
        includedFiles = $included
    }

    $manifestPath = Join-Path $payloadRoot 'manifest.json'
    $manifest | ConvertTo-Json -Depth 10 | Set-Content -LiteralPath $manifestPath -Encoding UTF8

    $zipPath = Join-Path $workRoot "morgan-agent-blueprint-sensitive-$timestamp.zip"
    Compress-Archive -Path (Join-Path $payloadRoot '*') -DestinationPath $zipPath -Force

    $bundleName = "morgan-agent-blueprint-sensitive-$timestamp.zip.enc"
    $bundlePath = Join-Path $OutputDirectory $bundleName
    $passphrase = Get-Passphrase -Path $PassphraseFile
    Protect-FileWithAesGcm -InputPath $zipPath -OutputPath $bundlePath -Passphrase $passphrase

    $publicManifest = [ordered]@{
        bundle = $bundleName
        createdUtc = $manifest.createdUtc
        encrypted = $true
        algorithm = $manifest.algorithm
        includedFileCount = $included.Count
        notes = 'Filenames only. Payload is encrypted in the .enc bundle.'
        restoreCommand = "pwsh ./scripts/restore-sensitive-sync-bundle.ps1 -BundlePath ./.sensitive-sync/$bundleName"
    }
    $publicManifestPath = Join-Path $OutputDirectory "morgan-agent-blueprint-sensitive-$timestamp.manifest.json"
    $publicManifest | ConvertTo-Json -Depth 5 | Set-Content -LiteralPath $publicManifestPath -Encoding UTF8

    Write-Output "BUNDLE=$bundlePath"
    Write-Output "PUBLIC_MANIFEST=$publicManifestPath"
    Write-Output "INCLUDED_FILES=$($included.Count)"
}
finally {
    if (Test-Path $workRoot) {
        Remove-Item -LiteralPath $workRoot -Recurse -Force
    }
}