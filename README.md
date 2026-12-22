# ClassRescue
React + FastAPI + SQLAlchemy timetable rescue for one demo day (22 Dec 2026).

## Run on Windows (two Command Prompt terminals)
Terminal 1:

    cd backend
    py -m venv .venv
    .venv\Scripts\activate
    pip install -r requirements.txt
    python -m uvicorn app.main:app --reload

Terminal 2:

    cd frontend
    npm install
    npm run dev

Open http://localhost:5173. API docs: http://127.0.0.1:8000/docs

## Checks
    cd backend && python -m pytest -v
    cd frontend && npm run build

## GitHub
    git init
    git add .
    git status            (make sure no .env or .db file is listed)
    git commit -m "ClassRescue"
    git branch -M main
    git remote add origin YOUR_REPOSITORY_URL
    git push -u origin main

## Deploy
1. Render: create a PostgreSQL database and copy its Internal Database URL.
2. Render: New Web Service from the repo. Root directory `backend`.
   Build: `pip install -r requirements-prod.txt`
   Start: `uvicorn app.main:app --host 0.0.0.0 --port $PORT`
   Environment: `DATABASE_URL`, `PYTHON_VERSION=3.12.8`
3. Vercel: import the repo, root directory `frontend`, preset Vite, set `VITE_API_URL` to the Render URL.
4. On Render set `ALLOWED_ORIGINS` to the Vercel URL and redeploy.

Costs and limits: Render free web services sleep after 15 idle minutes (about 1 minute to wake).
Free Render PostgreSQL expires 30 days after creation; keeping it needs a paid plan.
Check current Vercel and Render terms before relying on them.

## Limitations
- No login: anyone with the URL can change or reset data.
- Message reading is rule-based; no AI service is connected.
- One day, three periods; sessions only move later.
