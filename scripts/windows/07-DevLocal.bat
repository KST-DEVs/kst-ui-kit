@echo off
chcp 65001 >nul
cd /d "%~dp0..\.."
echo.
echo ============================================
echo   KST UI Kit - Storybook local (sin Docker)
echo ============================================
echo Carpeta: %CD%
echo.
echo Abre http://localhost:6006 cuando termine de cargar
echo Para detener: Ctrl + C
echo.
call npm run storybook
echo.
echo [FIN] Codigo de salida: %ERRORLEVEL%
pause
