@echo off
setlocal

cd /d "%~dp0"
set "PID_FILE=%~dp0.renderer-shell.pid"
set "RUNTIME_ROOT=%~dp0.runtime"
set "LOCAL_NODE_DIR=%RUNTIME_ROOT%\node"
set "LOCAL_NODE_EXE=%LOCAL_NODE_DIR%\node.exe"
set "LOCAL_NPM_CMD=%LOCAL_NODE_DIR%\npm.cmd"
set "NODE_CMD="
set "NPM_CMD="

call :resolve_node
if errorlevel 1 (
  echo Unable to find or install Node.js 20+ for the Reel Renderer.
  pause
  exit /b 1
)

if not exist "node_modules" (
  echo Installing renderer dependencies...
  call :run_npm install
  if errorlevel 1 (
    echo Failed to install renderer dependencies.
    pause
    exit /b 1
  )
)

if exist "%PID_FILE%" del /q "%PID_FILE%" >nul 2>&1

echo Starting CMS Reel Renderer on http://127.0.0.1:3100
powershell -NoExit -Command "$PID | Out-File -Encoding ascii '%PID_FILE%'; Set-Location '%~dp0'; try { & '%NODE_CMD%' 'src/server.js' } finally { Remove-Item '%PID_FILE%' -ErrorAction SilentlyContinue }"

endlocal
exit /b 0

:resolve_node
call :try_system_node
if not errorlevel 1 exit /b 0

call :try_local_node
if not errorlevel 1 exit /b 0

call :install_local_node
if errorlevel 1 exit /b 1

call :try_local_node
if errorlevel 1 exit /b 1
exit /b 0

:try_system_node
set "NODE_CMD="
set "NPM_CMD="
set "NODE_MAJOR="
where node >nul 2>&1
if errorlevel 1 exit /b 1

for /f %%i in ('node -p "process.versions.node.split('.')[0]" 2^>nul') do set "NODE_MAJOR=%%i"
if not defined NODE_MAJOR exit /b 1
if %NODE_MAJOR% LSS 20 exit /b 1

set "NODE_CMD=node"
set "NPM_CMD=npm"
exit /b 0

:try_local_node
set "NODE_CMD="
set "NPM_CMD="
set "NODE_MAJOR="
if not exist "%LOCAL_NODE_EXE%" exit /b 1
if not exist "%LOCAL_NPM_CMD%" exit /b 1

for /f %%i in ('"%LOCAL_NODE_EXE%" -p "process.versions.node.split('.')[0]" 2^>nul') do set "NODE_MAJOR=%%i"
if not defined NODE_MAJOR exit /b 1
if %NODE_MAJOR% LSS 20 exit /b 1

set "PATH=%LOCAL_NODE_DIR%;%PATH%"
set "NODE_CMD=%LOCAL_NODE_EXE%"
set "NPM_CMD=%LOCAL_NPM_CMD%"
exit /b 0

:install_local_node
echo Node.js 20+ was not found. Bootstrapping a local portable runtime...
if not exist "%RUNTIME_ROOT%" mkdir "%RUNTIME_ROOT%"

powershell -NoProfile -ExecutionPolicy Bypass -Command ^
  "$ErrorActionPreference = 'Stop';" ^
  "$runtimeRoot = '%RUNTIME_ROOT%';" ^
  "$targetDir = '%LOCAL_NODE_DIR%';" ^
  "$zipPath = Join-Path $runtimeRoot 'node-portable.zip';" ^
  "$arch = if ($env:PROCESSOR_ARCHITECTURE -eq 'ARM64') { 'arm64' } else { 'x64' };" ^
  "$fileTag = 'win-' + $arch + '-zip';" ^
  "$release = Invoke-RestMethod 'https://nodejs.org/dist/index.json' | Where-Object { $_.version -match '^v20\.' -and $_.files -contains $fileTag } | Select-Object -First 1;" ^
  "if (-not $release) { throw 'Could not find a Node.js 20 Windows zip release.' }" ^
  "$zipName = 'node-' + $release.version + '-win-' + $arch + '.zip';" ^
  "$url = 'https://nodejs.org/dist/' + $release.version + '/' + $zipName;" ^
  "if (Test-Path $targetDir) { Remove-Item -LiteralPath $targetDir -Recurse -Force };" ^
  "Invoke-WebRequest -Uri $url -OutFile $zipPath;" ^
  "Expand-Archive -LiteralPath $zipPath -DestinationPath $runtimeRoot -Force;" ^
  "$expandedDir = Join-Path $runtimeRoot ('node-' + $release.version + '-win-' + $arch);" ^
  "Move-Item -LiteralPath $expandedDir -Destination $targetDir;" ^
  "Remove-Item -LiteralPath $zipPath -Force"
if errorlevel 1 (
  echo Failed to download a portable Node.js runtime.
  echo Check internet access or install Node.js 20+ manually.
  exit /b 1
)
exit /b 0

:run_npm
"%NPM_CMD%" %*
exit /b %errorlevel%
