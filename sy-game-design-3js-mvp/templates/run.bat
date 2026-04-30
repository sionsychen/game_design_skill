@echo off
rem One-click launcher: build + serve + open browser. Windows.
cd /d "%~dp0"
node build.js
if %errorlevel% neq 0 ( echo Build failed! & pause & exit /b 1 )
start http://localhost:8877
node server.js
pause
