#  InterviewMate: AI-Powered Mock Interview Assistant

InterviewMate helps students and freshers practise for job interviews. AI asks questions based on your role, skills, resume and job description, then gives feedback on your answers.

**Live Demo:** https://ai-powered-mock-interview-assistant.onrender.com

## Features
- Sign up and log in
- AI-generated interview and follow-up questions
- Resume and job description upload
- English, Tamil and Hindi
- Score, feedback and better sample answers
- Interview history and progress charts
- Limit of 5 interviews per user in 24 hours

## Tech Stack
- **Frontend:** React, Vite, Tailwind CSS
- **Backend:** Python, FastAPI
- **AI:** Google Gemini with RAG for resumes
- **Database:** PostgreSQL (Neon) online, SQLite on your computer
- **Hosting:** Render

## Run on Your Computer (Windows)

**1. Download the project**
```bash
git clone https://github.com/1U24IT003-ABIRAMI/AI-Powered-Mock-Interview-Assistant---InterviewMate.git
cd AI-Powered-Mock-Interview-Assistant---InterviewMate
```

**2. Start the backend**
```bash
cd backend
python -m venv venv
venv\Scripts\activate
pip install -r requirements.txt
```
Create a file named `.env` inside `backend`:
```
GEMINI_API_KEY=your_key_here
```
Then run:
```bash
python -m uvicorn app.main:app --reload
```

**3. Start the frontend** (new terminal, from the project folder)
```bash
cd frontend
npm install
npm run dev
```
Open the link shown in the terminal.

## Note
The live demo uses a free server, so it may take about a minute to open.
