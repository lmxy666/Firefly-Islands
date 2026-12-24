@echo off
cd /d "%~dp0"
set "RUNTIME=%USERPROFILE%\.cache\codex-runtimes\codex-primary-runtime\dependencies\python\python.exe"
if exist "%RUNTIME%" (
    "%RUNTIME%" serve.py --nocturne
) else (
    python serve.py --nocturne
)
if errorlevel 1 pause
