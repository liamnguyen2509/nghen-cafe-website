@echo off
cd /d "%~dp0"
where py >nul 2>nul
if %errorlevel%==0 (
  py serve.py 8000
) else (
  python serve.py 8000
)
pause
