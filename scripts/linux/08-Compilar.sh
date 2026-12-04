#!/usr/bin/env bash
set -e
cd "$(dirname "$0")/../.."
echo
echo "============================================"
echo "  KST UI Kit - Compilar libreria (dist)"
echo "============================================"
echo "Carpeta: $PWD"
echo
echo "Compilando en la carpeta dist ..."
npm run build
echo
echo "Archivos generados:"
ls dist
echo
echo "[FIN] Listo."
