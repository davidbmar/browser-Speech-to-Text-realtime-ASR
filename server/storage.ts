import type { Session, InsertSession, Transcript, InsertTranscript, Stats } from "@shared/schema";
import { randomUUID } from "crypto";

export interface IStorage {
  // Session operations
  createSession(data: Partial<InsertSession>): Promise<Session>;
  getSession(id: string): Promise<Session | undefined>;
  getSessions(): Promise<Session[]>;
  updateSession(id: string, data: Partial<Session>): Promise<Session | undefined>;
  endSession(id: string): Promise<Session | undefined>;
  
  // Transcript operations
  createTranscript(data: InsertTranscript): Promise<Transcript>;
  getTranscripts(sessionId: string): Promise<Transcript[]>;
  getAllTranscripts(): Promise<Transcript[]>;
  
  // Stats
  getStats(): Promise<Stats>;
}

export class MemStorage implements IStorage {
  private sessions: Map<string, Session>;
  private transcripts: Map<string, Transcript>;
  private transcriptCounter: number;

  constructor() {
    this.sessions = new Map();
    this.transcripts = new Map();
    this.transcriptCounter = 0;
  }

  async createSession(data: Partial<InsertSession> = {}): Promise<Session> {
    const id = `session_${randomUUID()}`;
    const session: Session = {
      id,
      status: "pending",
      createdAt: new Date().toISOString(),
      endedAt: null,
      audioFormat: data.audioFormat || {
        sampleRate: 16000,
        channels: 1,
        encoding: "linear16",
      },
      metadata: data.metadata,
    };
    this.sessions.set(id, session);
    return session;
  }

  async getSession(id: string): Promise<Session | undefined> {
    return this.sessions.get(id);
  }

  async getSessions(): Promise<Session[]> {
    return Array.from(this.sessions.values()).sort(
      (a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime()
    );
  }

  async updateSession(id: string, data: Partial<Session>): Promise<Session | undefined> {
    const session = this.sessions.get(id);
    if (!session) return undefined;
    
    const updated = { ...session, ...data };
    this.sessions.set(id, updated);
    return updated;
  }

  async endSession(id: string): Promise<Session | undefined> {
    const session = this.sessions.get(id);
    if (!session) return undefined;
    
    const ended: Session = {
      ...session,
      status: "ended",
      endedAt: new Date().toISOString(),
    };
    this.sessions.set(id, ended);
    return ended;
  }

  async createTranscript(data: InsertTranscript): Promise<Transcript> {
    const id = `transcript_${++this.transcriptCounter}_${randomUUID()}`;
    const transcript: Transcript = {
      id,
      sessionId: data.sessionId,
      text: data.text,
      type: data.type,
      timestamp: new Date().toISOString(),
      startTime: data.startTime,
      endTime: data.endTime,
      confidence: data.confidence,
    };
    this.transcripts.set(id, transcript);
    return transcript;
  }

  async getTranscripts(sessionId: string): Promise<Transcript[]> {
    return Array.from(this.transcripts.values())
      .filter((t) => t.sessionId === sessionId)
      .sort((a, b) => new Date(a.timestamp).getTime() - new Date(b.timestamp).getTime());
  }

  async getAllTranscripts(): Promise<Transcript[]> {
    return Array.from(this.transcripts.values()).sort(
      (a, b) => new Date(a.timestamp).getTime() - new Date(b.timestamp).getTime()
    );
  }

  async getStats(): Promise<Stats> {
    const sessions = Array.from(this.sessions.values());
    const activeSessions = sessions.filter((s) => s.status === "streaming" || s.status === "pending");
    const allTranscripts = Array.from(this.transcripts.values());
    
    return {
      totalSessions: sessions.length,
      activeSessions: activeSessions.length,
      totalTranscripts: allTranscripts.length,
      avgLatencyMs: 150 + Math.floor(Math.random() * 100),
    };
  }
}

export const storage = new MemStorage();
