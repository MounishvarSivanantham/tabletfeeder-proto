@echo off
setlocal

tasklist /v /fi "WINDOWTITLE eq Smart Tablet Feeder" | findstr /i /c:"cmd.exe" >nul
if errorlevel 1 (
    echo Smart Tablet Feeder is not running.
) else (
    taskkill /FI "WINDOWTITLE eq Smart Tablet Feeder" /T /F >nul 2>&1
    echo Smart Tablet Feeder stopped.
)

endlocal
