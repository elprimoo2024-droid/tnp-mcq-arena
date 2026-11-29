@echo off
cd /d "%~dp0"
echo Starting TNP MCQ Arena at http://127.0.0.1:3435 ...
start "" http://127.0.0.1:3435
node server.mjs
pause
