@echo off
cd /d "%~dp0"
set "RUNTIME=%USERPROFILE%\.cache\codex-runtimes\codex-primary-runtime\dependencies\python\python.exe"
if exist "%RUNTIME%" (
    "%RUNTIME%" serve.py --throne
) else (
    python serve.py --throne
)
if errorlevel 1 pause
