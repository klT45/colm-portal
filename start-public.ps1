# 启动研究团队门户的本地服务，并创建临时公网地址。
# 默认使用 Cloudflare Quick Tunnel：速度优先，域名较长且每次启动会变化。
# 可选: -Tunnel short 使用较短的 lhr.life 地址（但带宽很慢）；
#       -Tunnel ngrok 使用项目原来的 ngrok 地址；-Tunnel none 只启动本地服务。
param(
    [ValidateSet('cloudflare', 'short', 'ngrok', 'none')]
    [string]$Tunnel = 'cloudflare'
)

$ErrorActionPreference = 'Stop'
$root = $PSScriptRoot
Set-Location $root

# Use a project-local temp dir so antivirus/indexer locks on system Temp don't break esbuild.
$env:TMP = Join-Path $root '.tmp'
$env:TEMP = $env:TMP
New-Item -ItemType Directory -Force -Path $env:TMP | Out-Null

$FrontendPort = 3005
$BackendPort = 8005
$VisualizationPort = 5000
$NgrokUrl = 'https://senate-tranquil-wriggle.ngrok-free.dev'
$CloudflaredExe = Join-Path $env:LOCALAPPDATA 'cloudflared\cloudflared.exe'
$QuickLog = Join-Path $root 'cloudflared-quick.err.log'
$QuickUrl = $null
$ShortLog = Join-Path $root 'localhostrun.out.log'
$ShortErrLog = Join-Path $root 'localhostrun.err.log'
$ShortUrl = $null

function Get-ListeningPid([int]$Port) {
    $connection = Get-NetTCPConnection -LocalPort $Port -State Listen -ErrorAction SilentlyContinue |
        Select-Object -First 1
    if ($connection) { return $connection.OwningProcess }
    return $null
}

function Stop-PortOwner([int]$Port) {
    $listenPid = Get-ListeningPid $Port
    if (-not $listenPid) { return }

    $process = Get-Process -Id $listenPid -ErrorAction SilentlyContinue
    if ($process -and $process.ProcessName -in @('node', 'java', 'python')) {
        Write-Host "stop port $Port pid $listenPid ($($process.ProcessName))"
        Stop-Process -Id $listenPid -Force
        Start-Sleep -Milliseconds 800
        return
    }

    throw "Port $Port is occupied by an unexpected process (PID $listenPid). Stop it manually and retry."
}

function Wait-Http([string]$Url, [int]$TimeoutSeconds = 60) {
    $deadline = (Get-Date).AddSeconds($TimeoutSeconds)
    while ((Get-Date) -lt $deadline) {
        try {
            $response = Invoke-WebRequest -Uri $Url -UseBasicParsing -TimeoutSec 5 -MaximumRedirection 5
            if ($response.StatusCode -ge 200 -and $response.StatusCode -lt 500) { return }
        } catch {
            # The service may still be starting.
        }
        Start-Sleep -Seconds 1
    }
    throw "Timed out waiting for $Url"
}

function Start-ShortTunnel {
    # 只重启指向本项目的 localhost.run 连接，不动其他 SSH 隧道。
    $shortProcesses = Get-CimInstance Win32_Process -Filter "Name='ssh.exe'" -ErrorAction SilentlyContinue |
        Where-Object { $_.CommandLine -match 'localhost\.run' -and $_.CommandLine -match '3005' }
    foreach ($process in $shortProcesses) {
        Stop-Process -Id $process.ProcessId -Force -ErrorAction SilentlyContinue
        Start-Sleep -Milliseconds 500
    }

    Remove-Item $ShortLog, $ShortErrLog -Force -ErrorAction SilentlyContinue
    Write-Host 'start localhost.run tunnel (short public url)'
    Start-Process -WindowStyle Hidden `
        -FilePath 'ssh.exe' `
        -ArgumentList @(
            '-o', 'StrictHostKeyChecking=no',
            '-o', 'ServerAliveInterval=30',
            '-o', 'ExitOnForwardFailure=yes',
            '-R', '80:localhost:3005',
            'nokey@localhost.run'
        ) `
        -WorkingDirectory $root `
        -RedirectStandardOutput $ShortLog `
        -RedirectStandardError $ShortErrLog

    $deadline = (Get-Date).AddSeconds(45)
    while ((Get-Date) -lt $deadline) {
        if (Test-Path $ShortLog) {
            $logText = [string](Get-Content $ShortLog -Raw -ErrorAction SilentlyContinue)
            $match = [regex]::Match($logText, 'https://[a-z0-9]+\.lhr\.life')
            if ($match.Success) { return $match.Value }
        }
        Start-Sleep -Seconds 1
    }
    throw "Timed out waiting for the localhost.run URL. See $ShortLog"
}

function Start-QuickTunnel {
    if (-not (Test-Path $CloudflaredExe)) {
        $dir = Split-Path -Parent $CloudflaredExe
        New-Item -ItemType Directory -Force -Path $dir | Out-Null
        Write-Host 'downloading cloudflared...'
        Invoke-WebRequest `
            -Uri 'https://github.com/cloudflare/cloudflared/releases/latest/download/cloudflared-windows-amd64.exe' `
            -OutFile $CloudflaredExe `
            -UseBasicParsing `
            -TimeoutSec 180
    }

    # 只重启指向本项目的 quick tunnel，不动其他项目的 cloudflared 配置。
    $quickProcesses = Get-CimInstance Win32_Process -Filter "Name='cloudflared.exe'" -ErrorAction SilentlyContinue |
        Where-Object { $_.CommandLine -match '--url' -and $_.CommandLine -match '127\.0\.0\.1:3005' }
    foreach ($process in $quickProcesses) {
        Stop-Process -Id $process.ProcessId -Force -ErrorAction SilentlyContinue
        Start-Sleep -Milliseconds 500
    }

    Remove-Item $QuickLog -Force -ErrorAction SilentlyContinue
    Write-Host 'start cloudflare quick tunnel (random public url)'
    Start-Process -WindowStyle Hidden `
        -FilePath $CloudflaredExe `
        -ArgumentList @('tunnel', '--url', 'http://127.0.0.1:3005', '--no-autoupdate', '--metrics', '127.0.0.1:20242') `
        -WorkingDirectory $root `
        -RedirectStandardOutput "$root\cloudflared-quick.out.log" `
        -RedirectStandardError $QuickLog

    $deadline = (Get-Date).AddSeconds(45)
    while ((Get-Date) -lt $deadline) {
        if (Test-Path $QuickLog) {
            $logText = [string](Get-Content $QuickLog -Raw -ErrorAction SilentlyContinue)
            $match = [regex]::Match($logText, 'https://[a-z0-9-]+\.trycloudflare\.com')
            if ($match.Success) { return $match.Value }
        }
        Start-Sleep -Seconds 1
    }
    throw "Timed out waiting for the Cloudflare quick tunnel URL. See $QuickLog"
}

