@echo off
rem Takes the password-protected public link (Play-Anywhere.bat) down. Your other Funnel links are left alone.
tailscale funnel --https=10000 off
echo Public game link is off.
pause
