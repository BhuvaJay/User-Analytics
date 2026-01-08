import { Schema, model, type InferSchemaType } from "mongoose";

const EventSchema = new Schema(
  {
    sessionId: { type: String, required: true, index: true },
    eventType: {
      type: String,
      required: true,
      enum: ["page_view", "click"],
      index: true,
    },
    url: { type: String, required: true, index: true },
    timestamp: { type: Date, required: true, index: true },
    x: { type: Number },
    y: { type: Number },
  },
  { versionKey: false }
);

EventSchema.index({ sessionId: 1, timestamp: 1 });
EventSchema.index({ url: 1, eventType: 1 });

export type EventDoc = InferSchemaType<typeof EventSchema>;

export const EventModel = model<EventDoc>("Event", EventSchema);

