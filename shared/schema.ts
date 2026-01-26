import { z } from "zod";

// Session status enum
export const SessionStatus = {
  PENDING: "pending",
  STREAMING: "streaming",
  ENDED: "ended",
  ERROR: "error",
} as const;

export type SessionStatusType = (typeof SessionStatus)[keyof typeof SessionStatus];

// Transcript type enum
export const TranscriptType = {
  PARTIAL: "partial",
  FINAL: "final",
} as const;

export type TranscriptTypeValue = (typeof TranscriptType)[keyof typeof TranscriptType];

// Session schema
export const sessionSchema = z.object({
  id: z.string(),
  status: z.enum(["pending", "streaming", "ended", "error"]),
  createdAt: z.string(),
  endedAt: z.string().nullable(),
  audioFormat: z.object({
    sampleRate: z.number(),
    channels: z.number(),
    encoding: z.string(),
  }),
  metadata: z.record(z.string()).optional(),
});

export type Session = z.infer<typeof sessionSchema>;

export const insertSessionSchema = sessionSchema.omit({ id: true, createdAt: true, endedAt: true });
export type InsertSession = z.infer<typeof insertSessionSchema>;

// Transcript schema
export const transcriptSchema = z.object({
  id: z.string(),
  sessionId: z.string(),
  text: z.string(),
  type: z.enum(["partial", "final"]),
  timestamp: z.string(),
  startTime: z.number().optional(),
  endTime: z.number().optional(),
  confidence: z.number().optional(),
});

export type Transcript = z.infer<typeof transcriptSchema>;

export const insertTranscriptSchema = transcriptSchema.omit({ id: true, timestamp: true });
export type InsertTranscript = z.infer<typeof insertTranscriptSchema>;

// API Response types
export const sessionStartResponseSchema = z.object({
  sessionId: z.string(),
  websocketUrl: z.string(),
  status: z.string(),
});

export type SessionStartResponse = z.infer<typeof sessionStartResponseSchema>;

// WebSocket message types
export const wsMessageSchema = z.discriminatedUnion("type", [
  z.object({
    type: z.literal("audio"),
    data: z.string(), // base64 encoded audio
  }),
  z.object({
    type: z.literal("transcript"),
    sessionId: z.string(),
    text: z.string(),
    isFinal: z.boolean(),
    confidence: z.number().optional(),
    timestamp: z.string(),
  }),
  z.object({
    type: z.literal("error"),
    message: z.string(),
  }),
  z.object({
    type: z.literal("session_started"),
    sessionId: z.string(),
  }),
  z.object({
    type: z.literal("session_ended"),
    sessionId: z.string(),
  }),
]);

export type WSMessage = z.infer<typeof wsMessageSchema>;

// Stats schema for dashboard
export const statsSchema = z.object({
  totalSessions: z.number(),
  activeSessions: z.number(),
  totalTranscripts: z.number(),
  avgLatencyMs: z.number(),
});

export type Stats = z.infer<typeof statsSchema>;

// Legacy user types (keeping for compatibility)
export interface User {
  id: string;
  username: string;
  password: string;
}

export interface InsertUser {
  username: string;
  password: string;
}
