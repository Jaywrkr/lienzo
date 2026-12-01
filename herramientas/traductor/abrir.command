#!/bin/bash
# TRADUCTOR · abrir en Mac
cd "$(dirname "$0")" || exit 1
[ -x .venv/bin/python ] || { echo "Primero abre instalar.command"; read -r; exit 1; }
.venv/bin/python servidor.py
