#!/usr/bin/env bash
set -e
cd "$(dirname "$0")/../.."
echo
echo "============================================"
echo "  KST UI Kit - Instalar dependencias"
echo "============================================"
echo "Carpeta: $PWD"
echo
echo "[1/2] Verificando Node y npm..."
node -v
npm -v
echo
echo "[2/2] Instalando dependencias..."
npm i -D react react-dom @types/react @types/react-dom typescript vite @vitejs/plugin-react vite-plugin-dts tailwindcss @tailwindcss/vite oxlint storybook @storybook/react-vite
echo
echo "[FIN] Listo."
