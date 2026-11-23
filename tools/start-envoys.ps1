# Starts the diplomacy model (the "envoys") for Pixel Powers if it is installed in local/raon and not already running:
# Raon-1 nano (KRAFTON, Apache 2.0) on KRAFTON's llama.cpp build, OpenAI API on 127.0.0.1:8090.
# tools/serve.py relays the game's /llm/ requests there. Without it the game still works: replies come "by pouch".
$root = Split-Path -Parent $PSScriptRoot
$server = Join-Path $root "local\raon\bin\llama-server.exe"
$model = Get-ChildItem (Join-Path $root "local\raon") -Filter "raon-1-nano*.gguf" -ErrorAction SilentlyContinue | Select-Object -First 1
if (!(Test-Path $server) -or !$model) { Write-Host "Envoys: no diplomacy model in local\raon - replies will come by pouch."; exit 0 }
try { if ((Invoke-WebRequest "http://127.0.0.1:8090/health" -UseBasicParsing -TimeoutSec 2).StatusCode -eq 200) { Write-Host "Envoys: already running."; exit 0 } } catch {}
Start-Process -FilePath $server -WindowStyle Hidden -ArgumentList @("-m", $model.FullName, "--host", "127.0.0.1", "--port", "8090",
  "-c", "16384", "-np", "2", "-ngl", "99", "-fa", "on", "--jinja", "--reasoning", "off", "--cache-reuse", "256")
Write-Host "Envoys: starting Raon-1 nano on port 8090."
