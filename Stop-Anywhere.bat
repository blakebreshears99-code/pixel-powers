@echo off
rem Takes the password-protected public link (Play-Anywhere.bat) down. Your other Funnel links are left alone.
tailscale funnel --https=10000 off
powershell -NoProfile -ExecutionPolicy Bypass -File "%~dp0tools\quick-tunnel.ps1" -Stop
echo Public game link is off.
pause