# MySQL 是后端依赖；已安装为 Windows 服务时尝试自动启动。
$mysql = Get-Service -Name 'MySQL57' -ErrorAction SilentlyContinue
if ($mysql -and $mysql.Status -ne 'Running') {
    Write-Host 'start MySQL57'
    Start-Service -Name 'MySQL57'
}

foreach ($port in @($FrontendPort, $BackendPort, $VisualizationPort)) {
    Stop-PortOwner $port
}

Write-Host 'build frontend production bundle'
Push-Location "$root\research-team-portal"
try {
    & npm.cmd run build
    if ($LASTEXITCODE -ne 0) { throw 'Frontend build failed.' }
} finally {
    Pop-Location
}

Write-Host "start frontend preview $FrontendPort"
$NodeExe = (Get-Command node.exe).Source
Start-Process -WindowStyle Hidden `
    -FilePath $NodeExe `
    -ArgumentList 'node_modules/vite/bin/vite.js', 'preview' `
    -WorkingDirectory "$root\research-team-portal" `
    -RedirectStandardOutput "$root\research-team-portal\vite-3005.log" `
    -RedirectStandardError "$root\research-team-portal\vite-3005.err.log"

Write-Host "start backend $BackendPort"
Start-Process -WindowStyle Hidden `
    -FilePath 'java' `
    -ArgumentList '-jar', 'target\research-team-portal-backend-0.0.1-SNAPSHOT.jar' `
    -WorkingDirectory "$root\research-team-portal-backend" `
    -RedirectStandardOutput "$root\research-team-portal-backend\backend-8005.log" `
    -RedirectStandardError "$root\research-team-portal-backend\backend-8005.err.log"

Write-Host "start visualization $VisualizationPort"
Start-Process -WindowStyle Hidden `
    -FilePath 'python' `
    -ArgumentList 'app.py' `
    -WorkingDirectory "$root\ditu\backend" `
    -RedirectStandardOutput "$root\ditu\backend\python-5000.log" `
    -RedirectStandardError "$root\ditu\backend\python-5000.err.log"

Write-Host 'waiting for local services...'
Wait-Http "http://127.0.0.1:$FrontendPort/" 60
Wait-Http "http://127.0.0.1:$BackendPort/api/datasets" 90
Wait-Http "http://127.0.0.1:$VisualizationPort/api/datasets" 60

switch ($Tunnel) {
    'short' {
        $ShortUrl = Start-ShortTunnel
        Write-Host 'waiting for public domain...'
        Wait-Http $ShortUrl 120
        Write-Host "public url: $ShortUrl"
    }
    'cloudflare' {
        $QuickUrl = Start-QuickTunnel
        Write-Host 'waiting for public domain...'
        Wait-Http $QuickUrl 120
        Write-Host "public url: $QuickUrl"
    }
    'ngrok' {
        Write-Host 'start ngrok fixed domain'
        Start-Process -WindowStyle Hidden `
            -FilePath 'ngrok' `
            -ArgumentList 'start', 'colm-portal' `
            -WorkingDirectory $root `
            -RedirectStandardOutput "$root\ngrok-3005.log" `
            -RedirectStandardError "$root\ngrok-3005.err.log"
        Wait-Http $NgrokUrl 60
        Write-Host "public url: $NgrokUrl"
    }
    'none' {
        Write-Host 'tunnel disabled'
    }
}

Write-Host ''
Write-Host 'services ready:'
Write-Host "  frontend      http://localhost:$FrontendPort"
Write-Host "  backend       http://127.0.0.1:$BackendPort"
Write-Host "  visualization http://127.0.0.1:$VisualizationPort"
if ($Tunnel -eq 'short') {
    Write-Host "  public        $ShortUrl"
    Write-Host "  public api    $ShortUrl/api"
}
elseif ($Tunnel -eq 'cloudflare') {
    Write-Host "  public        $QuickUrl"
    Write-Host "  public api    $QuickUrl/api"
}
