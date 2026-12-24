@echo off
cd /d "%~dp0backend"
if not exist .env (copy .env.example .env & echo Add your Gemini key, save, close Notepad. & notepad .env)
if not exist venv python -m venv venv
venv\Scripts\python -m pip install -r requirements.txt || (pause & exit /b)
start "Backend" cmd /k venv\Scripts\python -m uvicorn app.main:app
cd ..\frontend
call npm install || (pause & exit /b)
call npm run dev -- --open
pause
