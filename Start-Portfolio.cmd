@echo off
setlocal
cd /d "%~dp0"
where node >nul 2>nul
if errorlevel 1 goto neednode
where npm.cmd >nul 2>nul
if errorlevel 1 goto neednode
node -e "const [a,b]=process.versions.node.split('.').map(Number);process.exit(a>22||a===22&&b>=13?0:1)"
if errorlevel 1 goto neednode
if exist "node_modules\.bin\next.cmd" goto start
echo Installing packages for the first run...
call npm.cmd ci
if errorlevel 1 goto problem
:start
echo Open the Local address printed below in your browser.
call npm.cmd run dev
if errorlevel 1 goto problem
exit /b 0
:neednode
echo Install Node.js 24 LTS from https://nodejs.org/ then try again.
pause
exit /b 1
:problem
echo Read the error above. See README.md for manual setup.
pause
exit /b 1
