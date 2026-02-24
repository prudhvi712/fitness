# Fitness Tracker (React + Python)

Simple demo fitness tracker with a **React.js** frontend and a **Python FastAPI** backend.

Features:
- Email-only sign in (name is taken automatically from the email)
- Daily activity page (log workouts, see history)
- Classes page (browse example fitness classes)
- About page

---

## 1. Backend (Python / FastAPI)

### Install dependencies

From the project root (`d:\fitness`):

```bash
cd backend
python -m venv venv
venv\Scripts\activate  # on Windows PowerShell
pip install -r requirements.txt
```

### Run the API server

```bash
uvicorn main:app --reload --host 127.0.0.1 --port 8000
```

The API will be available at `http://127.0.0.1:8000`.

Endpoints:
- `POST /auth/login` – body `{ "email": "you@example.com" }`
  - Creates a user if needed and returns `{ token, email, name }`
  - The **name** is derived from the email (text before `@`, cleaned and capitalized)
- `GET /activities` – list activities for logged-in user
- `POST /activities` – add an activity for logged-in user
- `GET /classes` – list demo fitness classes
- `GET /about` – basic app info

Authentication:
- The frontend sends the token using header `X-User-Token`.
- In this demo, the token is simply the user email.

Data storage:
- Users and activities are kept in memory only (Python dictionaries).
- Data resets every time you restart the backend. For a real app you would use a database.

---

## 2. Frontend (React.js)

The frontend is a small single-page React app served from static files using React + Babel CDNs.

Files (in `frontend`):
- `index.html` – HTML shell, includes React, ReactDOM, and Babel via CDN
- `app.jsx` – React components and app logic

### Start the frontend

The simplest way is to serve `frontend` with a small HTTP server so that CORS works cleanly:

```bash
cd frontend
python -m http.server 5500
```

Then open:

- `http://127.0.0.1:5500/index.html`

Make sure the backend is running on `http://127.0.0.1:8000` before you sign in.

---

## 3. How it works

- **Sign & Login page**
  - Enter your email (no password for this demo).
  - Backend derives your display name from the email (part before `@`, dots/underscores converted to spaces, capitalized).
  - The returned token and name are stored in `localStorage` and used for later API calls.

- **Daily Activity page**
  - Shows your logged activities in a table.
  - Lets you add entries with: date, type, duration (minutes), calories.

- **Classes page**
  - Fetches a static list of example classes from the backend and displays them as cards.

- **About page**
  - Static information about the mini app and how you could extend it.

You can now extend this project with a real database, proper authentication, charts, goals, and more detailed analytics.

