@echo off
chcp 65001 >nul
cd /d "%~dp0..\.."
echo.
echo ============================================
echo   KST UI Kit - Reconstruir FRONTEND (Storybook dev)
echo ============================================
echo Carpeta: %CD%
echo.
echo [1/2] Reconstruyendo contenedor dev...
docker compose build --no-cache dev
echo.
echo [2/2] Levantando contenedor dev...
docker compose up -d -V dev
echo.
docker compose ps
echo.
echo Abre: http://localhost:6006
echo Guarda un archivo y el navegador se actualiza solo.
echo Mostrando logs del contenedor (Ctrl + C para salir de los logs, el contenedor sigue)...
echo.
docker compose logs -f dev
echo.
echo [FIN] Codigo de salida: %ERRORLEVEL%
pause
