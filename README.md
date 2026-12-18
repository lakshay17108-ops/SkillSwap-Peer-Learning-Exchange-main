# SkillSwap — Peer Learning Exchange Platform

SkillSwap is a peer-to-peer skill exchange platform built for students to trade knowledge without money.

## Tech Stack

- **Frontend:** React.js, React Router DOM, Context API, Fetch API, plain CSS with design tokens, Lucide React
- **Backend:** Node.js, Express.js, MongoDB, Mongoose, bcrypt, jsonwebtoken, cookie-parser

## Project Structure

- `backend/` — Express REST API (`config/`, `controllers/`, `middleware/`, `models/`, `routes/`, `services/`, `utils/`, `tests/`, `seed.js`, `server.js`)
- `frontend/` — React Vite application (`src/components/`, `src/pages/`, `src/layouts/`, `src/context/`, `src/hooks/`, `src/services/`, `src/routes/`, `src/styles/`, `src/utils/`)

## Getting Started

1. **Ensure MongoDB is running** locally on `mongodb://127.0.0.1:27017` (or set `MONGO_URI` in `backend/.env`).
2. **Install dependencies:**
   ```bash
   cd backend && npm install
   cd ../frontend && npm install
   ```
3. **Seed sample community data (optional):**
   ```bash
   cd backend && npm run seed
   ```
   Demo accounts created by the seed script:
   - Student (Perfect Match with Priya): `rahul@skillswap.edu` / `StudentPassword123!`
   - Student (Perfect Match with Rahul): `priya@skillswap.edu` / `StudentPassword123!`
   - Admin: `admin@skillswap.edu` / `AdminPassword123!`
4. **Start backend & frontend:**
   ```bash
   # Terminal 1
   cd backend && npm run dev

   # Terminal 2
   cd frontend && npm run dev
   ```
5. **Run backend integration tests:**
   ```bash
   cd backend && npm test
   ```

## Deploying to Vercel

Deploy the repository root as one Vercel project. The Vite frontend is built from `frontend/`, and requests under `/api/` are handled by the serverless function in `api/`.

Add these environment variables in the Vercel project settings:

- `MONGO_URI` — your MongoDB Atlas connection string, with the `skillswap` database name.
- `NODE_ENV` — `production`.
- `CLIENT_URL` — the exact deployed Vercel origin, such as `https://your-project.vercel.app`.
- `JWT_ACCESS_SECRET` and `JWT_REFRESH_SECRET` — separate, long, randomly generated secrets.
- `JWT_ACCESS_EXPIRES_IN` — `15m`.
- `JWT_REFRESH_EXPIRES_IN` — `7d`.

Do not set `VITE_API_URL` for this deployment; the frontend uses the same-origin `/api` path. Ensure the Atlas network access list permits connections from the deployed function. Never commit `backend/.env` or paste its secrets into source files.

## Deploying to Render as one site

Create a Render Blueprint from the repository root using `render.yaml`. It builds the frontend into `frontend/dist` and runs the Express backend, which serves both the API and frontend from one origin.

Set `MONGO_URI` to the Atlas connection string and `CLIENT_URL` to the exact Render service URL (for example, `https://skillswap.onrender.com`). The Blueprint generates separate JWT secrets. Keep `backend/.env` local and out of Git.
"# Skillswap" 
