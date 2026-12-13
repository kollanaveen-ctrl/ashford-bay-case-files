@echo off
rem Double-click this file to play. Keep this window open while you play; close it to stop the game.
title Ashford Bay - game server
cd /d "%~dp0"

where node >nul 2>nul
if errorlevel 1 (
  echo Node.js is not installed. Download it from https://nodejs.org, install it, then double-click this file again.
  pause
  exit /b 1
)

rem Open the browser two seconds from now, once the server is up.
start "" cmd /c "timeout /t 2 /nobreak >nul & start http://127.0.0.1:5173"
node serve.js
pause
