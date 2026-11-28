@echo off
title HILLGUARD - Emergency Response Command Center
echo ========================================================
echo   HILLGUARD - Emergency Response Command Center
echo   Smart Accident Detection & Alert System on Hill Stations
echo ========================================================
echo.
echo Launching local CAD monitoring server on http://localhost:8080 ...
echo.
python "%~dp0server.py"
pause

