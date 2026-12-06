@echo off
echo Launching H2O Backend, Client App, and Supplier App in separate windows...
start "H2O Backend"  cmd /k "%~dp0start-backend.bat"
timeout /t 3 /nobreak >nul
start "H2O Client"   cmd /k "%~dp0start-client.bat"
timeout /t 2 /nobreak >nul
start "H2O Supplier" cmd /k "%~dp0start-supplier.bat"
