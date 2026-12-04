@echo off
chcp 65001 >nul
cd /d "%~dp0..\.."
echo.
echo ============================================
echo   KST UI Kit - Reconstruir DEMO (nginx)
echo ============================================
echo Carpeta: %CD%
echo.
echo [1/2] Compilando la demo (build-storybook + nginx)...
docker compose build --no-cache demo
echo.
echo [2/2] Levantando contenedor demo...
docker compose up -d demo
echo.
docker compose ps
echo.
echo Abre: http://localhost:8080
echo.
echo [FIN] Codigo de salida: %ERRORLEVEL%
pause
