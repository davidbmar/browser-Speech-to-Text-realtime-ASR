import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { ArrowLeft, Radio, Zap, Code, ArrowRight, Bot, MessageSquare, Volume2, Mic, Brain } from "lucide-react";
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
            Build a Voice Agent
          </h1>
          <p className="text-muted-foreground text-lg">
            Create a conversational AI robot that listens, thinks, and speaks back.
          </p>
        </div>

        <section className="mb-10">
          <div className="flex items-center gap-2 mb-4">
            <Bot className="h-5 w-5 text-primary" />
            <h2 className="text-2xl font-semibold">Voice Agent Architecture</h2>
          </div>

          <Card className="mb-6">
            <CardContent className="pt-6">
              <div className="bg-muted p-4 rounded-md text-center font-mono text-sm">
                <div className="flex items-center justify-center gap-2 flex-wrap">
                  <Badge variant="secondary" className="gap-1"><Mic className="h-3 w-3" /> User Speaks</Badge>
                  <span>→</span>
                  <Badge variant="secondary" className="gap-1"><Code className="h-3 w-3" /> ASR (This API)</Badge>
                  <span>→</span>
                  <Badge variant="secondary" className="gap-1"><Brain className="h-3 w-3" /> LLM (GPT/Claude)</Badge>
                  <span>→</span>
                  <Badge variant="secondary" className="gap-1"><Volume2 className="h-3 w-3" /> TTS (ElevenLabs)</Badge>
                  <span>→</span>
                  <Badge variant="secondary" className="gap-1"><MessageSquare className="h-3 w-3" /> Agent Speaks</Badge>
                </div>
              </div>
            </CardContent>
          </Card>
        </section>

        <section className="mb-10">
          <div className="flex items-center gap-2 mb-4">
            <Mic className="h-5 w-5 text-primary" />
            <h2 className="text-2xl font-semibold">Step 1: Capture User Speech</h2>
          </div>

          <Card>
            <CardHeader>
              <CardTitle className="text-lg">Listen for Voice Input</CardTitle>
              <CardDescription>
                Use the ASR API to convert user speech to text
              </CardDescription>
            </CardHeader>
            <CardContent>
              <pre className="bg-muted p-4 rounded-md overflow-x-auto text-sm font-mono">
                <code>{`class VoiceAgent {
  constructor() {
    this.recognition = new (window.SpeechRecognition || 
      window.webkitSpeechRecognition)();
    this.recognition.continuous = false; // Stop after one phrase
    this.recognition.interimResults = false;
    this.recognition.lang = 'en-US';
    this.isListening = false;
    this.sessionId = null;
  }

  async startSession() {
    // Create ASR session on server
    const res = await fetch('/api/sessions', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ language: 'en-US', sampleRate: 16000 })
    });
    const session = await res.json();
    this.sessionId = session.id;
    return session;
  }

  listen() {
    return new Promise((resolve, reject) => {
      this.recognition.onresult = async (event) => {
        const transcript = event.results[0][0].transcript;
        const confidence = event.results[0][0].confidence;
        
        // Save transcript to server
        await fetch(\`/api/sessions/\${this.sessionId}/transcripts\`, {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ 
            text: transcript, 
            confidence, 
            isFinal: true 
          })
        });
        
        resolve(transcript);
      };
      
      this.recognition.onerror = (event) => reject(event.error);
      this.recognition.start();
    });
  }
}`}</code>
              </pre>
            </CardContent>
          </Card>
        </section>

        <section className="mb-10">
          <div className="flex items-center gap-2 mb-4">
            <Brain className="h-5 w-5 text-primary" />
            <h2 className="text-2xl font-semibold">Step 2: Send to LLM</h2>
          </div>

          <Card>
            <CardHeader>
              <CardTitle className="text-lg">Get AI Response</CardTitle>
              <CardDescription>
                Send the transcript to an LLM (OpenAI, Claude, etc.) for a response
              </CardDescription>
            </CardHeader>
            <CardContent>
              <pre className="bg-muted p-4 rounded-md overflow-x-auto text-sm font-mono">
                <code>{`// Server-side endpoint: server/routes.ts
import OpenAI from 'openai';

const openai = new OpenAI({ apiKey: process.env.OPENAI_API_KEY });

// Conversation history per session
const conversations = new Map();

app.post('/api/sessions/:id/chat', async (req, res) => {
  const { text } = req.body;
  const sessionId = req.params.id;
  
  // Get or create conversation history
  if (!conversations.has(sessionId)) {
    conversations.set(sessionId, [
      { role: 'system', content: 'You are a helpful voice assistant. Keep responses brief and conversational.' }
    ]);
  }
  
  const messages = conversations.get(sessionId);
  messages.push({ role: 'user', content: text });
  
  // Get LLM response
  const completion = await openai.chat.completions.create({
    model: 'gpt-4o-mini',
    messages: messages,
    max_tokens: 150 // Keep responses short for voice
  });
  
  const reply = completion.choices[0].message.content;
  messages.push({ role: 'assistant', content: reply });
  
  res.json({ reply });
});

// Client-side usage
async function getAgentResponse(userText) {
  const res = await fetch(\`/api/sessions/\${sessionId}/chat\`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ text: userText })
  });
  const data = await res.json();
  return data.reply;
}`}</code>
              </pre>
            </CardContent>
          </Card>
        </section>

        <section className="mb-10">
          <div className="flex items-center gap-2 mb-4">
            <Volume2 className="h-5 w-5 text-primary" />
            <h2 className="text-2xl font-semibold">Step 3: Speak the Response</h2>
          </div>

          <Card className="mb-4">
            <CardHeader>
              <CardTitle className="text-lg">Browser TTS (Free)</CardTitle>
              <CardDescription>
                Use the built-in Web Speech API for text-to-speech
              </CardDescription>
            </CardHeader>
            <CardContent>
              <pre className="bg-muted p-4 rounded-md overflow-x-auto text-sm font-mono">
                <code>{`class VoiceAgent {
  // ... previous code ...

  speak(text) {
    return new Promise((resolve) => {
      const utterance = new SpeechSynthesisUtterance(text);
      utterance.rate = 1.0;
      utterance.pitch = 1.0;
      utterance.voice = speechSynthesis.getVoices()
        .find(v => v.lang.startsWith('en')) || null;
      
      utterance.onend = () => resolve();
      speechSynthesis.speak(utterance);
    });
  }
}`}</code>
              </pre>
            </CardContent>
          </Card>

          <Card>
            <CardHeader>
              <CardTitle className="text-lg">ElevenLabs TTS (Premium Voice)</CardTitle>
              <CardDescription>
                Use ElevenLabs for natural-sounding AI voices
              </CardDescription>
            </CardHeader>
            <CardContent>
              <pre className="bg-muted p-4 rounded-md overflow-x-auto text-sm font-mono">
                <code>{`// Server-side: server/routes.ts
app.post('/api/tts', async (req, res) => {
  const { text, voiceId = 'EXAVITQu4vr4xnSDxMaL' } = req.body;
  
  const response = await fetch(
    \`https://api.elevenlabs.io/v1/text-to-speech/\${voiceId}\`,
    {
      method: 'POST',
      headers: {
        'xi-api-key': process.env.ELEVENLABS_API_KEY,
        'Content-Type': 'application/json'
      },
      body: JSON.stringify({
        text: text,
        model_id: 'eleven_monolingual_v1',
        voice_settings: { stability: 0.5, similarity_boost: 0.75 }
      })
    }
  );
  
  const audioBuffer = await response.arrayBuffer();
  res.set('Content-Type', 'audio/mpeg');
  res.send(Buffer.from(audioBuffer));
});

// Client-side usage
async function speakWithElevenLabs(text) {
  const res = await fetch('/api/tts', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ text })
  });
  
  const audioBlob = await res.blob();
  const audioUrl = URL.createObjectURL(audioBlob);
  const audio = new Audio(audioUrl);
  
  return new Promise((resolve) => {
    audio.onended = () => {
      URL.revokeObjectURL(audioUrl);
      resolve();
    };
    audio.play();
  });
}`}</code>
              </pre>
            </CardContent>
          </Card>
        </section>

        <section className="mb-10">
          <div className="flex items-center gap-2 mb-4">
            <Bot className="h-5 w-5 text-primary" />
            <h2 className="text-2xl font-semibold">Complete Voice Agent</h2>
          </div>

          <Card>
            <CardHeader>
              <CardTitle className="text-lg">Full Conversation Loop</CardTitle>
              <CardDescription>
                Put it all together: listen → think → speak → repeat
              </CardDescription>
            </CardHeader>
            <CardContent>
              <pre className="bg-muted p-4 rounded-md overflow-x-auto text-sm font-mono">
                <code>{`class VoiceAgent {
  constructor() {
    this.recognition = new (window.SpeechRecognition || 
      window.webkitSpeechRecognition)();
    this.recognition.continuous = false;
    this.recognition.interimResults = false;
    this.sessionId = null;
    this.isRunning = false;
  }

  async start() {
    // Create session
    const res = await fetch('/api/sessions', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ language: 'en-US', sampleRate: 16000 })
    });
    this.sessionId = (await res.json()).id;
    this.isRunning = true;
    
    // Greet the user
    await this.speak("Hello! I'm your voice assistant. How can I help?");
    
    // Start conversation loop
    this.conversationLoop();
  }

  async conversationLoop() {
    while (this.isRunning) {
      try {
        // 1. Listen for user input
        console.log('Listening...');
        const userText = await this.listen();
        console.log('User said:', userText);
        
        // Check for exit commands
        if (userText.toLowerCase().includes('goodbye')) {
          await this.speak("Goodbye! Have a great day!");
          this.stop();
          break;
        }
        
        // 2. Get AI response
        console.log('Thinking...');
        const response = await this.getResponse(userText);
        console.log('Agent says:', response);
        
        // 3. Speak the response
        await this.speak(response);
        
      } catch (error) {
        console.error('Error:', error);
        await this.speak("Sorry, I didn't catch that. Could you repeat?");
      }
    }
  }

  listen() {
    return new Promise((resolve, reject) => {
      this.recognition.onresult = (e) => resolve(e.results[0][0].transcript);
      this.recognition.onerror = (e) => reject(e.error);
      this.recognition.start();
    });
  }

  async getResponse(text) {
    const res = await fetch(\`/api/sessions/\${this.sessionId}/chat\`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ text })
    });
    return (await res.json()).reply;
  }

  speak(text) {
    return new Promise((resolve) => {
      const utterance = new SpeechSynthesisUtterance(text);
      utterance.onend = () => resolve();
      speechSynthesis.speak(utterance);
    });
  }

  stop() {
    this.isRunning = false;
    this.recognition.stop();
  }
}

// Usage
const agent = new VoiceAgent();
document.getElementById('start-btn').onclick = () => agent.start();
document.getElementById('stop-btn').onclick = () => agent.stop();`}</code>
              </pre>
            </CardContent>
          </Card>
        </section>

        <Card className="bg-primary/5 border-primary/20">
          <CardHeader>
            <CardTitle>Ready to Build Your Agent?</CardTitle>
            <CardDescription>
              Start with the ASR demo, then add the LLM and TTS layers.
            </CardDescription>
          </CardHeader>
          <CardContent>
            <div className="flex flex-col sm:flex-row gap-3">
              <Link href="/">
                <Button className="gap-2 w-full sm:w-auto" data-testid="button-try-demo">
                  Try the ASR Demo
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
