param([switch]$Original, [switch]$BridgeVideo)
$ErrorActionPreference = 'Stop'
$root = (Resolve-Path (Join-Path $PSScriptRoot '..\..')).Path
$source = if ($Original) { Join-Path $PSScriptRoot '..\Catalyst-Capstone-Live-Visual.pptx' } else { Join-Path $PSScriptRoot 'Catalyst-Capstone-CXO-Fallback.pptx' }
$kind = if ($Original) { 'original' } else { 'fallback' }
$qa = Join-Path $root ".local\cxo-deck-qa\$kind"
$null = New-Item -ItemType Directory -Force -Path $qa
$copy = Join-Path $qa ("render-copy-{0}.pptx" -f ([guid]::NewGuid()))
$hash = (Get-FileHash -LiteralPath $source).Hash
if ($Original) {
    if ($BridgeVideo) { throw 'Motion crop is for the derived fallback only.' }
    $expected = '68f2e47cf2c6a6aff65b75a25af34b20672b9ae642e3c2b78b09219154d231ab'
} else {
    $signature = [regex]::Match((Get-Content -Raw -LiteralPath ([IO.Path]::ChangeExtension($source,'.md'))), 'PPTX sha256=([0-9a-f]{64});')
    if (!$signature.Success) { throw 'Missing generated companion. Do not render an unaudited deck.' }
    $expected = $signature.Groups[1].Value
}
if ($hash -ne $expected) { throw 'Refusing to export an unaudited, possibly author-modified or classified deck.' }
Copy-Item -LiteralPath $source -Destination $copy
$hadProcess = [bool](Get-Process -Name POWERPNT -ErrorAction SilentlyContinue)
$app = $null
$pres = $null
try {
    $app = New-Object -ComObject PowerPoint.Application
    # ReadOnly; not Untitled; no window. Do not change global Office settings or save.
    $pres = $app.Presentations.Open($copy, -1, 0, 0)
    if (!$pres.ReadOnly -or $pres.FullName -ne $copy) { throw 'Copy-only rendering preflight failed.' }
    $n = $pres.Slides.Count
    for ($i = 1; $i -le $n; $i++) {
        $pres.Slides.Item($i).Export((Join-Path $qa ('slide-{0:00}.png' -f $i)), 'PNG', 1600, 900)
    }
    Write-Output "PowerPoint opened the copy read-only and exported $n slides into $qa."
    if ($BridgeVideo) {
        Write-Output ("PowerPoint transition EntryEffect on slide 15: {0}" -f $pres.Slides.Item(15).SlideShowTransition.EntryEffect)
        # Crop the read-only temporary presentation IN MEMORY; the source and staged file are never saved.
        for ($i = $n; $i -ge 1; $i--) {
            if ($i -notin @(14,15)) { $pres.Slides.Item($i).Delete() }
        }
        $film = Join-Path $qa ("bridge-render-{0}.mp4" -f ([guid]::NewGuid()))
        $pres.CreateVideo($film, $false, 2, 720, 24, 90)
        $clock = [Diagnostics.Stopwatch]::StartNew()
        do {
            Start-Sleep -Milliseconds 500
            $status = [int]$pres.CreateVideoStatus
        } while ($status -in 0,1,2 -and $clock.Elapsed.TotalSeconds -lt 120)
        if ($status -ne 3 -or !(Test-Path -LiteralPath $film)) { throw "Bridge export failed or timed out: $status" }
        Move-Item -LiteralPath $film -Destination (Join-Path $qa 'bridge-native.mp4') -Force
        Write-Output 'Native two-slide bridge video exported.'
    }
} finally {
    if ($pres) { $pres.Saved = -1; $pres.Close(); [void][Runtime.InteropServices.Marshal]::FinalReleaseComObject($pres) }
    if ($film -and (Test-Path -LiteralPath $film)) { Remove-Item -LiteralPath $film -Force }
    if ($app) {
        if (!$hadProcess -and $app.Presentations.Count -eq 0) { $app.Quit() }
        [void][Runtime.InteropServices.Marshal]::FinalReleaseComObject($app)
    }
    Remove-Item -LiteralPath $copy -Force
    if ($hash -ne (Get-FileHash -LiteralPath $source).Hash) { throw 'Input changed during render.' }
}
