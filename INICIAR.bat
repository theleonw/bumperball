@echo off
cd /d "%~dp0"
echo Instalando (la primera vez tarda un poco)...
call npm install || goto error
echo.
echo La pagina queda en http://localhost:5174  - no cierres esta ventana.
call npm run dev
:error
pause
