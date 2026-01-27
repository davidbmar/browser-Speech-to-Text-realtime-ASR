import { describe, it, expect, beforeEach } from 'vitest';
import { MemStorage } from '../server/storage';
import type { InsertTranscript } from '../shared/schema';

describe('MemStorage', () => {
  let storage: MemStorage;

  beforeEach(() => {
    storage = new MemStorage();
  });

  describe('Session Management', () => {
    it('should create a new session', async () => {
      const session = await storage.createSession({
        audioFormat: {
          sampleRate: 16000,
          channels: 1,
          encoding: 'linear16',
        },
      });

      expect(session).toBeDefined();
      expect(session.id).toMatch(/^session_/);
      expect(session.status).toBe('pending');
      expect(session.audioFormat).toEqual({
        sampleRate: 16000,
        channels: 1,
        encoding: 'linear16',
      });
      expect(session.createdAt).toBeDefined();
    });

    it('should create session with default audio format', async () => {
      const session = await storage.createSession({});

      expect(session.audioFormat).toEqual({
        sampleRate: 16000,
        channels: 1,
        encoding: 'linear16',
      });
    });

    it('should get a session by id', async () => {
      const created = await storage.createSession({});
      const retrieved = await storage.getSession(created.id);

      expect(retrieved).toBeDefined();
      expect(retrieved?.id).toBe(created.id);
    });

    it('should return undefined for non-existent session', async () => {
      const session = await storage.getSession('non_existent_id');
      expect(session).toBeUndefined();
    });

    it('should list all sessions with getSessions', async () => {
      await storage.createSession({});
      await storage.createSession({});
      await storage.createSession({});

      const sessions = await storage.getSessions();

      expect(sessions).toHaveLength(3);
    });

    it('should update a session', async () => {
      const session = await storage.createSession({});
      const updated = await storage.updateSession(session.id, { status: 'streaming' });

      expect(updated).toBeDefined();
      expect(updated?.status).toBe('streaming');
    });

    it('should end a session', async () => {
      const session = await storage.createSession({});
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
      const session = await storage.createSession({});
      sessionId = session.id;
    });

    it('should add a final transcript to a session', async () => {
      const transcriptData: InsertTranscript = {
        sessionId,
        text: 'Hello world',
        type: 'final',
        confidence: 0.95,
      };

      const transcript = await storage.createTranscript(transcriptData);

      expect(transcript).toBeDefined();
      expect(transcript.id).toMatch(/^transcript_/);
      expect(transcript.sessionId).toBe(sessionId);
      expect(transcript.text).toBe('Hello world');
      expect(transcript.type).toBe('final');
      expect(transcript.confidence).toBe(0.95);
    });

    it('should add a partial transcript', async () => {
      const transcript = await storage.createTranscript({
        sessionId,
        text: 'Partial text',
        type: 'partial',
      });

      expect(transcript.type).toBe('partial');
    });

    it('should get transcripts for a session', async () => {
      await storage.createTranscript({ sessionId, text: 'First', type: 'final' });
      await storage.createTranscript({ sessionId, text: 'Second', type: 'final' });
      await storage.createTranscript({ sessionId, text: 'Third', type: 'partial' });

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

    it('should get all transcripts across sessions', async () => {
      const session2 = await storage.createSession({});
      
      await storage.createTranscript({ sessionId, text: 'Session 1', type: 'final' });
      await storage.createTranscript({ sessionId: session2.id, text: 'Session 2', type: 'final' });

      const allTranscripts = await storage.getAllTranscripts();

      expect(allTranscripts).toHaveLength(2);
    });
  });

  describe('Statistics', () => {
    it('should return correct stats for empty storage', async () => {
      const stats = await storage.getStats();

      expect(stats.totalSessions).toBe(0);
      expect(stats.activeSessions).toBe(0);
      expect(stats.totalTranscripts).toBe(0);
      expect(stats.avgLatencyMs).toBeGreaterThan(0);
    });

    it('should track session counts correctly', async () => {
      const session1 = await storage.createSession({});
      await storage.createSession({});
      await storage.endSession(session1.id);

      const stats = await storage.getStats();

      expect(stats.totalSessions).toBe(2);
      expect(stats.activeSessions).toBe(1);
    });

    it('should track transcript counts correctly', async () => {
      const session = await storage.createSession({});

      await storage.createTranscript({ sessionId: session.id, text: 'One', type: 'final' });
      await storage.createTranscript({ sessionId: session.id, text: 'Two', type: 'final' });
      await storage.createTranscript({ sessionId: session.id, text: 'Three', type: 'final' });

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
      const session = await storage.createSession({});
      
      await storage.createTranscript({
        sessionId: session.id,
        text: `Transcript ${i}`,
        type: 'final',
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
      storage.createSession({})
    );

    const sessions = await Promise.all(sessionPromises);

    const transcriptPromises = sessions.map((session, i) =>
      storage.createTranscript({
        sessionId: session.id,
        text: `Concurrent transcript ${i}`,
        type: 'final',
      })
    );

    await Promise.all(transcriptPromises);

    const stats = await storage.getStats();
    expect(stats.totalSessions).toBe(concurrentOps);
    expect(stats.totalTranscripts).toBe(concurrentOps);
  });

  it('should maintain data integrity after many operations', async () => {
    const storage = new MemStorage();
    
    for (let i = 0; i < 20; i++) {
      const session = await storage.createSession({});
      
      for (let j = 0; j < 5; j++) {
        await storage.createTranscript({
          sessionId: session.id,
          text: `Session ${i} Transcript ${j}`,
          type: j === 4 ? 'final' : 'partial',
        });
      }

      if (i % 2 === 0) {
        await storage.endSession(session.id);
      }
    }

    const stats = await storage.getStats();
    expect(stats.totalSessions).toBe(20);
    expect(stats.activeSessions).toBe(10);
    expect(stats.totalTranscripts).toBe(100);
  });
});
