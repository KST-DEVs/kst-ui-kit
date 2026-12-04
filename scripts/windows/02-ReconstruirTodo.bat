@echo off
chcp 65001 >nul
cd /d "%~dp0..\.."
echo.
echo ============================================
echo   KST UI Kit - Reconstruir TODO (dev + demo)
echo ============================================
echo Carpeta: %CD%
echo.
echo [1/3] Deteniendo contenedores...
docker compose down
echo.
echo [2/3] Reconstruyendo imagenes desde cero...
docker compose build --no-cache
echo.
echo [3/3] Levantando contenedores...
docker compose up -d -V
echo.
docker compose ps
echo.
echo Desarrollo: http://localhost:6006
echo Demo nginx: http://localhost:8080
echo.
echo [FIN] Codigo de salida: %ERRORLEVEL%
pause
