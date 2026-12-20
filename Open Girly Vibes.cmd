@echo off
cd /d "%~dp0"
python scripts\preview_site.py --open
if errorlevel 1 pause
