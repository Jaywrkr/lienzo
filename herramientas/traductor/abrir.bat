@echo off
cd /d "%~dp0"
title Traductor - no cierres esta ventana mientras lo uses
if not exist ".venv\Scripts\python.exe" (
  echo Primero abre instalar.bat
  pause
  exit /b 1
)
".venv\Scripts\python.exe" servidor.py
pause
