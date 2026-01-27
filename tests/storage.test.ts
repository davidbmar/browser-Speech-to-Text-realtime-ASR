import { describe, it, expect, beforeEach } from 'vitest';
import { MemStorage } from '../server/storage';
import type { InsertSession, InsertTranscript } from '../shared/schema';

describe('MemStorage', () => {
  let storage: MemStorage;

  beforeEach(() => {
    storage = new MemStorage();
  });

  describe('Session Management', () => {
    it('should create a new session', async () => {
      const sessionData: InsertSession = {
        audioFormat: {
          sampleRate: 16000,
          channels: 1,
          encoding: 'linear16',
        },
      };

      const session = await storage.createSession(sessionData);

      expect(session).toBeDefined();
      expect(session.id).toMatch(/^session_/);
      expect(session.status).toBe('streaming');
      expect(session.audioFormat).toEqual(sessionData.audioFormat);
      expect(session.createdAt).toBeDefined();
    });

    it('should get a session by id', async () => {
      const sessionData: InsertSession = {
        audioFormat: {
          sampleRate: 16000,
          channels: 1,
          encoding: 'linear16',
        },
      };

      const created = await storage.createSession(sessionData);
      const retrieved = await storage.getSession(created.id);

      expect(retrieved).toBeDefined();
      expect(retrieved?.id).toBe(created.id);
    });

    it('should return undefined for non-existent session', async () => {
      const session = await storage.getSession('non_existent_id');
      expect(session).toBeUndefined();
    });

    it('should list all sessions', async () => {
      await storage.createSession({ audioFormat: { sampleRate: 16000, channels: 1, encoding: 'linear16' } });
      await storage.createSession({ audioFormat: { sampleRate: 16000, channels: 1, encoding: 'linear16' } });
      await storage.createSession({ audioFormat: { sampleRate: 16000, channels: 1, encoding: 'linear16' } });

      const sessions = await storage.listSessions();

      expect(sessions).toHaveLength(3);
    });

    it('should end a session', async () => {
      const session = await storage.createSession({
        audioFormat: { sampleRate: 16000, channels: 1, encoding: 'linear16' },
      });

      const ended = await storage.endSession(session.id);

      expect(ended).toBeDefined();
      expect(ended?.status).toBe('ended');
      expect(ended?.endedAt).toBeDefined();
    });

    it('should return undefined when ending non-existent session', async () => {
      const result = await storage.endSession('non_existent');
      expect(result).toBeUndefined();
    });
  });

  describe('Transcript Management', () => {
    let sessionId: string;

    beforeEach(async () => {
      const session = await storage.createSession({
        audioFormat: { sampleRate: 16000, channels: 1, encoding: 'linear16' },
      });
      sessionId = session.id;
    });

    it('should add a transcript to a session', async () => {
      const transcriptData: InsertTranscript = {
        sessionId,
        text: 'Hello world',
        isFinal: true,
        confidence: 0.95,
      };

      const transcript = await storage.addTranscript(transcriptData);

      expect(transcript).toBeDefined();
      expect(transcript.id).toMatch(/^transcript_/);
      expect(transcript.sessionId).toBe(sessionId);
      expect(transcript.text).toBe('Hello world');
      expect(transcript.type).toBe('final');
      expect(transcript.confidence).toBe(0.95);
    });

    it('should create partial transcript when isFinal is false', async () => {
      const transcript = await storage.addTranscript({
        sessionId,
        text: 'Partial text',
        isFinal: false,
      });

      expect(transcript.type).toBe('partial');
    });

    it('should get transcripts for a session', async () => {
      await storage.addTranscript({ sessionId, text: 'First', isFinal: true });
      await storage.addTranscript({ sessionId, text: 'Second', isFinal: true });
      await storage.addTranscript({ sessionId, text: 'Third', isFinal: false });

      const transcripts = await storage.getTranscripts(sessionId);

      expect(transcripts).toHaveLength(3);
      expect(transcripts[0].text).toBe('First');
      expect(transcripts[1].text).toBe('Second');
      expect(transcripts[2].text).toBe('Third');
    });

    it('should return empty array for non-existent session transcripts', async () => {
      const transcripts = await storage.getTranscripts('non_existent');
      expect(transcripts).toEqual([]);
    });
  });

  describe('Statistics', () => {
    it('should return correct stats for empty storage', async () => {
      const stats = await storage.getStats();

      expect(stats.totalSessions).toBe(0);
      expect(stats.activeSessions).toBe(0);
      expect(stats.totalTranscripts).toBe(0);
      expect(stats.avgLatencyMs).toBe(0);
    });

    it('should track session counts correctly', async () => {
      const session1 = await storage.createSession({
        audioFormat: { sampleRate: 16000, channels: 1, encoding: 'linear16' },
      });
      await storage.createSession({
        audioFormat: { sampleRate: 16000, channels: 1, encoding: 'linear16' },
      });
      await storage.endSession(session1.id);

      const stats = await storage.getStats();

      expect(stats.totalSessions).toBe(2);
      expect(stats.activeSessions).toBe(1);
    });

    it('should track transcript counts correctly', async () => {
      const session = await storage.createSession({
        audioFormat: { sampleRate: 16000, channels: 1, encoding: 'linear16' },
      });

      await storage.addTranscript({ sessionId: session.id, text: 'One', isFinal: true });
      await storage.addTranscript({ sessionId: session.id, text: 'Two', isFinal: true });
      await storage.addTranscript({ sessionId: session.id, text: 'Three', isFinal: true });

      const stats = await storage.getStats();

      expect(stats.totalTranscripts).toBe(3);
    });
  });
});

describe('Test Loop - Repeated Functionality Tests', () => {
  it('should handle multiple session create/end cycles', async () => {
    const storage = new MemStorage();
    const iterations = 10;

    for (let i = 0; i < iterations; i++) {
      const session = await storage.createSession({
        audioFormat: { sampleRate: 16000, channels: 1, encoding: 'linear16' },
      });
      
      await storage.addTranscript({
        sessionId: session.id,
        text: `Transcript ${i}`,
        isFinal: true,
        confidence: 0.9 + (i * 0.01),
      });

      await storage.endSession(session.id);
    }

    const stats = await storage.getStats();
    expect(stats.totalSessions).toBe(iterations);
    expect(stats.activeSessions).toBe(0);
    expect(stats.totalTranscripts).toBe(iterations);
  });

  it('should handle concurrent session operations', async () => {
    const storage = new MemStorage();
    const concurrentOps = 5;

    const sessionPromises = Array(concurrentOps).fill(null).map(() =>
      storage.createSession({
        audioFormat: { sampleRate: 16000, channels: 1, encoding: 'linear16' },
      })
    );

    const sessions = await Promise.all(sessionPromises);

    const transcriptPromises = sessions.map((session, i) =>
      storage.addTranscript({
        sessionId: session.id,
        text: `Concurrent transcript ${i}`,
        isFinal: true,
      })
    );

    await Promise.all(transcriptPromises);

    const stats = await storage.getStats();
    expect(stats.totalSessions).toBe(concurrentOps);
    expect(stats.totalTranscripts).toBe(concurrentOps);
  });
});
