param(
    [string]$Target = $env:USERPROFILE,
    [switch]$DryRun
)
$ErrorActionPreference = 'Stop'
$stamp = Get-Date -Format 'yyyyMMdd-HHmmss'

$map = [ordered]@{
    'claude\CLAUDE.md' = '.claude\CLAUDE.md'
    'codex\AGENTS.md'  = '.codex\AGENTS.md'
    'git\ignore'       = '.config\git\ignore'
}

foreach ($item in $map.GetEnumerator()) {
    $src = Join-Path $PSScriptRoot $item.Key
    $dst = Join-Path $Target $item.Value
    $exists = Test-Path -LiteralPath $dst
    if ($exists -and (Get-FileHash -LiteralPath $src).Hash -eq (Get-FileHash -LiteralPath $dst).Hash) {
        "same    $($item.Value)"
        continue
    }
    $action = if ($exists) { 'update' } else { 'create' }
    "$action  $($item.Value)"
    if ($DryRun) { continue }
    New-Item -ItemType Directory -Force -Path (Split-Path $dst) | Out-Null
    if ($exists) { Copy-Item -LiteralPath $dst -Destination "$dst.bak-$stamp" }
    Copy-Item -LiteralPath $src -Destination $dst -Force
}

# guard.mjs: create only, to keep the local ALLOW list
$guard = Join-Path $Target '.claude\hooks\guard.mjs'
if (Test-Path -LiteralPath $guard) {
    'keep    .claude\hooks\guard.mjs (merge manually)'
} else {
    'create  .claude\hooks\guard.mjs'
    if (-not $DryRun) {
        New-Item -ItemType Directory -Force -Path (Split-Path $guard) | Out-Null
        Copy-Item -LiteralPath (Join-Path $PSScriptRoot 'claude\hooks\guard.mjs') -Destination $guard
    }
}

# settings.json: create only, to keep hooks added by other tools
$settings = Join-Path $Target '.claude\settings.json'
if (Test-Path -LiteralPath $settings) {
    'keep    .claude\settings.json (merge manually)'
} else {
    'create  .claude\settings.json'
    if (-not $DryRun) {
        $text = [IO.File]::ReadAllText((Join-Path $PSScriptRoot 'claude\settings.json'))
        $text = $text.Replace('{{HOME}}', $Target.TrimEnd('\').Replace('\', '/'))
        New-Item -ItemType Directory -Force -Path (Split-Path $settings) | Out-Null
        [IO.File]::WriteAllText($settings, $text)
    }
}
