import { Router } from "express";
import { EventModel } from "../models/Event";

const router = Router();

router.get("/", async (_req, res) => {
  const sessions = await EventModel.aggregate([
    {
      $group: {
        _id: "$sessionId",
        eventCount: { $sum: 1 },
        firstEventAt: { $min: "$timestamp" },
        lastEventAt: { $max: "$timestamp" },
      },
    },
    { $sort: { lastEventAt: -1 } },
  ]);

  const formatted = sessions.map((session) => ({
    session_id: session._id,
    event_count: session.eventCount,
    first_event_at: session.firstEventAt,
    last_event_at: session.lastEventAt,
  }));

  return res.json({ sessions: formatted });
});

router.get("/:sessionId/events", async (req, res) => {
  const { sessionId } = req.params;

  const events = await EventModel.find({ sessionId })
    .sort({ timestamp: 1 })
    .select({ _id: 0, eventType: 1, url: 1, timestamp: 1, x: 1, y: 1 })
    .lean();

  const formatted = events.map((event) => ({
    event_type: event.eventType,
    url: event.url,
    timestamp: event.timestamp,
    x: event.x,
    y: event.y,
  }));

  return res.json({ session_id: sessionId, events: formatted });
});

export default router;

