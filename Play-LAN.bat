@echo off
rem Pixel Powers for your other devices: like Play.bat, but your Chromebook (or phone) on the same Wi-Fi can open it too.
rem The address to type on the other device is printed below. Windows may ask to allow Python through the firewall:
rem allow it on PRIVATE networks only. Close this window to stop the game's server.
cd /d "%~dp0"
where py >nul 2>nul && (set PY=py -3) || (set PY=python)
if not exist local\hoi4\worldmap.js echo Note: no HOI4 map imported yet - playing on the simple map. Run Setup.bat for the real one.
powershell -NoProfile -ExecutionPolicy Bypass -File tools\start-envoys.ps1
start "" http://localhost:8765/
%PY% tools/serve.py 8765 lan
