# Rohan Research — Gym Infection Prevention Research Portal

## Architecture

- Frontend: React + Vite
- Backend: FastAPI
- Database: SQLite + SQLAlchemy
- Authentication: Email-only session with JWT
- Participant flow: Email entry → Pre-test → 12-module intervention → Post-test

## Run backend

Open a terminal in `backend`:

```powershell
python -m venv .venv
.venv\Scripts\activate
pip install -r requirements.txt
uvicorn main:app --reload --port 8000
```

## Run frontend

Open another terminal in `frontend`:

```powershell
npm install
npm run dev
```

Open `http://localhost:5173`.

## Deploy on Render

This repository includes a [`render.yaml`](render.yaml) Blueprint for two separate Render services (FastAPI Web Service + React Static Site) backed by Render PostgreSQL.

1. In the Render Dashboard, choose **New → Blueprint** and select this GitHub repository.
2. When prompted for initial values during Blueprint creation:
   - `ALLOWED_ORIGINS`: temporarily enter `http://localhost:5173` (you will update this right after the frontend URL is assigned).
   - `VITE_API_URL`: temporarily enter `http://localhost:8000/api` (you will update this once the backend URL is assigned).
3. After Render creates both services, copy their live URLs:
   - On `gym-infection-api` → **Environment**, set `ALLOWED_ORIGINS` to your static site's URL (for example `https://gym-infection-web.onrender.com`, no trailing slash).
   - On `gym-infection-web` → **Environment**, set `VITE_API_URL` to your API service's URL followed by `/api` (for example `https://gym-infection-api.onrender.com/api`) and trigger **Manual Deploy → Clear build cache & deploy** so Vite bundles the live API URL.
   - Optionally set `VITE_PRE_TEST_URL` and `VITE_POST_TEST_URL` on `gym-infection-web` and redeploy.

> Note: Render Free PostgreSQL databases expire 30 days after creation unless upgraded, and Free Web Services spin down after 15 minutes of inactivity.

## Before using the system with participants

1. Replace `PRE_TEST_URL` and `POST_TEST_URL` in `frontend/src/components/Dashboard.jsx` with the participant-facing `/viewform` URLs of two separate Google Forms.
2. Do not give participants the `/edit` URL.
3. The portal records that a questionnaire was completed only after the participant confirms submission. Google Forms remains the source of questionnaire responses.
4. For real deployment, set a strong `SECRET_KEY` using the backend environment file.
5. Obtain your institution/ethics/guide approval for the final participant workflow before collecting research data.
