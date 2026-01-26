# VoiceStream ASR - Real-Time Speech Recognition Service

## Overview
A production-ready real-time Automatic Speech Recognition (ASR) service demo that demonstrates low-latency streaming transcription. This is Phase 1 of a voice AI infrastructure project, focusing on the "ears" layer for conversational AI applications.

## Current State
- **Phase 1 Complete**: Real-time ASR service with WebSocket support
- **Frontend**: Professional dark-themed dashboard with live transcription
- **Backend**: Express server with REST API and WebSocket endpoints
- **Storage**: In-memory session and transcript management

## Project Architecture

```
[ Browser Audio ] → [ Speech Recognition API ] → [ REST API ] → [ Storage ]
                                                       ↓
                                              [ WebSocket Streaming ]
```

## Tech Stack
- **Frontend**: React + TypeScript, TanStack Query, Tailwind CSS, Shadcn UI
- **Backend**: Express.js, WebSocket (ws library)
- **Validation**: Zod schemas
- **Storage**: In-memory (MemStorage class)

## Key Features
1. **Live Transcription**: Browser-based speech recognition with real-time display
2. **Session Management**: Create, track, and end ASR sessions
3. **Transcript Storage**: Partial and final transcripts with confidence scores
4. **Stats Dashboard**: Active sessions, total transcripts, latency metrics
5. **API Documentation**: Visual display of REST and WebSocket endpoints
6. **Theme Support**: Dark/light mode toggle

## API Endpoints

### REST API
- `POST /api/sessions` - Create new ASR session
- `GET /api/sessions` - List all sessions
- `GET /api/sessions/:id` - Get session details
- `POST /api/sessions/:id/end` - End session
- `GET /api/sessions/:id/transcripts` - Get session transcripts
- `POST /api/sessions/:id/transcripts` - Add transcript to session
- `GET /api/stats` - Get dashboard statistics

### WebSocket
- `/ws?sessionId={id}&type=audio` - Stream audio data
- `/ws?sessionId={id}&type=transcript` - Receive transcripts

## File Structure
```
client/
├── src/
│   ├── components/
│   │   ├── architecture-diagram.tsx  # System architecture display
│   │   ├── live-transcription.tsx    # Main transcription component
│   │   ├── sessions-list.tsx         # Session management panel
│   │   ├── stats-cards.tsx           # Dashboard statistics
│   │   ├── theme-provider.tsx        # Dark/light theme context
│   │   ├── theme-toggle.tsx          # Theme switch button
│   │   ├── transcript-display.tsx    # Transcript list view
│   │   └── waveform-visualizer.tsx   # Audio level visualization
│   ├── pages/
│   │   └── dashboard.tsx             # Main dashboard page
│   └── index.css                     # Design tokens and animations

server/
├── routes.ts    # REST API and WebSocket handlers
└── storage.ts   # In-memory storage implementation

shared/
└── schema.ts    # TypeScript types and Zod schemas
```

## Running the Project
The application runs via `npm run dev` which starts both the Express backend and Vite dev server on port 5000.

## Design System
- **Theme**: Professional dark tech theme with cyan/teal accents
- **Colors**: Defined in `index.css` using HSL format
- **Typography**: Inter font for UI, JetBrains Mono for code
- **Animations**: Waveform, pulse, typing cursor, fade-in effects

## Future Phases (Out of Scope)
- Phase 2: Text-to-Speech (TTS)
- Phase 3: Full duplex speech-to-speech
- Phase 4: LLM integration and dialog orchestration
