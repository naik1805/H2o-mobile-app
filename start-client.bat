@echo off
title H2O Client App
cd /d "%~dp0client-app"
set EXPO_OFFLINE=1
echo Starting H2O Client App (Metro on port 8081 in LAN mode)...
npx expo start --host lan --port 8081
pause
