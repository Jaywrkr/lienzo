#!/bin/bash
# TRADUCTOR · instalar en Mac (una sola vez)
cd "$(dirname "$0")" || exit 1
command -v python3 >/dev/null || { echo "Falta Python: instálalo desde https://www.python.org/downloads/"; read -r; exit 1; }
python3 -m venv .venv && source .venv/bin/activate
python -m pip install --upgrade pip
pip install torch torchaudio
pip install -r requirements.txt
pip install --no-deps basic-pitch
echo; echo "LISTO. Ahora abre abrir.command"; read -r
