# RoutineX — Smart Learning & Productivity Platform

A full-stack web app to help students organize learning resources, track progress, and maintain study routines.

---

## Tech Stack

- **Frontend**: React 18, React Router v6, Recharts, Axios
- **Backend**: Node.js, Express, MongoDB + Mongoose, JWT, bcryptjs

---

## Project Structure

```
routinex/
├── backend/
│   ├── models/         # User, Course, Planner
│   ├── routes/         # auth, courses, planner, progress
│   ├── middleware/     # JWT auth
│   ├── server.js
│   └── package.json
└── frontend/
    ├── public/
    └── src/
        ├── context/    # AuthContext
        ├── pages/      # Dashboard, Courses, Planner, Progress, Login, Signup
        ├── components/ # Sidebar
        ├── App.jsx
        └── index.css
```

---

## Setup Instructions

### 1. Prerequisites
- Node.js 18+ installed
- MongoDB installed and running locally (or use MongoDB Atlas free tier)

### 2. Backend Setup

```bash
cd backend
npm install
cp .env.example .env
# Edit .env with your MongoDB URI and JWT secret
npm run dev
```

Backend runs on: http://localhost:5000

### 3. Frontend Setup

```bash
cd frontend
npm install
npm start
```

Frontend runs on: http://localhost:3000

The `"proxy": "http://localhost:5000"` in frontend/package.json
automatically forwards API requests to the backend.

---

## Environment Variables (backend/.env)

```
PORT=5000
MONGO_URI=mongodb://localhost:27017/routinex
JWT_SECRET=your_super_secret_key_change_this
JWT_EXPIRE=7d
```

For MongoDB Atlas, replace MONGO_URI with your Atlas connection string.

---

## Features

| Feature | Description |
|---|---|
| 🔐 Auth | Signup/Login with JWT, bcrypt password hashing |
| 📚 Courses | Add YouTube/Udemy/Coursera links, track progress |
| 📅 Planner | Daily & weekly task scheduler with priorities |
| 📊 Progress | Charts, streaks, badges, analytics |
| 🏆 Badges | Auto-earned based on achievements |
| 🔥 Streaks | Daily login streaks tracked automatically |

---

## API Endpoints

### Auth
| Method | Endpoint | Description |
|---|---|---|
| POST | /api/auth/signup | Register user |
| POST | /api/auth/login | Login user |
| GET | /api/auth/me | Get current user |

### Courses
| Method | Endpoint | Description |
|---|---|---|
| GET | /api/courses | Get all courses |
| POST | /api/courses | Add course |
| PUT | /api/courses/:id | Update course |
| DELETE | /api/courses/:id | Delete course |
| PATCH | /api/courses/:id/progress | Update progress % |

### Planner
| Method | Endpoint | Description |
|---|---|---|
| GET | /api/planner?date=YYYY-MM-DD | Get tasks by date |
| GET | /api/planner?week=YYYY-MM-DD | Get tasks by week |
| POST | /api/planner | Create task |
| PUT | /api/planner/:id | Update task |
| PATCH | /api/planner/:id/complete | Toggle complete |
| DELETE | /api/planner/:id | Delete task |

### Progress
| Method | Endpoint | Description |
|---|---|---|
| GET | /api/progress/stats | Get all stats + badges |
| GET | /api/progress/weekly-chart | Get 7-day chart data |

---

## Deployment

### Frontend (Vercel / Netlify)
1. `cd frontend && npm run build`
2. Deploy `/build` folder
3. Set env var: `REACT_APP_API_URL=https://your-backend.com`

### Backend (Railway / Render / Heroku)
1. Set environment variables in dashboard
2. Set MONGO_URI to your MongoDB Atlas connection string
3. Deploy backend folder

---

Built with ❤️ — RoutineX
