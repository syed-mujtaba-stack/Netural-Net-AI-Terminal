@echo off
echo 🤖 Starting Agentic AI Chatbot...
echo.

REM Try Python first
python --version >nul 2>&1
if %errorlevel% == 0 (
    echo ✅ Python found, starting server...
    python server.py
    goto :end
)

REM Try py command
py --version >nul 2>&1
if %errorlevel% == 0 (
    echo ✅ Python found, starting server...
    py server.py
    goto :end
)

REM If no Python, open file directly
echo ⚠️  Python not found. Opening file directly in browser...
echo 📝 Note: For best experience, install Python and run this script again.
echo.
start index.html

:end
pause
