@echo off
cd /d "%~dp0"
python serve.py --willowbrook
if errorlevel 1 pause
