# User Analytics API

Express + TypeScript API for ingesting and querying session events.

## Tech stack
- Node.js + Express (TypeScript)
- MongoDB + Mongoose
- Zod for request validation

## Setup
1. Install dependencies:
   ```bash
   npm install
   ```
2. Create a `.env` from `.env.example` and set values as needed:
   ```bash
   copy .env.example .env
   ```
3. Start the API:
   ```bash
   npm run dev
   ```

The API listens on `http://localhost:4000` by default.

## Endpoints
- `POST /events` - ingest one event or an array of events.
- `GET /sessions` - list sessions with event counts.
- `GET /sessions/:sessionId/events` - ordered events for a session.
- `GET /heatmap?url=` - click coordinates for a page URL.

## Event payload
Click event example (`event_type` can be `page_view` or `click`):
```json
{
  "session_id": "session-123",
  "event_type": "click",
  "url": "https://example.com/demo",
  "timestamp": 1730000000000,
  "x": 120,
  "y": 440
}
```

## Assumptions / trade-offs
- Low volume expected; no pagination or archival is implemented.
- No auth for simplicity (open API in local dev).
- Single `events` collection with indexes for common queries.

