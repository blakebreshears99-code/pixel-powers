@echo off
rem Pixel Powers from anywhere (your Chromebook at school...): a link through Tailscale Funnel, with accounts.
rem Friends sign up with the invite code (local\friends-password.txt) and you approve each one on the admin page,
rem which only opens on this PC. Make your own account there too, then log in like everyone else.
rem Leave this window open while you play; close it to stop. Stop-Anywhere.bat also takes the public link down.
cd /d "%~dp0"
where py >nul 2>nul && (set PY=py -3) || (set PY=python)
powershell -NoProfile -ExecutionPolicy Bypass -File tools\start-envoys.ps1
tailscale funnel --bg --https=10000 http://127.0.0.1:8766
for /f "delims=" %%h in ('powershell -NoProfile -Command "(tailscale status --json | ConvertFrom-Json).Self.DNSName.TrimEnd('.')"') do set TSNAME=%%h
set PP_PUBLIC_URL=https://%TSNAME%:10000/
set PP_ADMIN_PORT=8768
echo.
echo   For you and your friends (Chromebook, anywhere):  https://%TSNAME%:10000/
echo   Friends sign up at:                               https://%TSNAME%:10000/signup  (invite code on the admin page)
echo   Admin page, this PC only (approve sign-ups):      http://127.0.0.1:8768/
echo   Temporary Cloudflare link (works at school; the Tailscale address forwards to it):
powershell -NoProfile -ExecutionPolicy Bypass -File tools\quick-tunnel.ps1
echo.
%PY% tools/serve.py 8766 public open
