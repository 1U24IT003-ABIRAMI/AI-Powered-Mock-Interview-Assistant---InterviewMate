# AI-Powered-Mock-Interview-Assistant---InterviewMate

InterviewMate helps students practise for job interviews. AI asks questions based on your role, skills, resume and job description, then gives feedback on your answers.

**Live Demo:** https://ai-powered-mock-interview-assistant.onrender.com

## Features
- Sign up and log in
- AI-generated interview questions
- Resume and job description upload
- Score, feedback and a better sample answer for each question
- Interview history and progress charts

## Tech Stack
- **Frontend:** React, Vite, Tailwind CSS
- **Backend:** Python, FastAPI
- **Database:** SQLite
- **AI:** Google Gemini with RAG for resumes
- **Hosting:** Render

## Run on Your Computer

**1. Download the project**
```bash
git clone https://github.com/1U24IT003-ABIRAMI/AI-Powered-Mock-Interview-Assistant---InterviewMate.git
cd AI-Powered-Mock-Interview-Assistant---InterviewMate
```

**2. Start the backend (Windows)**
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

**3. Start the frontend (in a new terminal, from the project folder)**
```bash
cd frontend
npm install
npm run dev
```
Open the link shown in the terminal.

## Note
The live demo uses a free server. It may take about a minute to open, and saved accounts and history can be erased.
