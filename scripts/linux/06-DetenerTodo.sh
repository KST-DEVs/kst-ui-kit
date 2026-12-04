#!/usr/bin/env bash
set -e
cd "$(dirname "$0")/../.."
echo
echo "============================================"
echo "  KST UI Kit - Detener TODO"
echo "============================================"
echo "Carpeta: $PWD"
echo
echo "Deteniendo y eliminando contenedores..."
docker compose down
echo
echo "Contenedores activos ahora:"
docker ps
echo
echo "[FIN] Listo."
