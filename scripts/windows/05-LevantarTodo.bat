@echo off
chcp 65001 >nul
cd /d "%~dp0..\.."
echo.
echo ============================================
echo   KST UI Kit - Levantar TODO (sin reconstruir)
echo ============================================
echo Carpeta: %CD%
echo.
echo Levantando contenedores...
docker compose up -d -V
echo.
docker compose ps
echo.
echo Desarrollo: http://localhost:6006
echo Demo nginx: http://localhost:8080
echo.
echo [FIN] Codigo de salida: %ERRORLEVEL%
pause
