@echo off
rem Pixel Powers from anywhere (your Chromebook at school...): a password-protected link through Tailscale Funnel.
rem Leave this window open while you play; close it to stop. Stop-Anywhere.bat also takes the public link down.
rem The password is in local\play-password.txt (made the first time). Any username works.
cd /d "%~dp0"
where py >nul 2>nul && (set PY=py -3) || (set PY=python)
powershell -NoProfile -ExecutionPolicy Bypass -File tools\start-envoys.ps1
tailscale funnel --bg --https=10000 http://127.0.0.1:8766
for /f "delims=" %%h in ('powershell -NoProfile -Command "(tailscale status --json | ConvertFrom-Json).Self.DNSName.TrimEnd('.')"') do set TSNAME=%%h
echo.
echo   Open on your Chromebook:  https://%TSNAME%:10000/
echo   Password: in local\play-password.txt  (username: anything)
echo.
%PY% tools/serve.py 8766 public
