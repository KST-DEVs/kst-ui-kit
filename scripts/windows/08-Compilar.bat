@echo off
chcp 65001 >nul
cd /d "%~dp0..\.."
echo.
echo ============================================
echo   KST UI Kit - Compilar libreria (dist)
echo ============================================
echo Carpeta: %CD%
echo.
echo Compilando en la carpeta dist ...
call npm run build
echo.
echo Archivos generados:
dir /b dist
echo.
echo [FIN] Codigo de salida: %ERRORLEVEL%
pause
