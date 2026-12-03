@echo off
cd /d "%~dp0"
title Traductor - no cierres esta ventana mientras lo uses
if not exist ".venv\Scripts\python.exe" (
  echo Primero abre instalar.bat
  pause
  exit /b 1
)
".venv\Scripts\python.exe" -c "import librosa, soundfile" >nul 2>nul
if errorlevel 1 (
  echo Falta instalar o reparar herramientas: abre instalar.bat ^(tarda 10 a 20 minutos^) y despues vuelve a abrir el Traductor.
  pause
  exit /b 1
)
".venv\Scripts\python.exe" servidor.py
pause
