@echo off
rem Gets a fresh temporary Cloudflare link to the game (Play-Anywhere must be running). Login is still needed.
rem The Tailscale address forwards to it automatically.
powershell -NoProfile -ExecutionPolicy Bypass -File "%~dp0tools\quick-tunnel.ps1"
pause
