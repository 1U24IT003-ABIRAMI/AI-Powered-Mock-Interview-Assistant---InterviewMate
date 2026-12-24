# Run InterviewMate (Windows)
Easiest: double-click start.bat. Or run by hand:
Terminal 1:
    cd backend
    python -m venv venv
    venv\Scripts\activate
    python -m pip install -r requirements.txt
    python -m uvicorn app.main:app --reload
Terminal 2:
    cd frontend
    npm install
    npm run dev
Before starting, copy your old backend/.env into backend (or rename .env.example to .env and add your key).
Open http://localhost:5173 in Chrome.
