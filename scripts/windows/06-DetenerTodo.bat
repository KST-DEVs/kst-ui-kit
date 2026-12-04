@echo off
chcp 65001 >nul
cd /d "%~dp0..\.."
echo.
echo ============================================
echo   KST UI Kit - Detener TODO
echo ============================================
echo Carpeta: %CD%
echo.
echo Deteniendo y eliminando contenedores...
docker compose down
echo.
echo Contenedores activos ahora:
docker ps
echo.
echo [FIN] Codigo de salida: %ERRORLEVEL%
pause
