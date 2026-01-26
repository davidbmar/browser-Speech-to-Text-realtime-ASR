import type { Express } from "express";
import { createServer, type Server } from "http";
import { WebSocketServer, WebSocket } from "ws";
import { storage } from "./storage";
import { z } from "zod";

// Request body validation schemas
const createSessionBodySchema = z.object({
  audioFormat: z.object({
    sampleRate: z.number().default(16000),
    channels: z.number().default(1),
    encoding: z.string().default("linear16"),
  }).optional(),
  metadata: z.record(z.string()).optional(),
});

const createTranscriptBodySchema = z.object({
  text: z.string().min(1),
  isFinal: z.boolean().default(true),
  confidence: z.number().min(0).max(1).optional(),
  startTime: z.number().optional(),
  endTime: z.number().optional(),
});

interface SessionConnection {
  sessionId: string;
  audioSocket?: WebSocket;
  transcriptSocket?: WebSocket;
}

const connections = new Map<string, SessionConnection>();

export async function registerRoutes(
  httpServer: Server,
  app: Express
): Promise<Server> {
  // WebSocket server for audio and transcript streaming
  const wss = new WebSocketServer({ server: httpServer, path: "/ws" });

  wss.on("connection", (ws, req) => {
    const url = new URL(req.url || "", `http://${req.headers.host}`);
    const sessionId = url.searchParams.get("sessionId");
    const type = url.searchParams.get("type"); // "audio" or "transcript"

    if (!sessionId) {
      ws.close(1008, "Session ID required");
      return;
    }

    console.log(`WebSocket connection: session=${sessionId}, type=${type}`);

    let connection = connections.get(sessionId);
    if (!connection) {
      connection = { sessionId };
      connections.set(sessionId, connection);
    }

    if (type === "audio") {
      connection.audioSocket = ws;
    } else if (type === "transcript") {
      connection.transcriptSocket = ws;
    }

    ws.on("message", async (data) => {
      try {
        const message = JSON.parse(data.toString());
        
        if (message.type === "audio") {
          // Process audio data (in real implementation, this would go to ASR)
          console.log(`Received audio chunk for session ${sessionId}`);
        }
        
        if (message.type === "transcript") {
          // Store transcript
          const transcript = await storage.createTranscript({
            sessionId,
            text: message.text,
            type: message.isFinal ? "final" : "partial",
            confidence: message.confidence,
          });
          
          // Broadcast to transcript listeners
          const conn = connections.get(sessionId);
          if (conn?.transcriptSocket?.readyState === WebSocket.OPEN) {
            conn.transcriptSocket.send(JSON.stringify({
              messageType: "transcript",
              ...transcript,
            }));
          }
        }
      } catch (err) {
        console.error("WebSocket message error:", err);
      }
    });

    ws.on("close", () => {
      console.log(`WebSocket closed: session=${sessionId}, type=${type}`);
      const conn = connections.get(sessionId);
      if (conn) {
        if (type === "audio") conn.audioSocket = undefined;
        if (type === "transcript") conn.transcriptSocket = undefined;
        
        // Clean up if both sockets are closed
        if (!conn.audioSocket && !conn.transcriptSocket) {
          connections.delete(sessionId);
        }
      }
    });

    ws.on("error", (err) => {
      console.error(`WebSocket error: session=${sessionId}`, err);
    });

    // Send connection confirmation
    ws.send(JSON.stringify({
      type: "connected",
      sessionId,
      socketType: type,
    }));
  });

  // REST API Routes
  
  // Get stats
  app.get("/api/stats", async (req, res) => {
    try {
      const stats = await storage.getStats();
      res.json(stats);
    } catch (err) {
      console.error("Error getting stats:", err);
      res.status(500).json({ error: "Failed to get stats" });
    }
  });

  // List all sessions
  app.get("/api/sessions", async (req, res) => {
    try {
      const sessions = await storage.getSessions();
      res.json(sessions);
    } catch (err) {
      console.error("Error getting sessions:", err);
      res.status(500).json({ error: "Failed to get sessions" });
    }
  });

  // Get single session
  app.get("/api/sessions/:id", async (req, res) => {
    try {
      const session = await storage.getSession(req.params.id);
      if (!session) {
        return res.status(404).json({ error: "Session not found" });
      }
      res.json(session);
    } catch (err) {
      console.error("Error getting session:", err);
      res.status(500).json({ error: "Failed to get session" });
    }
  });

  // Create new session
  app.post("/api/sessions", async (req, res) => {
    try {
      const parseResult = createSessionBodySchema.safeParse(req.body);
      if (!parseResult.success) {
        return res.status(400).json({ 
          error: "Invalid request body",
          details: parseResult.error.issues 
        });
      }

      const session = await storage.createSession(parseResult.data);
      
      // Update to streaming status
      await storage.updateSession(session.id, { status: "streaming" });
      
      const wsUrl = `${req.protocol === "https" ? "wss" : "ws"}://${req.get("host")}/ws`;
      
      res.json({
        ...session,
        status: "streaming",
        websocketUrl: wsUrl,
        audioUrl: `${wsUrl}?sessionId=${session.id}&type=audio`,
        transcriptUrl: `${wsUrl}?sessionId=${session.id}&type=transcript`,
      });
    } catch (err) {
      console.error("Error creating session:", err);
      res.status(500).json({ error: "Failed to create session" });
    }
  });

  // End session
  app.post("/api/sessions/:id/end", async (req, res) => {
    try {
      const session = await storage.endSession(req.params.id);
      if (!session) {
        return res.status(404).json({ error: "Session not found" });
      }
      
      // Close WebSocket connections for this session
      const conn = connections.get(req.params.id);
      if (conn) {
        if (conn.audioSocket?.readyState === WebSocket.OPEN) {
          conn.audioSocket.close(1000, "Session ended");
        }
        if (conn.transcriptSocket?.readyState === WebSocket.OPEN) {
          conn.transcriptSocket.close(1000, "Session ended");
        }
        connections.delete(req.params.id);
      }
      
      res.json(session);
    } catch (err) {
      console.error("Error ending session:", err);
      res.status(500).json({ error: "Failed to end session" });
    }
  });

  // Get transcripts for a session
  app.get("/api/sessions/:id/transcripts", async (req, res) => {
    try {
      const transcripts = await storage.getTranscripts(req.params.id);
      res.json(transcripts);
    } catch (err) {
      console.error("Error getting transcripts:", err);
      res.status(500).json({ error: "Failed to get transcripts" });
    }
  });

  // Add transcript to session
  app.post("/api/sessions/:id/transcripts", async (req, res) => {
    try {
      const session = await storage.getSession(req.params.id);
      if (!session) {
        return res.status(404).json({ error: "Session not found" });
      }

      const parseResult = createTranscriptBodySchema.safeParse(req.body);
      if (!parseResult.success) {
        return res.status(400).json({ 
          error: "Invalid request body",
          details: parseResult.error.issues 
        });
      }

      const { text, isFinal, confidence, startTime, endTime } = parseResult.data;

      const transcript = await storage.createTranscript({
        sessionId: req.params.id,
        text,
        type: isFinal ? "final" : "partial",
        confidence,
        startTime,
        endTime,
      });
      
      // Broadcast to WebSocket listeners
      const conn = connections.get(req.params.id);
      if (conn?.transcriptSocket?.readyState === WebSocket.OPEN) {
        conn.transcriptSocket.send(JSON.stringify({
          messageType: "transcript",
          ...transcript,
        }));
      }

      res.json(transcript);
    } catch (err) {
      console.error("Error creating transcript:", err);
      res.status(500).json({ error: "Failed to create transcript" });
    }
  });

  return httpServer;
}
