#!/usr/bin/env bash
set -e
cd "$(dirname "$0")/../.."
echo
echo "============================================"
echo "  KST UI Kit - Storybook local (sin Docker)"
echo "============================================"
echo "Carpeta: $PWD"
echo
echo "Abre http://localhost:6006 cuando termine de cargar"
echo "Para detener: Ctrl + C"
echo
npm run storybook
echo
echo "[FIN] Listo."
