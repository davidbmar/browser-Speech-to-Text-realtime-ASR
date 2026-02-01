# VoiceStream ASR

![UI Screenshot](UI.png)

A production-ready real-time Automatic Speech Recognition (ASR) service for building voice-enabled applications. Use this as a foundation for voice assistants, transcription tools, or conversational AI agents.

![License](https://img.shields.io/badge/license-MIT-blue.svg)
![Node](https://img.shields.io/badge/node-20%2B-green.svg)
![TypeScript](https://img.shields.io/badge/typescript-5.6-blue.svg)

## Features

- **Real-Time Transcription** - Live speech-to-text with partial and final transcripts
- **Confidence Scores** - Each transcript includes accuracy confidence ratings
- **Session Management** - Create, track, and manage multiple ASR sessions
- **WebSocket Streaming** - Real-time updates via WebSocket connections
- **REST API** - Full REST API for integration with any application
- **Modern UI** - Professional dark/light theme dashboard built with React
- **Zero Cloud Dependencies** - Uses browser's Web Speech API (no API keys required)
- **Developer Documentation** - Built-in guides for integrating into your own apps

## Quick Start

```bash
# Clone the repository
git clone https://github.com/yourusername/voicestream-asr.git
cd voicestream-asr

# Install dependencies
npm install

# Start development server
npm run dev
```

Open `http://localhost:5000` in Chrome (recommended for best speech recognition support).

## Production Deployment

```bash
# Build for production
npm run build

# Start production server
npm start
```

### Docker

```bash
# Build and run with Docker
docker build -t voicestream-asr .
docker run -p 5000:5000 voicestream-asr

# Or use Docker Compose
docker-compose up -d
```

See [DEPLOYMENT.md](DEPLOYMENT.md) for detailed EC2 and cloud deployment instructions.

## Architecture

```
┌─────────────────────────────────────────────────────────────────┐
│                         Browser                                  │
│  ┌──────────────┐    ┌──────────────┐    ┌──────────────┐      │
│  │   Microphone │ -> │ Web Speech   │ -> │   React UI   │      │
│  │              │    │     API      │    │              │      │
│  └──────────────┘    └──────────────┘    └──────────────┘      │
└─────────────────────────────────────────────────────────────────┘
                              │
                              ▼
┌─────────────────────────────────────────────────────────────────┐
│                      Express Server                              │
│  ┌──────────────┐    ┌──────────────┐    ┌──────────────┐      │
│  │   REST API   │    │  WebSocket   │    │   Storage    │      │
│  │   /api/*     │    │     /ws      │    │  (In-Memory) │      │
│  └──────────────┘    └──────────────┘    └──────────────┘      │
└─────────────────────────────────────────────────────────────────┘
```

## API Reference

### REST Endpoints

| Method | Endpoint | Description |
|--------|----------|-------------|
| `POST` | `/api/sessions` | Create a new ASR session |
| `GET` | `/api/sessions` | List all sessions |
| `GET` | `/api/sessions/:id` | Get session details |
| `POST` | `/api/sessions/:id/end` | End a session |
| `GET` | `/api/sessions/:id/transcripts` | Get session transcripts |
| `POST` | `/api/sessions/:id/transcripts` | Add a transcript |
| `GET` | `/api/stats` | Get dashboard statistics |

### WebSocket

Connect to `/ws?sessionId={id}&type=transcript` to receive real-time transcript updates.

### Example: Create Session

```javascript
const response = await fetch('/api/sessions', {
  method: 'POST',
  headers: { 'Content-Type': 'application/json' },
  body: JSON.stringify({
    language: 'en-US',
    sampleRate: 16000
  })
});
const session = await response.json();
console.log('Session ID:', session.id);
```

### Example: Add Transcript

```javascript
await fetch(`/api/sessions/${sessionId}/transcripts`, {
  method: 'POST',
  headers: { 'Content-Type': 'application/json' },
  body: JSON.stringify({
    text: 'Hello world',
    confidence: 0.95,
    isFinal: true
  })
});
```

## Building a Voice Agent

This project is designed as the "ears" layer for conversational AI. Here's how to build a complete voice agent:

```
User Speaks → ASR (This Project) → LLM (GPT/Claude) → TTS (ElevenLabs) → Agent Speaks
```

### Basic Voice Agent

```javascript
class VoiceAgent {
  constructor() {
    this.recognition = new (window.SpeechRecognition || 
      window.webkitSpeechRecognition)();
    this.recognition.continuous = false;
    this.recognition.interimResults = false;
    this.sessionId = null;
  }

  async start() {
    // Create ASR session
    const res = await fetch('/api/sessions', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ language: 'en-US', sampleRate: 16000 })
    });
    this.sessionId = (await res.json()).id;
    
    // Start conversation loop
    while (true) {
      const userText = await this.listen();
      const response = await this.getAIResponse(userText);
      await this.speak(response);
    }
  }

  listen() {
    return new Promise((resolve) => {
      this.recognition.onresult = (e) => resolve(e.results[0][0].transcript);
      this.recognition.start();
    });
  }

  async getAIResponse(text) {
    // Send to your LLM endpoint
    const res = await fetch('/api/chat', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ text })
    });
    return (await res.json()).reply;
  }

  speak(text) {
    return new Promise((resolve) => {
      const utterance = new SpeechSynthesisUtterance(text);
      utterance.onend = resolve;
      speechSynthesis.speak(utterance);
    });
  }
}
```

See the in-app Examples page for complete integration patterns including LLM and TTS setup.

## Project Structure

```
voicestream-asr/
├── client/                  # React frontend
│   └── src/
│       ├── components/      # Reusable UI components
│       │   ├── live-transcription.tsx
│       │   ├── transcript-display.tsx
│       │   └── waveform-visualizer.tsx
│       └── pages/           # Application pages
│           ├── dashboard.tsx
│           ├── getting-started.tsx
│           ├── examples.tsx
│           └── docs.tsx
├── server/                  # Express backend
│   ├── index.ts            # Server entry point
│   ├── routes.ts           # API routes & WebSocket
│   └── storage.ts          # In-memory storage
├── shared/                  # Shared types
│   └── schema.ts           # TypeScript types & Zod schemas
├── Dockerfile              # Docker deployment
├── docker-compose.yml      # Docker Compose
└── DEPLOYMENT.md           # Deployment guide
```

## Customization

### Storage

Replace in-memory storage with your database:

```typescript
// server/storage.ts
export class PostgresStorage implements IStorage {
  async createSession(data) { /* ... */ }
  async getSession(id) { /* ... */ }
  async addTranscript(data) { /* ... */ }
}
```

### Speech Recognition

Swap browser speech with cloud ASR (Whisper, Deepgram, AssemblyAI):

```typescript
// Add endpoint in server/routes.ts
app.post('/api/transcribe', async (req, res) => {
  const transcription = await openai.audio.transcriptions.create({
    file: req.file,
    model: 'whisper-1'
  });
  res.json({ text: transcription.text });
});
```

### Styling

Customize the theme in `client/src/index.css` using CSS variables.

## Tech Stack

- **Frontend**: React, TypeScript, TanStack Query, Tailwind CSS, shadcn/ui
- **Backend**: Express.js, WebSocket (ws)
- **Validation**: Zod
- **Build**: Vite, esbuild

## Browser Support

The Web Speech API works best in:
- Google Chrome (recommended)
- Microsoft Edge
- Safari (limited support)

Firefox does not support the Web Speech API.

## License

MIT License - feel free to use this in your own projects.

## Contributing

Contributions are welcome! Please open an issue or submit a pull request.

---

Built with Replit Agent
