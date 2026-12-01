#!/bin/bash
# TRADUCTOR · instalar en Mac (una sola vez)
cd "$(dirname "$0")" || exit 1
command -v python3 >/dev/null || { echo "Falta Python: instálalo desde https://www.python.org/downloads/"; read -r; exit 1; }
python3 -m venv .venv && source .venv/bin/activate
python -m pip install --upgrade pip
pip install torch torchaudio
pip install -r requirements.txt
pip install --no-deps basic-pitch
pip install beat-this
pip install https://github.com/xavriley/ADTOF-pytorch/archive/refs/heads/main.zip
python -c "from demucs.pretrained import get_model; get_model('htdemucs_ft'); get_model('htdemucs')"
python -c "from beat_this.inference import Audio2Beats; Audio2Beats('final0','cpu')"
echo; echo "LISTO. Ahora abre abrir.command"; read -r
