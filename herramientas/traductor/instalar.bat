@echo off
setlocal
cd /d "%~dp0"
title Traductor - instalando
echo.
echo ==== TRADUCTOR: instalacion - una sola vez, tarda 10 a 20 minutos ====
echo.

rem ---- 1. Python: si no esta, se instala solo ----
set "PY="
where py >nul 2>nul && set "PY=py"
if not defined PY (
  python -c "import sys" >nul 2>nul && set "PY=python"
)
if not defined PY (
  echo Instalando Python...
  winget install -e --id Python.Python.3.12 --scope user --accept-package-agreements --accept-source-agreements
  if exist "%LocalAppData%\Programs\Python\Python312\python.exe" set "PY=%LocalAppData%\Programs\Python\Python312\python.exe"
)
if not defined PY (
  echo.
  echo No se pudo instalar Python automaticamente.
  echo Se abre la pagina de Python: instalalo marcando "Add python.exe to PATH" y vuelve a abrir este archivo.
  start https://www.python.org/downloads/
  pause
  exit /b 1
)

rem ---- 2. entorno propio del traductor ----
echo Preparando el entorno...
if "%PY%"=="py" (py -3 -m venv .venv) else ("%PY%" -m venv .venv)
if not exist ".venv\Scripts\python.exe" (
  echo No se pudo crear el entorno. Escribele a Claude con una foto de esta ventana.
  pause
  exit /b 1
)
set "VP=%~dp0.venv\Scripts\python.exe"

rem ---- 3. herramientas: Demucs, Librosa, Basic Pitch ----
echo Instalando herramientas, baja cerca de 1 GB...
rem si pip quedo danado (una actualizacion a medias), se reinstala limpio; pip no se actualiza a si mismo
"%VP%" -m pip --version >nul 2>nul
if errorlevel 1 (
  echo Reparando pip...
  if exist ".venv\Lib\site-packages\pip" rmdir /s /q ".venv\Lib\site-packages\pip"
  for /d %%d in (".venv\Lib\site-packages\pip-*.dist-info") do rmdir /s /q "%%d"
  "%VP%" -m ensurepip --default-pip
)
"%VP%" -m pip install torch torchaudio --index-url https://download.pytorch.org/whl/cpu
"%VP%" -m pip install -r requirements.txt
"%VP%" -m pip install --no-deps basic-pitch
echo Instalando el detector de compas y el transcriptor de bateria...
"%VP%" -m pip install beat-this
"%VP%" -m pip install https://github.com/xavriley/ADTOF-pytorch/archive/refs/heads/main.zip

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
