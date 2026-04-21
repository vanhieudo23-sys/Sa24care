@echo off
setlocal

rem Define variables
set "REPO_URL=https://github.com/aaif-goose/goose/releases/download/v1.31.1/Goose-win32-x64.zip"
set "DEST_DIR=%~dp0goose\bin"

rem Create destination directory
if not exist "%DEST_DIR%" mkdir "%DEST_DIR%"

rem Download the zip
echo Downloading Goose binary...
powershell -Command "Invoke-WebRequest -Uri %REPO_URL% -OutFile %~dp0goose.zip"

rem Extract the zip
echo Extracting Goose binary...
powershell -Command "Add-Type -AssemblyName System.IO.Compression.FileSystem; [IO.Compression.ZipFile]::ExtractToDirectory('%~dp0goose.zip', '%DEST_DIR%')"

rem Cleanup
del /f /q "%~dp0goose.zip"

echo Goose binary downloaded and extracted to %DEST_DIR%
endlocal
