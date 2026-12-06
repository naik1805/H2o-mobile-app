@echo off
title H2O Backend
cd /d "%~dp0backend"
echo Starting H2O Backend on port 4000...
npm run dev
pause
