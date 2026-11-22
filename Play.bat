@echo off
rem Pixel Powers - starts a small local web server for the game and opens it in your browser.
rem Close this window to stop the game's server.
cd /d "%~dp0"
where py >nul 2>nul && (set PY=py -3) || (set PY=python)
if not exist local\hoi4\worldmap.js echo Note: no HOI4 map imported yet - playing on the simple map. Run Setup.bat for the real one.
start "" http://localhost:8765/
%PY% -m http.server 8765 --bind 127.0.0.1
