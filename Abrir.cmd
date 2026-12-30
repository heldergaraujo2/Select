@echo off
setlocal
cd /d "%~dp0"
where py >nul 2>nul
if errorlevel 1 (
  python compilar.py
) else (
  py -3 compilar.py
)
if errorlevel 1 (
  echo Verifique o Python 3.10 ou mais recente e a pasta extraida.
  pause
  exit /b 1
)
start "" "out\Select.html"
