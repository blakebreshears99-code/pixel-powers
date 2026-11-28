@echo off
rem Pixel Powers - one-time setup: imports the map from YOUR copy of Hearts of Iron IV.
rem The map belongs to Paradox, so it is never shipped: everyone imports it from their own install.
cd /d "%~dp0"
where py >nul 2>nul && (set PY=py -3) || (set PY=python)
%PY% --version >nul 2>nul || (
  echo Python 3 is needed for the one-time map import. Get it from https://www.python.org/downloads/
  echo ^(tick "Add python.exe to PATH" in the installer^), then run Setup.bat again.
  pause & exit /b 1
)
echo Installing the import tool's helpers (numpy, scipy, pillow)...
%PY% -m pip install --user --quiet -r tools\requirements.txt || (echo pip failed - see above. & pause & exit /b 1)
echo Importing the map from your Hearts of Iron IV install. This takes about a minute...
%PY% tools\import_hoi4.py %* || (
  echo.
  echo If Hearts of Iron IV is somewhere unusual, drag its folder onto Setup.bat.
  pause & exit /b 1
)
%PY% tools\flags_hd.py %* || echo Full-quality flags were not made - the game uses the pixel flags instead.
%PY% tools\portraits.py %* || echo Adviser portraits were not made - the game shows plain silhouettes instead.
echo.
echo Done. Double-click Play.bat to play.
pause
