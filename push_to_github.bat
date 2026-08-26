@echo off
echo ===================================================
echo Pushing MINEINTEL platform to GitHub Repository...
echo ===================================================
tools\git\cmd\git.exe push -u origin main
echo.
if %ERRORLEVEL% EQU 0 (
    echo ===================================================
    echo [SUCCESS] Successfully pushed to GitHub!
    echo ===================================================
) else (
    echo ===================================================
    echo [INFO] If prompted above, please authenticate with your GitHub account.
    echo ===================================================
)
pause
