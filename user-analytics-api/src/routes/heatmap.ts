import { Router } from "express";
import { EventModel } from "../models/Event";

const router = Router();

router.get("/", async (req, res) => {
  const { url } = req.query;

  if (!url || typeof url !== "string") {
    return res.status(400).json({ error: "url query param is required" });
  }

  const clicks = await EventModel.find({ url, eventType: "click" })
    .select({ _id: 0, x: 1, y: 1, timestamp: 1 })
    .lean();

  const formatted = clicks.map((click) => ({
    x: click.x,
    y: click.y,
    timestamp: click.timestamp,
  }));

  return res.json({ url, clicks: formatted });
});

export default router;

