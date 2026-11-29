@echo off
rem Start Sotoor Alnajah whiteboard
cd /d "%~dp0"
rem stop any old copy of the local server (from an older folder)
powershell -NoProfile -ExecutionPolicy Bypass -Command "Get-CimInstance Win32_Process | Where-Object { $_.Name -eq 'powershell.exe' -and $_.ProcessId -ne $PID -and $_.CommandLine -like '*server.ps1*' } | ForEach-Object { Stop-Process -Id $_.ProcessId -Force }"
start "" /min powershell -NoProfile -ExecutionPolicy Bypass -WindowStyle Hidden -File "%~dp0server.ps1"
timeout /t 2 /nobreak >nul
start "" msedge "http://localhost:47123/index.html"
if errorlevel 1 start "" "http://localhost:47123/index.html"
exit
