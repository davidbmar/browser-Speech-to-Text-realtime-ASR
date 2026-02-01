import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { ArrowLeft, Radio, Zap, Code, ArrowRight, Database, Globe, Webhook, Layers } from "lucide-react";
import { Link } from "wouter";
import { ThemeToggle } from "@/components/theme-toggle";

export default function ExamplesPage() {
  return (
    <div className="min-h-screen bg-background">
      <header className="sticky top-0 z-50 border-b bg-background/95 backdrop-blur supports-[backdrop-filter]:bg-background/60">
        <div className="container flex h-14 items-center justify-between gap-4 px-4">
          <div className="flex items-center gap-3">
            <Link href="/">
              <Button variant="ghost" size="sm" className="gap-2" data-testid="button-back-dashboard">
                <ArrowLeft className="h-4 w-4" />
                Back to Dashboard
              </Button>
            </Link>
          </div>

          <div className="flex items-center gap-2">
            <div className="flex items-center gap-2">
              <Radio className="h-5 w-5 text-primary" />
              <span className="font-semibold hidden sm:block">VoiceStream ASR</span>
            </div>
            <Badge variant="secondary" className="hidden md:flex gap-1 text-xs">
              <Zap className="h-3 w-3" />
              Phase 1
            </Badge>
            <ThemeToggle />
          </div>
        </div>
      </header>

      <main className="container px-4 py-8 max-w-4xl">
        <div className="space-y-2 mb-8">
          <Badge variant="outline" className="mb-2">Developer Examples</Badge>
          <h1 className="text-3xl font-bold tracking-tight">
            Integration Examples
          </h1>
          <p className="text-muted-foreground text-lg">
            Copy-paste code examples for common integration patterns.
          </p>
        </div>

        <section className="mb-10">
          <div className="flex items-center gap-2 mb-4">
            <Globe className="h-5 w-5 text-primary" />
            <h2 className="text-2xl font-semibold">Basic Integration</h2>
          </div>

          <Card className="mb-4">
            <CardHeader>
              <CardTitle className="text-lg">Vanilla JavaScript</CardTitle>
              <CardDescription>
                Integrate ASR into any web page without React
              </CardDescription>
            </CardHeader>
            <CardContent>
              <pre className="bg-muted p-4 rounded-md overflow-x-auto text-sm font-mono">
                <code>{`<script>
// Initialize speech recognition
const recognition = new (window.SpeechRecognition || 
  window.webkitSpeechRecognition)();
recognition.continuous = true;
recognition.interimResults = true;
recognition.lang = 'en-US';

// Create session on your server
async function startSession() {
  const res = await fetch('/api/sessions', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ language: 'en-US', sampleRate: 16000 })
  });
  return res.json();
}

// Handle results
recognition.onresult = async (event) => {
  const result = event.results[event.results.length - 1];
  const transcript = result[0].transcript;
  const isFinal = result.isFinal;
  
  // Save to server
  await fetch(\`/api/sessions/\${sessionId}/transcripts\`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({
      text: transcript,
      confidence: result[0].confidence,
      isFinal: isFinal
    })
  });
  
  // Update UI
  document.getElementById('output').textContent = transcript;
};

// Start
let sessionId;
startSession().then(session => {
  sessionId = session.id;
  recognition.start();
});
</script>`}</code>
              </pre>
            </CardContent>
          </Card>

          <Card>
            <CardHeader>
              <CardTitle className="text-lg">React Hook</CardTitle>
              <CardDescription>
                Custom hook for speech recognition in React apps
              </CardDescription>
            </CardHeader>
            <CardContent>
              <pre className="bg-muted p-4 rounded-md overflow-x-auto text-sm font-mono">
                <code>{`import { useState, useCallback, useRef, useEffect } from 'react';

export function useSpeechRecognition() {
  const [isListening, setIsListening] = useState(false);
  const [transcript, setTranscript] = useState('');
  const [transcripts, setTranscripts] = useState([]);
  const recognitionRef = useRef(null);

  useEffect(() => {
    const SpeechRecognition = window.SpeechRecognition || 
      window.webkitSpeechRecognition;
    if (!SpeechRecognition) return;

    recognitionRef.current = new SpeechRecognition();
    recognitionRef.current.continuous = true;
    recognitionRef.current.interimResults = true;

    recognitionRef.current.onresult = (event) => {
      const result = event.results[event.results.length - 1];
      setTranscript(result[0].transcript);
      
      if (result.isFinal) {
        setTranscripts(prev => [...prev, {
          text: result[0].transcript,
          confidence: result[0].confidence,
          isFinal: true
        }]);
      }
    };

    return () => recognitionRef.current?.stop();
  }, []);

  const start = useCallback(() => {
    recognitionRef.current?.start();
    setIsListening(true);
  }, []);

  const stop = useCallback(() => {
    recognitionRef.current?.stop();
    setIsListening(false);
  }, []);

  return { isListening, transcript, transcripts, start, stop };
}

// Usage:
function MyComponent() {
  const { isListening, transcript, start, stop } = useSpeechRecognition();
  
  return (
    <div>
      <button onClick={isListening ? stop : start}>
        {isListening ? 'Stop' : 'Start'}
      </button>
      <p>{transcript}</p>
    </div>
  );
}`}</code>
              </pre>
            </CardContent>
          </Card>
        </section>

        <section className="mb-10">
          <div className="flex items-center gap-2 mb-4">
            <Database className="h-5 w-5 text-primary" />
            <h2 className="text-2xl font-semibold">Backend Integration</h2>
          </div>

          <Card className="mb-4">
            <CardHeader>
              <CardTitle className="text-lg">PostgreSQL Storage</CardTitle>
              <CardDescription>
                Replace in-memory storage with PostgreSQL
              </CardDescription>
            </CardHeader>
            <CardContent>
              <pre className="bg-muted p-4 rounded-md overflow-x-auto text-sm font-mono">
                <code>{`// server/storage.ts
import { drizzle } from 'drizzle-orm/node-postgres';
import { Pool } from 'pg';
import { sessions, transcripts } from './schema';

const pool = new Pool({ connectionString: process.env.DATABASE_URL });
const db = drizzle(pool);

export class PostgresStorage implements IStorage {
  async createSession(data: InsertSession): Promise<Session> {
    const [session] = await db.insert(sessions)
      .values(data)
      .returning();
    return session;
  }

  async getSession(id: string): Promise<Session | undefined> {
    const [session] = await db.select()
      .from(sessions)
      .where(eq(sessions.id, id));
    return session;
  }

  async addTranscript(data: InsertTranscript): Promise<Transcript> {
    const [transcript] = await db.insert(transcripts)
      .values(data)
      .returning();
    return transcript;
  }

  async getTranscripts(sessionId: string): Promise<Transcript[]> {
    return db.select()
      .from(transcripts)
      .where(eq(transcripts.sessionId, sessionId))
      .orderBy(transcripts.timestamp);
  }
}`}</code>
              </pre>
            </CardContent>
          </Card>

          <Card>
            <CardHeader>
              <CardTitle className="text-lg">WebSocket Real-Time Updates</CardTitle>
              <CardDescription>
                Stream transcripts to connected clients in real-time
              </CardDescription>
            </CardHeader>
            <CardContent>
              <pre className="bg-muted p-4 rounded-md overflow-x-auto text-sm font-mono">
                <code>{`// Client-side WebSocket connection
const ws = new WebSocket(
  \`wss://\${location.host}/ws?sessionId=\${sessionId}&type=transcript\`
);

ws.onmessage = (event) => {
  const transcript = JSON.parse(event.data);
  console.log('New transcript:', transcript.text);
  
  // Update your UI
  appendTranscript(transcript);
};

ws.onclose = () => {
  console.log('Connection closed');
};

// Server-side: broadcast to all clients
// In server/routes.ts
wss.on('connection', (ws, req) => {
  const sessionId = new URL(req.url, 'http://localhost').searchParams.get('sessionId');
  
  // Store connection by session
  if (!clients.has(sessionId)) {
    clients.set(sessionId, new Set());
  }
  clients.get(sessionId).add(ws);
  
  ws.on('close', () => {
    clients.get(sessionId)?.delete(ws);
  });
});

// Broadcast new transcript
function broadcastTranscript(sessionId, transcript) {
  clients.get(sessionId)?.forEach(client => {
    if (client.readyState === WebSocket.OPEN) {
      client.send(JSON.stringify(transcript));
    }
  });
}`}</code>
              </pre>
            </CardContent>
          </Card>
        </section>

        <section className="mb-10">
          <div className="flex items-center gap-2 mb-4">
            <Layers className="h-5 w-5 text-primary" />
            <h2 className="text-2xl font-semibold">Advanced Patterns</h2>
          </div>

          <Card className="mb-4">
            <CardHeader>
              <CardTitle className="text-lg">Cloud ASR Integration (Whisper)</CardTitle>
              <CardDescription>
                Replace browser speech with OpenAI Whisper for better accuracy
              </CardDescription>
            </CardHeader>
            <CardContent>
              <pre className="bg-muted p-4 rounded-md overflow-x-auto text-sm font-mono">
                <code>{`// server/routes.ts - Add Whisper endpoint
import OpenAI from 'openai';

const openai = new OpenAI({ apiKey: process.env.OPENAI_API_KEY });

app.post('/api/transcribe', upload.single('audio'), async (req, res) => {
  const transcription = await openai.audio.transcriptions.create({
    file: fs.createReadStream(req.file.path),
    model: 'whisper-1',
    language: 'en',
    response_format: 'verbose_json'
  });
  
  // Save to session
  const transcript = await storage.addTranscript({
    sessionId: req.body.sessionId,
    text: transcription.text,
    confidence: 1.0,
    isFinal: true
  });
  
  res.json(transcript);
});`}</code>
              </pre>
            </CardContent>
          </Card>

          <Card>
            <CardHeader>
              <CardTitle className="text-lg">Webhook Notifications</CardTitle>
              <CardDescription>
                Send transcript updates to external services
              </CardDescription>
            </CardHeader>
            <CardContent>
              <pre className="bg-muted p-4 rounded-md overflow-x-auto text-sm font-mono">
                <code>{`// server/routes.ts - Add webhook support
async function notifyWebhook(session, transcript) {
  if (!session.webhookUrl) return;
  
  try {
    await fetch(session.webhookUrl, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'X-Signature': generateSignature(transcript, session.webhookSecret)
      },
      body: JSON.stringify({
        event: 'transcript.created',
        sessionId: session.id,
        transcript: transcript
      })
    });
  } catch (error) {
    console.error('Webhook failed:', error);
  }
}

// Call after saving transcript
app.post('/api/sessions/:id/transcripts', async (req, res) => {
  const transcript = await storage.addTranscript({...});
  const session = await storage.getSession(req.params.id);
  
  await notifyWebhook(session, transcript);
  
  res.json(transcript);
});`}</code>
              </pre>
            </CardContent>
          </Card>
        </section>

        <Card className="bg-primary/5 border-primary/20">
          <CardHeader>
            <CardTitle>Need More Help?</CardTitle>
            <CardDescription>
              Check the API reference for complete endpoint documentation.
            </CardDescription>
          </CardHeader>
          <CardContent>
            <div className="flex flex-col sm:flex-row gap-3">
              <Link href="/">
                <Button className="gap-2 w-full sm:w-auto" data-testid="button-try-demo">
                  Try the Demo
                  <ArrowRight className="h-4 w-4" />
                </Button>
              </Link>
              <Link href="/docs">
                <Button variant="outline" className="gap-2 w-full sm:w-auto" data-testid="button-api-docs">
                  API Reference
                  <ArrowRight className="h-4 w-4" />
                </Button>
              </Link>
            </div>
          </CardContent>
        </Card>
      </main>
    </div>
  );
}
