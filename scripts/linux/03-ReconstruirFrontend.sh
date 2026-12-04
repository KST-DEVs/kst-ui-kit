#!/usr/bin/env bash
set -e
cd "$(dirname "$0")/../.."
echo
echo "============================================"
echo "  KST UI Kit - Reconstruir FRONTEND (Storybook dev)"
echo "============================================"
echo "Carpeta: $PWD"
echo
echo "[1/2] Reconstruyendo contenedor dev..."
docker compose build --no-cache dev
echo
echo "[2/2] Levantando contenedor dev..."
docker compose up -d -V dev
echo
docker compose ps
echo
echo "Abre: http://localhost:6006"
echo "Guarda un archivo y el navegador se actualiza solo."
echo "Mostrando logs (Ctrl + C para salir, el contenedor sigue)..."
docker compose logs -f dev
echo
echo "[FIN] Listo."
