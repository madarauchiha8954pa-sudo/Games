@echo off
setlocal
cd /d "%~dp0"

where py >nul 2>nul
if not errorlevel 1 (
  set "PYTHON=py -3"
) else (
  where python >nul 2>nul
  if errorlevel 1 (
    echo Python 3 is required to run the local game server.
    echo Install Python 3 or use the manual instructions in README.md.
    pause
    exit /b 1
  )
  set "PYTHON=python"
)

start "Magma Theodolite server" cmd /k "%PYTHON% -m http.server 8000 --bind 127.0.0.1"
timeout /t 2 /nobreak >nul
start "" "http://127.0.0.1:8000/"
