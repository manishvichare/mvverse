@echo off
echo ===================================================
echo Starting MVVerse (Backend FastAPI + Frontend Next.js)
echo ===================================================

start "MVVerse Backend (FastAPI)" cmd /k "cd /d %~dp0backend && .\venv\Scripts\python.exe -m uvicorn app.main:app --reload --port 8000"
start "MVVerse Frontend (Next.js)" cmd /k "cd /d %~dp0frontend && npm run dev"

echo.
echo Both servers are starting!
echo Frontend will run at: http://localhost:3000
echo Backend API at:       http://localhost:8000
echo Backend Docs at:      http://localhost:8000/docs
echo Admin Dashboard at:   http://localhost:3000/admin
echo.
pause
