# 姓名：潘一天 | 学号：24001010906 | 时间：2026-12-14 | 大模型：deepseek-flash
# 临时公网隧道：把本机 906 后端通过 serveo 映射为 https 地址，并自动更新 GitHub Pages 的 apiBase
# 用法：双击 start-tunnel.bat，或在本目录执行 powershell -ExecutionPolicy Bypass -File start-tunnel.ps1
$ErrorActionPreference = 'Stop'
$root = Split-Path -Parent $MyInvocation.MyCommand.Path
Set-Location $root

$sshExe = Join-Path $env:WINDIR 'System32\OpenSSH\ssh.exe'
if (-not (Test-Path $sshExe)) { Write-Host '[错误] 未找到 OpenSSH 客户端'; exit 1 }

# 检查 MySQL 服务，未启动则尝试启动
$mysql = Get-Service MySQL84 -ErrorAction SilentlyContinue
if ($mysql -and $mysql.Status -ne 'Running') {
    Write-Host '[提示] MySQL84 未运行，正在启动...'
    try { Start-Service MySQL84; Start-Sleep -Seconds 3 } catch { Write-Host '[警告] MySQL 启动失败，请手动启动 MySQL84' }
}

# 检查本地后端，未启动则自动启动
$healthy = $false
try {
    $health = Invoke-RestMethod -Uri 'http://127.0.0.1:906/api/health' -TimeoutSec 5
    if ($health.code -eq 0) { $healthy = $true; Write-Host "[检查] 本地后端正常，数据库状态：$($health.data.db)" }
} catch {}

if (-not $healthy) {
    Write-Host '[提示] 本地后端未启动，正在自动启动（端口 906）...'
    Start-Process -FilePath 'cmd.exe' -ArgumentList '/c','node app.js' -WorkingDirectory (Join-Path $root 'backend') -WindowStyle Hidden
    for ($i = 0; $i -lt 20 -and -not $healthy; $i++) {
        Start-Sleep -Seconds 1
        try {
            $health = Invoke-RestMethod -Uri 'http://127.0.0.1:906/api/health' -TimeoutSec 3
            if ($health.code -eq 0) { $healthy = $true }
        } catch {}
    }
    if (-not $healthy) { Write-Host '[错误] 后端启动失败，请手动执行 cd backend; node app.js 查看报错'; exit 1 }
    Write-Host "[检查] 后端已启动，数据库状态：$($health.data.db)"
}

$stdout = Join-Path $root '_tunnel.log'
$stderr = Join-Path $root '_tunnel.err'
foreach ($f in @($stdout, $stderr)) { if (Test-Path $f) { Remove-Item $f -Force -ErrorAction SilentlyContinue } }

$ssh = Start-Process -FilePath $sshExe -ArgumentList '-o','StrictHostKeyChecking=no','-o','UserKnownHostsFile=NUL','-o','ServerAliveInterval=30','-R','80:127.0.0.1:906','serveo.net' -RedirectStandardOutput $stdout -RedirectStandardError $stderr -PassThru -WindowStyle Hidden

$url = $null
for ($i = 0; $i -lt 45 -and -not $url; $i++) {
    Start-Sleep -Seconds 1
    if (Test-Path $stdout) {
        $m = Select-String -Path $stdout -Pattern 'https://[a-z0-9.-]+serveousercontent\.com' -ErrorAction SilentlyContinue | Select-Object -First 1
        if ($m) { $url = $m.Matches.Value }
    }
}

if (-not $url) {
    try { Stop-Process -Id $ssh.Id -Force -ErrorAction SilentlyContinue } catch {}
    Write-Host '[错误] 45 秒内未获取到隧道地址，请检查网络；日志见 _tunnel.err'
    exit 1
}

Write-Host "[隧道] $url"

# 更新前端配置并推送
$cfgPath = Join-Path $root 'frontend\js\pan__config.js'
$cfg = Get-Content $cfgPath -Raw -Encoding utf8
$cfg = [regex]::Replace($cfg, "apiBase:\s*'[^']*'", "apiBase: '$url'")
Set-Content -Path $cfgPath -Value $cfg -Encoding utf8 -NoNewline
git add frontend/js/pan__config.js
git commit -q -m "chore(deploy): 更新临时演示隧道地址" 2>$null
git push 2>&1 | Out-Null
Write-Host '[完成] apiBase 已更新并推送，GitHub Pages 约 1 分钟后生效'
Write-Host "[验证] $url/api/health"
Write-Host '[提示] 保持本窗口开启；关闭窗口即断开隧道。本地 http://localhost:906 不受影响。'

$ssh.WaitForExit()
