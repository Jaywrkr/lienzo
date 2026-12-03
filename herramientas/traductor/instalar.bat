@echo off
setlocal
cd /d "%~dp0"
title Traductor - instalando
echo.
echo ==== TRADUCTOR: instalacion - una sola vez, tarda 10 a 20 minutos ====
echo.

rem ---- 1. Python 3.12 (las herramientas de audio no existen todavia para versiones mas nuevas) ----
set "PY="
py -3.12 -c "import sys" >nul 2>nul && set "PY=py -3.12"
if not defined PY if exist "%LocalAppData%\Programs\Python\Python312\python.exe" set "PY=%LocalAppData%\Programs\Python\Python312\python.exe"
if not defined PY (
  echo Instalando Python 3.12...
  winget install -e --id Python.Python.3.12 --scope user --accept-package-agreements --accept-source-agreements
  if exist "%LocalAppData%\Programs\Python\Python312\python.exe" set "PY=%LocalAppData%\Programs\Python\Python312\python.exe"
)
if not defined PY (
  echo.
  echo No se pudo instalar Python 3.12 automaticamente.
  echo Se abre la pagina: baja "Python 3.12", instalalo marcando "Add python.exe to PATH" y vuelve a abrir este archivo.
  start https://www.python.org/downloads/release/python-3128/
  pause
  exit /b 1
)

rem ---- 2. entorno propio del traductor: si existe pero es de otra version o quedo danado, se rehace desde cero ----
echo Preparando el entorno...
if exist ".venv\Scripts\python.exe" (
  ".venv\Scripts\python.exe" -c "import sys; sys.exit(0 if sys.version_info[:2]==(3,12) else 1)" >nul 2>nul || (echo El entorno era de otra version de Python: se rehace. & rmdir /s /q .venv)
)
if exist ".venv\Scripts\python.exe" (
  ".venv\Scripts\python.exe" -m pip --version >nul 2>nul || (echo El entorno estaba danado: se rehace. & rmdir /s /q .venv)
)
if not exist ".venv\Scripts\python.exe" (
  if "%PY%"=="py -3.12" (py -3.12 -m venv .venv) else ("%PY%" -m venv .venv)
)
if not exist ".venv\Scripts\python.exe" (
  echo No se pudo crear el entorno. Escribele a Claude con una foto de esta ventana.
  pause
  exit /b 1
)
set "VP=%~dp0.venv\Scripts\python.exe"

rem ---- 3. herramientas: Demucs, Librosa, Basic Pitch ----
echo Instalando herramientas, baja cerca de 1 GB...
"%VP%" -m pip install torch torchaudio --index-url https://download.pytorch.org/whl/cpu
"%VP%" -m pip install -r requirements.txt
"%VP%" -m pip install --no-deps basic-pitch
echo Instalando el detector de compas y el transcriptor de bateria...
"%VP%" -m pip install beat-this
"%VP%" -m pip install https://github.com/xavriley/ADTOF-pytorch/archive/refs/heads/main.zip

rem ---- revision: si falta algo, se dice aqui y no se abre a medias ----
"%VP%" -c "import torch, librosa, soundfile, scipy, demucs; print('Herramientas listas')"
if errorlevel 1 (
  echo.
  echo La instalacion no se completo: falta alguna herramienta. Revisa tu internet y vuelve a abrir este archivo.
  echo Si vuelve a pasar, mandale a Claude una foto de esta ventana.
  pause
  exit /b 1
)

rem ---- 4. modelo de Demucs: se baja ahora para que la primera cancion no espere ----
echo Bajando los modelos: Demucs fino, Demucs y detector de compas...
"%VP%" -c "from demucs.pretrained import get_model; get_model('htdemucs_ft'); get_model('htdemucs'); print('Demucs listo')"
"%VP%" -c "from beat_this.inference import Audio2Beats; Audio2Beats('final0','cpu'); print('Compas listo')"

rem ---- 5. icono en el escritorio ----
powershell -NoProfile -ExecutionPolicy Bypass -Command "$s=(New-Object -ComObject WScript.Shell).CreateShortcut([Environment]::GetFolderPath('Desktop')+'\Traductor.lnk'); $s.TargetPath='%~dp0abrir.bat'; $s.WorkingDirectory='%~dp0'; $s.Save()"

echo.
echo ==== LISTO. En tu escritorio quedo el icono "Traductor". Se abre ahora. ====
start "" "%~dp0abrir.bat"
timeout /t 5 >nul
