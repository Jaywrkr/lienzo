@echo off
chcp 65001 >nul
cd /d "%~dp0"
echo TRADUCTOR - instalando (una sola vez, tarda unos minutos y baja ~1 GB)
where py >nul 2>nul
if errorlevel 1 (
  echo Falta Python. Instalalo desde https://www.python.org/downloads/ marcando "Add python.exe to PATH" y vuelve a abrir este archivo.
  pause
  exit /b 1
)
py -3 -m venv .venv
call .venv\Scripts\activate.bat
python -m pip install --upgrade pip
pip install torch torchaudio --index-url https://download.pytorch.org/whl/cpu
pip install -r requirements.txt
pip install --no-deps basic-pitch
echo.
echo LISTO. Ahora abre abrir.bat
pause
