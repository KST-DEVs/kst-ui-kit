#!/usr/bin/env bash
set -e
cd "$(dirname "$0")/../.."
echo
echo "============================================"
echo "  KST UI Kit - Revisar codigo (oxlint)"
echo "============================================"
echo "Carpeta: $PWD"
echo
npm run lint
echo
echo "[FIN] Listo."
