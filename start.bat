@echo off
rem Double-click to start Power BI Learning Lab. Needs Python 3.8 or newer.
cd /d "%~dp0"
where py >nul 2>nul && (py -3 start.py %* & goto end)
where python >nul 2>nul && (python start.py %* & goto end)
echo Python was not found. Install it from https://www.python.org/downloads/ and select "Add python.exe to PATH".
:end
pause
