@echo off
title H2O Supplier App
cd /d "%~dp0supplier-app"
set EXPO_OFFLINE=1
echo Starting H2O Supplier App (Metro on port 8082 in LAN mode)...
npx expo start --host lan --port 8082
pause
