import { z } from "zod";

const eventSchema = z
  .object({
    session_id: z.string().min(1),
    event_type: z.enum(["page_view", "click"]),
    url: z.string().min(1),
    timestamp: z.union([z.number(), z.string()]),
    x: z.number().optional(),
    y: z.number().optional(),
  })
  .superRefine((data, ctx) => {
    if (data.event_type === "click") {
      if (typeof data.x !== "number" || typeof data.y !== "number") {
        ctx.addIssue({
          code: z.ZodIssueCode.custom,
          message: "x and y are required for click events",
        });
      }
    }
  });

const eventsPayloadSchema = z.union([eventSchema, z.array(eventSchema)]);

export type ParsedEvent = {
  sessionId: string;
  eventType: "page_view" | "click";
  url: string;
  timestamp: Date;
  x?: number;
  y?: number;
};

export function parseEventsPayload(
  payload: unknown
):
  | { ok: true; events: ParsedEvent[] }
  | { ok: false; error: string; details: unknown } {
  const parsed = eventsPayloadSchema.safeParse(payload);

  if (!parsed.success) {
    return {
      ok: false,
      error: "Invalid payload",
      details: parsed.error.flatten(),
    };
  }

  const rawEvents = Array.isArray(parsed.data) ? parsed.data : [parsed.data];
  const events: ParsedEvent[] = [];

  for (const raw of rawEvents) {
    const date = new Date(raw.timestamp);
    if (Number.isNaN(date.getTime())) {
      return { ok: false, error: "Invalid timestamp", details: raw.timestamp };
    }

    events.push({
      sessionId: raw.session_id,
      eventType: raw.event_type,
      url: raw.url,
      timestamp: date,
      x: raw.x,
      y: raw.y,
    });
  }

  return { ok: true, events };
}

