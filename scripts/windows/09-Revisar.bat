@echo off
chcp 65001 >nul
cd /d "%~dp0..\.."
echo.
echo ============================================
echo   KST UI Kit - Revisar codigo (oxlint)
echo ============================================
echo Carpeta: %CD%
echo.
call npm run lint
echo.
echo [FIN] Codigo de salida: %ERRORLEVEL%
pause
