@echo off
cd /d "%~dp0"
set "RUNTIME=%USERPROFILE%\.cache\codex-runtimes\codex-primary-runtime\dependencies\python\python.exe"
if exist "%RUNTIME%" (
    "%RUNTIME%" serve.py --yun
) else (
    python serve.py --yun
)
if errorlevel 1 pause
