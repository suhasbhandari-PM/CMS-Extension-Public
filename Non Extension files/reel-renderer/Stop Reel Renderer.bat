@echo off
setlocal EnableDelayedExpansion

set "PID_FILE=%~dp0.renderer-shell.pid"

if exist "%PID_FILE%" (
  set /p SHELL_PID=<"%PID_FILE%"
  if defined SHELL_PID (
    echo Closing Reel Renderer shell !SHELL_PID!...
    taskkill /PID !SHELL_PID! /T /F >nul 2>&1
  )
  del /q "%PID_FILE%" >nul 2>&1
)

for /f "tokens=5" %%P in ('netstat -ano ^| findstr :3100 ^| findstr LISTENING') do (
  echo Stopping process %%P on port 3100...
  taskkill /PID %%P /F >nul 2>&1
)

echo Done.
timeout /t 2 >nul

endlocal
