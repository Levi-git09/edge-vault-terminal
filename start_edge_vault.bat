@echo off
echo Starting Edge Vault Terminal...
cd /d %~dp0
cmd /c "npm run dev -- --port 5174"
