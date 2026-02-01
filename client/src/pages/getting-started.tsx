import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { ArrowLeft, Radio, Zap, Terminal, FolderTree, Code2, Puzzle, Server, Monitor, ArrowRight, Copy } from "lucide-react";
import { Link } from "wouter";
import { ThemeToggle } from "@/components/theme-toggle";

export default function GettingStartedPage() {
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
          <Badge variant="outline" className="mb-2">Developer Guide</Badge>
          <h1 className="text-3xl font-bold tracking-tight">
            Getting Started
          </h1>
          <p className="text-muted-foreground text-lg">
            Integrate real-time speech recognition into your own applications.
          </p>
        </div>

        <section className="mb-10">
          <div className="flex items-center gap-2 mb-4">
            <Terminal className="h-5 w-5 text-primary" />
            <h2 className="text-2xl font-semibold">Quick Setup</h2>
          </div>
          
          <Card className="mb-4">
            <CardHeader className="pb-2">
              <CardTitle className="text-base">1. Clone & Install</CardTitle>
            </CardHeader>
            <CardContent>
              <pre className="bg-muted p-4 rounded-md overflow-x-auto text-sm font-mono">
                <code>{`git clone <your-repo-url>
cd voicestream-asr
npm install`}</code>
              </pre>
            </CardContent>
          </Card>

          <Card className="mb-4">
            <CardHeader className="pb-2">
              <CardTitle className="text-base">2. Run Development Server</CardTitle>
            </CardHeader>
            <CardContent>
              <pre className="bg-muted p-4 rounded-md overflow-x-auto text-sm font-mono">
                <code>{`npm run dev`}</code>
              </pre>
              <p className="text-sm text-muted-foreground mt-2">
                Opens at <code className="bg-muted px-1 rounded">http://localhost:5000</code>
              </p>
            </CardContent>
          </Card>

          <Card>
            <CardHeader className="pb-2">
              <CardTitle className="text-base">3. Build for Production</CardTitle>
            </CardHeader>
            <CardContent>
              <pre className="bg-muted p-4 rounded-md overflow-x-auto text-sm font-mono">
                <code>{`npm run build
npm start`}</code>
              </pre>
            </CardContent>
          </Card>
        </section>

        <section className="mb-10">
          <div className="flex items-center gap-2 mb-4">
            <FolderTree className="h-5 w-5 text-primary" />
            <h2 className="text-2xl font-semibold">Project Structure</h2>
          </div>
          
          <Card>
            <CardContent className="pt-6">
              <pre className="bg-muted p-4 rounded-md overflow-x-auto text-sm font-mono">
                <code>{`voicestream-asr/
├── client/                 # React frontend
│   └── src/
│       ├── components/
│       │   ├── live-transcription.tsx   # Main ASR component
│       │   ├── transcript-display.tsx   # Transcript list
│       │   └── waveform-visualizer.tsx  # Audio visualizer
│       ├── pages/
│       │   └── dashboard.tsx            # Main page
│       └── lib/
│           └── queryClient.ts           # API client
│
├── server/                 # Express backend
│   ├── index.ts           # Server entry point
│   ├── routes.ts          # API endpoints
│   └── storage.ts         # Session/transcript storage
│
├── shared/                 # Shared types
│   └── schema.ts          # TypeScript types & Zod schemas
│
├── Dockerfile             # Docker deployment
└── docker-compose.yml     # Docker Compose config`}</code>
              </pre>
            </CardContent>
          </Card>
        </section>

        <section className="mb-10">
          <div className="flex items-center gap-2 mb-4">
            <Puzzle className="h-5 w-5 text-primary" />
            <h2 className="text-2xl font-semibold">Using the Components</h2>
          </div>

          <Card className="mb-4">
            <CardHeader>
              <CardTitle className="text-lg flex items-center gap-2">
                <Monitor className="h-4 w-4" />
                LiveTranscription Component
              </CardTitle>
              <CardDescription>
                Drop-in component for real-time speech-to-text
              </CardDescription>
            </CardHeader>
            <CardContent>
              <pre className="bg-muted p-4 rounded-md overflow-x-auto text-sm font-mono">
                <code>{`import { LiveTranscription } from "@/components/live-transcription";

function MyApp() {
  const handleSessionStart = (session) => {
    console.log("Started session:", session.id);
  };

  const handleSessionEnd = (sessionId) => {
    console.log("Ended session:", sessionId);
  };

  const handleTranscriptUpdate = () => {
    // Called when new transcript is received
  };

  return (
    <LiveTranscription
      onSessionStart={handleSessionStart}
      onSessionEnd={handleSessionEnd}
      onTranscriptUpdate={handleTranscriptUpdate}
      className="h-[500px]"
    />
  );
}`}</code>
              </pre>
            </CardContent>
          </Card>

          <Card className="mb-4">
            <CardHeader>
              <CardTitle className="text-lg flex items-center gap-2">
                <Code2 className="h-4 w-4" />
                TranscriptDisplay Component
              </CardTitle>
              <CardDescription>
                Display a list of transcripts with confidence scores
              </CardDescription>
            </CardHeader>
            <CardContent>
              <pre className="bg-muted p-4 rounded-md overflow-x-auto text-sm font-mono">
                <code>{`import { TranscriptDisplay } from "@/components/transcript-display";

const transcripts = [
  { id: "1", text: "Hello world", confidence: 0.95, isFinal: true },
  { id: "2", text: "This is a test", confidence: 0.87, isFinal: true },
];

<TranscriptDisplay 
  transcripts={transcripts}
  isRecording={false}
/>`}</code>
              </pre>
            </CardContent>
          </Card>

          <Card>
            <CardHeader>
              <CardTitle className="text-lg flex items-center gap-2">
                <Server className="h-4 w-4" />
                Using the REST API
              </CardTitle>
              <CardDescription>
                Integrate with your own frontend or backend
              </CardDescription>
            </CardHeader>
            <CardContent>
              <pre className="bg-muted p-4 rounded-md overflow-x-auto text-sm font-mono">
                <code>{`// Create a session
const session = await fetch('/api/sessions', {
  method: 'POST',
  headers: { 'Content-Type': 'application/json' },
  body: JSON.stringify({ language: 'en-US', sampleRate: 16000 })
}).then(r => r.json());

// Add transcript
await fetch(\`/api/sessions/\${session.id}/transcripts\`, {
  method: 'POST',
  headers: { 'Content-Type': 'application/json' },
  body: JSON.stringify({
    text: 'Hello world',
    confidence: 0.95,
    isFinal: true
  })
});

// Get all transcripts
const transcripts = await fetch(
  \`/api/sessions/\${session.id}/transcripts\`
).then(r => r.json());`}</code>
              </pre>
            </CardContent>
          </Card>
        </section>

        <section className="mb-10">
          <div className="flex items-center gap-2 mb-4">
            <Code2 className="h-5 w-5 text-primary" />
            <h2 className="text-2xl font-semibold">Customization</h2>
          </div>

          <div className="grid gap-4 md:grid-cols-2">
            <Card>
              <CardHeader className="pb-2">
                <CardTitle className="text-base">Storage</CardTitle>
              </CardHeader>
              <CardContent className="text-sm text-muted-foreground">
                Default: In-memory storage. Replace <code className="bg-muted px-1 rounded">server/storage.ts</code> with your own database adapter (PostgreSQL, MongoDB, etc.)
              </CardContent>
            </Card>

            <Card>
              <CardHeader className="pb-2">
                <CardTitle className="text-base">Speech Recognition</CardTitle>
              </CardHeader>
              <CardContent className="text-sm text-muted-foreground">
                Uses Web Speech API (browser-based). Swap in Whisper, Deepgram, or AssemblyAI in <code className="bg-muted px-1 rounded">live-transcription.tsx</code>
              </CardContent>
            </Card>

            <Card>
              <CardHeader className="pb-2">
                <CardTitle className="text-base">Styling</CardTitle>
              </CardHeader>
              <CardContent className="text-sm text-muted-foreground">
                Uses Tailwind CSS + shadcn/ui. Customize theme in <code className="bg-muted px-1 rounded">client/src/index.css</code> and <code className="bg-muted px-1 rounded">tailwind.config.ts</code>
              </CardContent>
            </Card>

            <Card>
              <CardHeader className="pb-2">
                <CardTitle className="text-base">WebSocket</CardTitle>
              </CardHeader>
              <CardContent className="text-sm text-muted-foreground">
                Real-time streaming via WebSocket at <code className="bg-muted px-1 rounded">/ws</code>. Extend in <code className="bg-muted px-1 rounded">server/routes.ts</code> for custom protocols.
              </CardContent>
            </Card>
          </div>
        </section>

        <Card className="bg-primary/5 border-primary/20">
          <CardHeader>
            <CardTitle>Ready to Build?</CardTitle>
            <CardDescription>
              Check out the examples page for common integration patterns.
            </CardDescription>
          </CardHeader>
          <CardContent>
            <div className="flex flex-col sm:flex-row gap-3">
              <Link href="/examples">
                <Button className="gap-2 w-full sm:w-auto" data-testid="button-examples">
                  View Examples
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
