param(
    [string]$EquicordPath = "$env:USERPROFILE\Projects\Equicord",
    [switch]$SkipInject
)

$ErrorActionPreference = "Stop"

$RepoZipUrl = "https://github.com/lucasvhol/equicord-voice-slot-mute/archive/refs/heads/main.zip"
$EquicordRepoUrl = "https://github.com/Equicord/Equicord.git"

Write-Host "==> VoiceSlotMute Equicord Patcher" -ForegroundColor Cyan

foreach ($cmd in @("git", "pnpm")) {
    if (-not (Get-Command $cmd -ErrorAction SilentlyContinue)) {
        throw "Required command '$cmd' was not found in PATH. Please install it first."
    }
}

$tempDir = $null
try {
    $localPluginDir = if ($PSScriptRoot) { Join-Path $PSScriptRoot "voiceSlotMute" } else { $null }

    if ($localPluginDir -and (Test-Path (Join-Path $localPluginDir "index.tsx"))) {
        $sourcePluginDir = $localPluginDir
        Write-Host "==> Using local plugin files from $sourcePluginDir"
    } else {
        $tempDir = Join-Path $env:TEMP ("voiceSlotMute-" + [Guid]::NewGuid().ToString("N"))
        New-Item -ItemType Directory -Path $tempDir | Out-Null
        $zipPath = Join-Path $tempDir "repo.zip"

        Write-Host "==> Downloading VoiceSlotMute from GitHub..."
        Invoke-WebRequest -Uri $RepoZipUrl -OutFile $zipPath -UseBasicParsing
        Expand-Archive -Path $zipPath -DestinationPath $tempDir -Force

        $extractedRoot = Get-ChildItem -Path $tempDir -Directory | Select-Object -First 1
        $sourcePluginDir = Join-Path $extractedRoot.FullName "voiceSlotMute"
        if (-not (Test-Path (Join-Path $sourcePluginDir "index.tsx"))) {
            throw "Could not find voiceSlotMute/index.tsx in downloaded archive."
        }
    }

    if (-not (Test-Path (Join-Path $EquicordPath "package.json"))) {
        Write-Host "==> Cloning Equicord into $EquicordPath..."
        $parentDir = Split-Path -Parent $EquicordPath
        if ($parentDir -and -not (Test-Path $parentDir)) {
            New-Item -ItemType Directory -Path $parentDir -Force | Out-Null
        }
        git clone $EquicordRepoUrl $EquicordPath
    } else {
        Write-Host "==> Using existing Equicord checkout at $EquicordPath"
    }

    $targetPluginDir = Join-Path $EquicordPath "src\userplugins\voiceSlotMute"
    if (Test-Path $targetPluginDir) {
        Remove-Item -Path $targetPluginDir -Recurse -Force
    }
    New-Item -ItemType Directory -Path $targetPluginDir -Force | Out-Null
    Copy-Item -Path (Join-Path $sourcePluginDir "*") -Destination $targetPluginDir -Recurse -Force
    Write-Host "==> Installed plugin to $targetPluginDir" -ForegroundColor Green

    Push-Location $EquicordPath
    try {
        Write-Host "==> Installing dependencies (pnpm install)..."
        pnpm install

        Write-Host "==> Building Equicord (pnpm build)..."
        pnpm build

        if (-not $SkipInject) {
            Write-Host "==> Injecting Equicord into Discord (pnpm inject)..."
            pnpm inject
        } else {
            Write-Host "==> Skipped injection (-SkipInject)"
        }
    } finally {
        Pop-Location
    }

    Write-Host "==> Done! Restart Discord and enable 'VoiceSlotMute' in Equicord Plugins." -ForegroundColor Green
} finally {
    if ($tempDir -and (Test-Path $tempDir)) {
        Remove-Item -Path $tempDir -Recurse -Force -ErrorAction SilentlyContinue
    }
}
