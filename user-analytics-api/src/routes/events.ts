import { Router } from "express";
import { EventModel } from "../models/Event";
import { parseEventsPayload } from "../lib/validation";

const router = Router();

router.post("/", async (req, res) => {
  const parsed = parseEventsPayload(req.body);

  if (!parsed.ok) {
    return res.status(400).json({ error: parsed.error, details: parsed.details });
  }

  await EventModel.insertMany(parsed.events);

  return res.status(201).json({ inserted: parsed.events.length });
});

export default router;

