@echo off
cd /d "%~dp0"
set "RUNTIME=%USERPROFILE%\.cache\codex-runtimes\codex-primary-runtime\dependencies\python\python.exe"
if exist "%RUNTIME%" (
    "%RUNTIME%" serve.py --selene
) else (
    python serve.py --selene
)
if errorlevel 1 pause
