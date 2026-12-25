@echo off
chcp 65001 >nul
cd /d "%~dp0"
echo Vergleich App gegen Gemini. Es werden nur erfundene Testblaetter gesendet.
echo Der Schluessel wird nicht angezeigt und nicht gespeichert.
echo.
powershell -NoProfile -ExecutionPolicy Bypass -Command "$s=Read-Host 'Gemini-Schluessel einfuegen und Enter' -AsSecureString; $env:GEMINI_API_KEY=[Runtime.InteropServices.Marshal]::PtrToStringAuto([Runtime.InteropServices.Marshal]::SecureStringToBSTR($s)); node vergleich.mjs"
if exist ergebnis.html start "" ergebnis.html
pause
