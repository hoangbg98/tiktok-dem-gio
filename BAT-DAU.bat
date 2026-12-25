@echo off
chcp 65001 >nul
title TikTok Dem Gio
cd /d "%~dp0"
where node >nul 2>nul || (echo Chua cai Node.js: https://nodejs.org & pause & exit /b 1)
if not exist node_modules call npm install --ignore-scripts
start "" cmd /c "timeout /t 2 /nobreak >nul & start http://localhost:3939/"
node server.js
pause
