@echo off
setlocal
title Foto-Verwaltung Agnes Klause
pushd "%~dp0"

where node >nul 2>nul
if errorlevel 1 (
  echo.
  echo Node.js wurde nicht gefunden. Bitte Node.js installieren und erneut starten.
  echo https://nodejs.org/
  echo.
  pause
  popd
  exit /b 1
)

if not exist "tools\foto-admin\node_modules\sharp" (
  echo.
  echo Einmalige Installation der Foto-Verwaltung laeuft...
  echo.
  call npm install --prefix "tools\foto-admin" --no-audit --no-fund
  if errorlevel 1 (
    echo.
    echo Installation fehlgeschlagen. Bitte Internetverbindung pruefen.
    pause
    popd
    exit /b 1
  )
)

if not exist "tools\foto-admin\node_modules\ffmpeg-static\ffmpeg.exe" (
  echo.
  echo Lade ffmpeg fuer die GIF-Umwandlung herunter...
  echo.
  node "tools\foto-admin\node_modules\ffmpeg-static\install.js"
  if errorlevel 1 (
    echo.
    echo ffmpeg konnte nicht installiert werden.
    pause
    popd
    exit /b 1
  )
)

node "tools\foto-admin\server.mjs" %*
set EXITCODE=%ERRORLEVEL%
popd
if not "%EXITCODE%"=="0" pause
exit /b %EXITCODE%
