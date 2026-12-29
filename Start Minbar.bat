@echo off
cd /d "%~dp0"
start "Minbar local server" /B py -m http.server 8000
timeout /t 2 /nobreak >nul
start http://localhost:8000/minbar_classroom.html
echo Keep this window open while teaching. Close it to stop the local server.
pause
