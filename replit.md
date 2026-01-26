# VoiceStream ASR - Real-Time Speech Recognition Service

## Overview

VoiceStream ASR is a production-ready, real-time Automatic Speech Recognition (ASR) service designed to ingest live audio streams, transcribe speech with low latency, and emit partial and final transcripts for downstream conversational AI, analytics, or call routing applications.

The project follows a full-stack TypeScript architecture with a React frontend and Express backend, using WebSocket connections for real-time audio streaming and transcript delivery.

## User Preferences

Preferred communication style: Simple, everyday language.

## System Architecture

### Frontend Architecture
- **Framework**: React 18 with TypeScript
- **Routing**: Wouter (lightweight client-side router)
- **State Management**: TanStack React Query for server state and caching
- **UI Components**: shadcn/ui component library built on Radix UI primitives
- **Styling**: Tailwind CSS with CSS variables for theming (dark/light mode support)
- **Build Tool**: Vite for development and production builds

### Backend Architecture
- **Framework**: Express 5 with TypeScript
- **Runtime**: Node.js with tsx for TypeScript execution
- **API Pattern**: RESTful endpoints for session management, WebSocket for real-time streaming
- **WebSocket**: Native ws library for bidirectional audio and transcript streaming

### Real-Time Communication
- **WebSocket Server**: Handles two connection types per session:
  - Audio streams (incoming audio data from clients)
  - Transcript streams (outgoing transcription results)
- **Session Management**: Sessions track audio format (16kHz mono PCM default), status lifecycle, and metadata

### Data Layer
- **ORM**: Drizzle ORM with PostgreSQL dialect
- **Schema Location**: `shared/schema.ts` contains Zod schemas for validation
- **Current Storage**: In-memory storage implementation (`MemStorage`) for development
- **Database Ready**: PostgreSQL configuration in `drizzle.config.ts` ready for production

### Key Data Models
- **Session**: Tracks streaming sessions with status (pending, streaming, ended, error), audio format configuration, and timestamps
- **Transcript**: Stores transcription segments with type (partial/final), confidence scores, and timing information
- **Stats**: Aggregated metrics for active sessions, total transcripts, and latency

### Build System
- **Development**: Vite dev server with HMR, Express backend with tsx
- **Production**: esbuild bundles server code, Vite builds client to `dist/public`
- **Path Aliases**: `@/` maps to client source, `@shared/` maps to shared code

## External Dependencies

### Database
- **PostgreSQL**: Primary database (configured via `DATABASE_URL` environment variable)
- **Drizzle Kit**: Database migration tool (`db:push` script for schema sync)
- **connect-pg-simple**: PostgreSQL session store for Express sessions

### UI Framework
- **Radix UI**: Full suite of accessible, unstyled primitives (dialogs, menus, forms, etc.)
- **shadcn/ui**: Pre-configured component library using Radix + Tailwind
- **Lucide React**: Icon library

### Real-Time Features
- **ws**: WebSocket library for Node.js
- **Web Speech API**: Browser-native speech recognition (used in development/demo mode)

### Validation & Utilities
- **Zod**: Schema validation for API requests and data models
- **drizzle-zod**: Generates Zod schemas from Drizzle table definitions
- **date-fns**: Date formatting utilities

### Replit Integration
- **@replit/vite-plugin-runtime-error-modal**: Error overlay for development
- **@replit/vite-plugin-cartographer**: Development tooling
- **@replit/vite-plugin-dev-banner**: Development environment indicator