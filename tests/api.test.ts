import { describe, it, expect, beforeAll, afterAll } from 'vitest';
import express from 'express';
import request from 'supertest';
import { registerRoutes } from '../server/routes';
import { Server } from 'http';

describe('API Endpoints', () => {
  let app: express.Express;
  let server: Server;

  beforeAll(async () => {
    app = express();
    app.use(express.json());
    server = await registerRoutes(app);
  });

  afterAll(() => {
    if (server) {
      server.close();
    }
  });

  describe('GET /api/stats', () => {
    it('should return stats object', async () => {
      const response = await request(app).get('/api/stats');

      expect(response.status).toBe(200);
      expect(response.body).toHaveProperty('totalSessions');
      expect(response.body).toHaveProperty('activeSessions');
      expect(response.body).toHaveProperty('totalTranscripts');
      expect(response.body).toHaveProperty('avgLatencyMs');
    });
  });

  describe('Session Endpoints', () => {
    let createdSessionId: string;

    it('POST /api/sessions - should create a new session', async () => {
      const response = await request(app)
        .post('/api/sessions')
        .send({
          audioFormat: {
            sampleRate: 16000,
            channels: 1,
            encoding: 'linear16',
          },
        });

      expect(response.status).toBe(201);
      expect(response.body).toHaveProperty('id');
      expect(response.body.status).toBe('streaming');
      createdSessionId = response.body.id;
    });

    it('GET /api/sessions - should list all sessions', async () => {
      const response = await request(app).get('/api/sessions');

      expect(response.status).toBe(200);
      expect(Array.isArray(response.body)).toBe(true);
      expect(response.body.length).toBeGreaterThan(0);
    });

    it('GET /api/sessions/:id - should get a specific session', async () => {
      const response = await request(app).get(`/api/sessions/${createdSessionId}`);

      expect(response.status).toBe(200);
      expect(response.body.id).toBe(createdSessionId);
    });

    it('GET /api/sessions/:id - should return 404 for non-existent session', async () => {
      const response = await request(app).get('/api/sessions/non_existent_id');

      expect(response.status).toBe(404);
    });

    it('POST /api/sessions/:id/end - should end a session', async () => {
      const response = await request(app).post(`/api/sessions/${createdSessionId}/end`);

      expect(response.status).toBe(200);
      expect(response.body.status).toBe('ended');
      expect(response.body.endedAt).toBeDefined();
    });

    it('POST /api/sessions/:id/end - should return 404 for non-existent session', async () => {
      const response = await request(app).post('/api/sessions/non_existent_id/end');

      expect(response.status).toBe(404);
    });
  });

  describe('Transcript Endpoints', () => {
    let sessionId: string;

    beforeAll(async () => {
      const response = await request(app)
        .post('/api/sessions')
        .send({
          audioFormat: {
            sampleRate: 16000,
            channels: 1,
            encoding: 'linear16',
          },
        });
      sessionId = response.body.id;
    });

    it('POST /api/sessions/:id/transcripts - should add a transcript', async () => {
      const response = await request(app)
        .post(`/api/sessions/${sessionId}/transcripts`)
        .send({
          text: 'Hello world',
          isFinal: true,
          confidence: 0.95,
        });

      expect(response.status).toBe(201);
      expect(response.body.text).toBe('Hello world');
      expect(response.body.type).toBe('final');
      expect(response.body.sessionId).toBe(sessionId);
    });

    it('POST /api/sessions/:id/transcripts - should handle partial transcripts', async () => {
      const response = await request(app)
        .post(`/api/sessions/${sessionId}/transcripts`)
        .send({
          text: 'Partial text...',
          isFinal: false,
        });

      expect(response.status).toBe(201);
      expect(response.body.type).toBe('partial');
    });

    it('GET /api/sessions/:id/transcripts - should get all transcripts', async () => {
      const response = await request(app).get(`/api/sessions/${sessionId}/transcripts`);

      expect(response.status).toBe(200);
      expect(Array.isArray(response.body)).toBe(true);
      expect(response.body.length).toBe(2);
    });

    it('POST /api/sessions/:id/transcripts - should return 404 for non-existent session', async () => {
      const response = await request(app)
        .post('/api/sessions/non_existent/transcripts')
        .send({
          text: 'Test',
          isFinal: true,
        });

      expect(response.status).toBe(404);
    });
  });
});

describe('API Loop Tests - Stress Testing', () => {
  let app: express.Express;
  let server: Server;

  beforeAll(async () => {
    app = express();
    app.use(express.json());
    server = await registerRoutes(app);
  });

  afterAll(() => {
    if (server) {
      server.close();
    }
  });

  it('should handle rapid session creation', async () => {
    const iterations = 10;
    const sessions: string[] = [];

    for (let i = 0; i < iterations; i++) {
      const response = await request(app)
        .post('/api/sessions')
        .send({
          audioFormat: { sampleRate: 16000, channels: 1, encoding: 'linear16' },
        });

      expect(response.status).toBe(201);
      sessions.push(response.body.id);
    }

    expect(sessions.length).toBe(iterations);
    expect(new Set(sessions).size).toBe(iterations);
  });

  it('should handle rapid transcript additions', async () => {
    const sessionResponse = await request(app)
      .post('/api/sessions')
      .send({
        audioFormat: { sampleRate: 16000, channels: 1, encoding: 'linear16' },
      });

    const sessionId = sessionResponse.body.id;
    const transcriptCount = 20;

    for (let i = 0; i < transcriptCount; i++) {
      const response = await request(app)
        .post(`/api/sessions/${sessionId}/transcripts`)
        .send({
          text: `Transcript number ${i + 1}`,
          isFinal: i % 3 === 0,
          confidence: 0.8 + (i * 0.01),
        });

      expect(response.status).toBe(201);
    }

    const transcriptsResponse = await request(app).get(`/api/sessions/${sessionId}/transcripts`);
    expect(transcriptsResponse.body.length).toBe(transcriptCount);
  });

  it('should handle complete session lifecycle in a loop', async () => {
    const iterations = 5;

    for (let i = 0; i < iterations; i++) {
      const createResponse = await request(app)
        .post('/api/sessions')
        .send({
          audioFormat: { sampleRate: 16000, channels: 1, encoding: 'linear16' },
        });
      expect(createResponse.status).toBe(201);

      const sessionId = createResponse.body.id;

      for (let j = 0; j < 3; j++) {
        const transcriptResponse = await request(app)
          .post(`/api/sessions/${sessionId}/transcripts`)
          .send({
            text: `Session ${i} Transcript ${j}`,
            isFinal: true,
            confidence: 0.95,
          });
        expect(transcriptResponse.status).toBe(201);
      }

      const endResponse = await request(app).post(`/api/sessions/${sessionId}/end`);
      expect(endResponse.status).toBe(200);
      expect(endResponse.body.status).toBe('ended');
    }

    const statsResponse = await request(app).get('/api/stats');
    expect(statsResponse.body.totalTranscripts).toBeGreaterThanOrEqual(iterations * 3);
  });
});
