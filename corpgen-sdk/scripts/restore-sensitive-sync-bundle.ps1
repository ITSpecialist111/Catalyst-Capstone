param(
    [Parameter(Mandatory = $true)]
    [string]$BundlePath,
    [string]$RepoRoot = (Resolve-Path (Join-Path $PSScriptRoot '..')).Path,
    [string]$PassphraseFile,
    [switch]$WhatIfRestore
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

function Unprotect-FileWithAesGcm {
    param(
        [string]$InputPath,
        [string]$OutputPath,
        [string]$Passphrase
    )

    $inputBytes = [IO.File]::ReadAllBytes((Resolve-Path $InputPath).Path)
    $header = [Text.Encoding]::UTF8.GetBytes('MSAFSYNC1')

    if ($inputBytes.Length -lt ($header.Length + 44)) {
        throw 'Encrypted bundle is too small or invalid.'
    }

    for ($i = 0; $i -lt $header.Length; $i++) {
        if ($inputBytes[$i] -ne $header[$i]) {
            throw 'Encrypted bundle header is invalid.'
        }
    }

    $offset = $header.Length
    $salt = $inputBytes[$offset..($offset + 15)]
    $offset += 16
    $nonce = $inputBytes[$offset..($offset + 11)]
    $offset += 12
    $tag = $inputBytes[$offset..($offset + 15)]
    $offset += 16
    $cipher = $inputBytes[$offset..($inputBytes.Length - 1)]

    $kdf = [Security.Cryptography.Rfc2898DeriveBytes]::new(
        $Passphrase,
        [byte[]]$salt,
        300000,
        [Security.Cryptography.HashAlgorithmName]::SHA256
    )
    $key = $kdf.GetBytes(32)
    $plain = [byte[]]::new($cipher.Length)

    $aes = [Security.Cryptography.AesGcm]::new($key, 16)
    try {
        $aes.Decrypt([byte[]]$nonce, [byte[]]$cipher, [byte[]]$tag, $plain)
    }
    finally {
        $aes.Dispose()
        [Array]::Clear($key, 0, $key.Length)
    }

    [IO.File]::WriteAllBytes($OutputPath, $plain)
}

$repoRootPath = (Resolve-Path $RepoRoot).Path
$workRoot = Join-Path ([IO.Path]::GetTempPath()) "morgan-sensitive-restore-$(Get-Date -Format 'yyyyMMddTHHmmssZ')"
New-Item -ItemType Directory -Force -Path $workRoot | Out-Null

try {
    $zipPath = Join-Path $workRoot 'payload.zip'
    $passphrase = Get-Passphrase -Path $PassphraseFile
    Unprotect-FileWithAesGcm -InputPath $BundlePath -OutputPath $zipPath -Passphrase $passphrase

    $extractRoot = Join-Path $workRoot 'payload'
    Expand-Archive -LiteralPath $zipPath -DestinationPath $extractRoot -Force

    $manifestPath = Join-Path $extractRoot 'manifest.json'
    if (Test-Path $manifestPath) {
        $manifest = Get-Content -LiteralPath $manifestPath -Raw | ConvertFrom-Json
        Write-Output "INCLUDED_FILES=$($manifest.includedFileCount)"
    }

    $repoPayloadRoot = Join-Path $extractRoot 'repo'
    if (Test-Path $repoPayloadRoot) {
        Get-ChildItem -LiteralPath $repoPayloadRoot -Force -Recurse -File |
            ForEach-Object {
                $relative = [System.IO.Path]::GetRelativePath($repoPayloadRoot, $_.FullName)
                $target = Join-Path $repoRootPath $relative
                Write-Output "RESTORE repo/$($relative -replace '\\','/')"
                if (-not $WhatIfRestore) {
                    New-Item -ItemType Directory -Force -Path (Split-Path -Parent $target) | Out-Null
                    Copy-Item -LiteralPath $_.FullName -Destination $target -Force
                }
            }
    }

    $vscodePayloadRoot = Join-Path $extractRoot 'vscode-workspaceStorage'
    $workspaceStorageRoot = Join-Path $env:APPDATA 'Code\User\workspaceStorage'
    if (Test-Path $vscodePayloadRoot) {
        Get-ChildItem -LiteralPath $vscodePayloadRoot -Force -Recurse -File |
            ForEach-Object {
                $relative = [System.IO.Path]::GetRelativePath($vscodePayloadRoot, $_.FullName)
                $target = Join-Path $workspaceStorageRoot $relative
                Write-Output "RESTORE vscode-workspaceStorage/$($relative -replace '\\','/')"
                if (-not $WhatIfRestore) {
                    New-Item -ItemType Directory -Force -Path (Split-Path -Parent $target) | Out-Null
                    Copy-Item -LiteralPath $_.FullName -Destination $target -Force
                }
            }
    }
}
finally {
    if (Test-Path $workRoot) {
        Remove-Item -LiteralPath $workRoot -Recurse -Force
    }
}