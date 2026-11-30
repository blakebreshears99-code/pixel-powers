# Starts (or restarts) the temporary Cloudflare link to the game on 8766 (public mode: login still needed).
# Writes local\quick-tunnel.json {url, pid}; the Tailscale address then forwards visitors to this link.
# Only stops cloudflared copies started by this script - never the Cloudflared service or T3 Code's own one.
# Usage: powershell -ExecutionPolicy Bypass -File tools\quick-tunnel.ps1 [-Stop]
param([switch]$Stop)
$ErrorActionPreference = "Stop"
$root = Split-Path -Parent $PSScriptRoot
$exe = "C:\Program Files (x86)\cloudflared\cloudflared.exe"
$json = Join-Path $root "local\quick-tunnel.json"
$log = Join-Path $root "local\quick-tunnel.log"

Get-CimInstance Win32_Process -Filter "Name='cloudflared.exe'" |
    Where-Object { $_.CommandLine -like "*--url http://127.0.0.1:8766*" } |
    ForEach-Object { Stop-Process -Id $_.ProcessId -Force -ErrorAction SilentlyContinue }
Remove-Item $json -ErrorAction SilentlyContinue
if ($Stop) { Write-Host "Cloudflare link stopped."; return }

Remove-Item $log -ErrorAction SilentlyContinue
$p = Start-Process -FilePath $exe -WindowStyle Hidden -PassThru `
    -ArgumentList "tunnel --no-autoupdate --url http://127.0.0.1:8766 --logfile `"$log`""
$url = $null
for ($i = 0; $i -lt 60 -and -not $url; $i++) {
    Start-Sleep 1
    if (Test-Path $log) {
        $m = Select-String -Path $log -Pattern 'https://[a-z0-9-]+\.trycloudflare\.com' | Select-Object -First 1
        if ($m) { $url = $m.Matches[0].Value }
    }
}
if (-not $url) { Write-Host "No Cloudflare link after 60 s - see $log"; exit 1 }
@{ url = $url; pid = $p.Id; started = (Get-Date).ToString("s") } | ConvertTo-Json | Set-Content -Encoding utf8 $json

$ok = $false
for ($i = 0; $i -lt 20 -and -not $ok; $i++) {
    try { $ok = (Invoke-WebRequest "$url/login" -UseBasicParsing -TimeoutSec 10).StatusCode -eq 200 } catch { Start-Sleep 3 }
}
Write-Host ""
Write-Host "  Cloudflare link:  $url   $(if ($ok) { '(working)' } else { '(not answering yet - give it a minute)' })"
Write-Host "  The Tailscale address forwards here while it runs."
