# User Analytics Web

Next.js dashboard and demo page for tracking sessions and clicks.

## Tech stack
- Next.js (App Router) + React + TypeScript
- Tailwind CSS (utility base) with custom CSS styling

## Setup
1. Install dependencies:
   ```bash
   npm install
   ```
2. Create a `.env.local` from `.env.example`:
   ```bash
   copy .env.example .env.local
   ```
3. Start the app:
   ```bash
   npm run dev
   ```

The app runs on `http://localhost:3000` by default.

## Usage
- Visit `/demo` to generate `page_view` and `click` events, Each click + page load sends events via `public/tracker.js`.
- Visit `/` to view sessions, journeys, and the heatmap.
- The tracker script is served from `public/tracker.js` and posts to the API base URL.

## Assumptions / trade-offs
- Heatmap positions are scaled to the max x/y values stored (page dimensions are not captured).
- Low volume expected; UI loads all sessions/events without pagination.
- Open dashboard for simplicity (no auth).
