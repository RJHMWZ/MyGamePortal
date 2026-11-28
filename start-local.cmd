@echo off
setlocal
cd /d "%~dp0"
where node.exe >nul 2>nul
if errorlevel 1 (
  echo Please install Node.js 24 LTS, version 24.15.0 or newer in the 24.x line.
  echo Download: https://nodejs.org/en/download
  pause
  exit /b 1
)
where npm.cmd >nul 2>nul
if errorlevel 1 (
  echo npm was not found. Reinstall Node.js with npm and PATH enabled.
  pause
  exit /b 1
)
if not exist "node_modules\.bin\vite.cmd" (
  call npm.cmd ci --no-audit --no-fund
  if errorlevel 1 (
    echo Dependency installation failed. Check the error above.
    pause
    exit /b 1
  )
)
echo Open http://localhost:5173/ in your browser.
echo Keep this window open. Press Ctrl+C to stop the website.
call npm.cmd run dev -- --host 127.0.0.1 --port 5173 --strictPort
if errorlevel 1 (
  echo Startup failed. If port 5173 is already in use, check whether the website is already running.
  pause
  exit /b 1
)
