@echo off
title NextSem Desktop Organizer
cd /d "%~dp0"
echo Starting NextSem Desktop Organizer on http://localhost:3099 ...
start "" http://localhost:3099
node server.mjs
pause
