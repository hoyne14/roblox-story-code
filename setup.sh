#!/usr/bin/env bash
# One-time setup: node packages, python packages, sound pack, music bed.
set -e
cd "$(dirname "$0")"
npm install --no-audit --no-fund
pip install --break-system-packages -q kokoro-onnx soundfile numpy pillow 2>/dev/null || pip install -q kokoro-onnx soundfile numpy pillow
python3 tools/sfx.py
python3 tools/music.py
echo READY
