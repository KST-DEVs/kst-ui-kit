#!/usr/bin/env bash
set -e
cd "$(dirname "$0")/../.."
echo
echo "============================================"
echo "  KST UI Kit - Levantar TODO (sin reconstruir)"
echo "============================================"
echo "Carpeta: $PWD"
echo
echo "Levantando contenedores..."
docker compose up -d -V
echo
docker compose ps
echo
echo "Desarrollo: http://localhost:6006"
echo "Demo nginx: http://localhost:8080"
echo
echo "[FIN] Listo."
