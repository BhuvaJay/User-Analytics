# User Analytics App - End-to-End Setup and Test Guide

This guide covers database setup, required file changes, and the commands to run and test the full flow.

## 1) Database setup (MongoDB local)

Option A: If MongoDB is already installed
1. Start MongoDB locally (default port 27017):
   ```bash
   mongod
   ```

Option B: If MongoDB is not installed
1. Install MongoDB Community Server for Windows.
2. Start the MongoDB service or run:
   ```bash
   mongod
   ```

The API defaults to: `mongodb://127.0.0.1:27017/user_analytics`.

## 2) Required file changes

API repo (`c:\Projects\Temp\user-analytics-api`)
1. Create a `.env` file:
   ```bash
   copy .env.example .env
   ```
2. Optional: update values in `.env` if needed:
   - `PORT=4000`
   - `MONGODB_URI=mongodb://127.0.0.1:27017/user_analytics`
   - `CORS_ORIGIN=http://localhost:3000`

Web repo (`c:\Projects\Temp\user-analytics-web`)
1. Create a `.env.local` file:
   ```bash
   copy .env.example .env.local
   ```
2. Confirm API base URL is set (defaults to local API):
   - `NEXT_PUBLIC_API_BASE_URL=http://localhost:4000`

## 3) Install dependencies

API repo:
```bash
cd c:\Projects\Temp\user-analytics-api
npm install
```

Web repo:
```bash
cd c:\Projects\Temp\user-analytics-web
npm install
```

## 4) Run the services

1. Start the API:
   ```bash
   cd c:\Projects\Temp\user-analytics-api
   npm run dev
   ```

2. Start the web app:
   ```bash
   cd c:\Projects\Temp\user-analytics-web
   npm run dev
   ```

By default:
- API: `http://localhost:4000`
- Web: `http://localhost:3000`

## 5) Test the full flow

A) Generate events from the demo page
1. Open: `http://localhost:3000/demo`
2. Click several buttons and areas on the page.
3. Each click + page load sends events via `public/tracker.js`.

B) Validate in the dashboard
1. Open: `http://localhost:3000/`
2. Sessions list should populate with event counts.
3. Select a session to see the ordered journey.
4. Heatmap tab: paste the demo URL and click "Load heatmap".
   Example URL:
   ```
   http://localhost:3000/demo
   ```

C) Optional API checks via curl
1. Confirm sessions:
   ```bash
   curl http://localhost:4000/sessions
   ```
2. Confirm events for a session:
   ```bash
   curl http://localhost:4000/sessions/<session_id>/events
   ```
3. Confirm heatmap clicks:
   ```bash
   curl "http://localhost:4000/heatmap?url=http://localhost:3000/demo"
   ```

## Troubleshooting
- If dashboard shows no sessions, ensure the API is running and CORS includes `http://localhost:3000`.
- If events are not recorded, open the browser devtools Network tab and confirm `POST /events` requests are sent.
- If MongoDB is not running, the API will exit on startup.
