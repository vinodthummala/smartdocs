@echo off
setlocal
cd /d "%~dp0"

powershell -NoProfile -Command "try { $r = Invoke-RestMethod 'http://localhost:8080/api/health' -TimeoutSec 2; if ($r.status -eq 'ok') { exit 0 } } catch {}; exit 1" >nul 2>&1
if %errorlevel%==0 (
  echo SmartDocs is already running at http://localhost:8080
  start "" "http://localhost:8080"
  exit /b 0
)

if not exist out mkdir out
javac -encoding UTF-8 -d out src\InvoiceApp.java
if errorlevel 1 (
  echo Java compilation failed.
  pause
  exit /b 1
)

start "SmartDocs" java -cp out InvoiceApp

powershell -NoProfile -Command "for ($i = 0; $i -lt 20; $i++) { try { $r = Invoke-RestMethod 'http://localhost:8080/api/health' -TimeoutSec 1; if ($r.status -eq 'ok') { Start-Process 'http://localhost:8080'; exit 0 } } catch { Start-Sleep -Milliseconds 300 } }; exit 1"
