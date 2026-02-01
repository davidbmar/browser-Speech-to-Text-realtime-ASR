import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { ArrowLeft, Radio, Zap, MessageSquare, FileText, Users, Headphones, Code, ArrowRight } from "lucide-react";
import { Link } from "wouter";
import { ThemeToggle } from "@/components/theme-toggle";

export default function ExamplesPage() {
  const useCases = [
    {
      title: "Meeting Transcription",
      description: "Capture meeting notes automatically. Start recording at the beginning of your call and get a full transcript when done.",
      icon: Users,
      example: "Perfect for team standups, client calls, and brainstorming sessions.",
    },
    {
      title: "Voice Notes",
      description: "Quickly capture ideas by speaking instead of typing. Great for on-the-go note-taking.",
      icon: MessageSquare,
      example: "Dictate grocery lists, reminders, or creative ideas hands-free.",
    },
    {
      title: "Content Creation",
      description: "Draft blog posts, emails, or documents by speaking naturally. Edit the transcript after.",
      icon: FileText,
      example: "Speak your first draft, then refine the text in your editor.",
    },
    {
      title: "Accessibility",
      description: "Provide real-time captions for hearing-impaired users or in noisy environments.",
      icon: Headphones,
      example: "Live captions for presentations, videos, or phone calls.",
    },
  ];

  const codeExamples = [
    {
      title: "Create a Session",
      description: "Start a new transcription session via the API",
      code: `fetch('/api/sessions', {
  method: 'POST',
  headers: { 'Content-Type': 'application/json' },
  body: JSON.stringify({
    language: 'en-US',
    sampleRate: 16000
  })
})`,
    },
    {
      title: "Add a Transcript",
      description: "Save a transcript to an existing session",
      code: `fetch('/api/sessions/\${sessionId}/transcripts', {
  method: 'POST',
  headers: { 'Content-Type': 'application/json' },
  body: JSON.stringify({
    text: 'Hello world',
    confidence: 0.95,
    isFinal: true
  })
})`,
    },
    {
      title: "Get Session Transcripts",
      description: "Retrieve all transcripts from a session",
      code: `fetch('/api/sessions/\${sessionId}/transcripts')
  .then(res => res.json())
  .then(transcripts => {
    console.log(transcripts);
  })`,
    },
  ];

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
          <h1 className="text-3xl font-bold tracking-tight">
            Examples & Use Cases
          </h1>
          <p className="text-muted-foreground text-lg">
            See how VoiceStream ASR can be used in different scenarios.
          </p>
        </div>

        <section className="mb-12">
          <h2 className="text-2xl font-semibold mb-4">Common Use Cases</h2>
          <div className="grid gap-4 md:grid-cols-2">
            {useCases.map((useCase) => (
              <Card key={useCase.title}>
                <CardHeader className="pb-2">
                  <div className="flex items-center gap-2">
                    <useCase.icon className="h-5 w-5 text-primary" />
                    <CardTitle className="text-lg">{useCase.title}</CardTitle>
                  </div>
                </CardHeader>
                <CardContent className="space-y-2">
                  <p className="text-sm text-muted-foreground">
                    {useCase.description}
                  </p>
                  <p className="text-sm italic">
                    {useCase.example}
                  </p>
                </CardContent>
              </Card>
            ))}
          </div>
        </section>

        <section className="mb-12">
          <div className="flex items-center gap-2 mb-4">
            <Code className="h-5 w-5" />
            <h2 className="text-2xl font-semibold">API Examples</h2>
          </div>
          <p className="text-muted-foreground mb-4">
            Integrate VoiceStream ASR into your own applications using these API examples.
          </p>
          
          <div className="space-y-4">
            {codeExamples.map((example) => (
              <Card key={example.title}>
                <CardHeader className="pb-2">
                  <CardTitle className="text-base">{example.title}</CardTitle>
                  <CardDescription>{example.description}</CardDescription>
                </CardHeader>
                <CardContent>
                  <pre className="bg-muted p-4 rounded-md overflow-x-auto text-sm font-mono">
                    <code>{example.code}</code>
                  </pre>
                </CardContent>
              </Card>
            ))}
          </div>
        </section>

        <Card className="bg-primary/5 border-primary/20">
          <CardHeader>
            <CardTitle>Ready to Try?</CardTitle>
            <CardDescription>
              Head to the dashboard and start your first transcription session.
            </CardDescription>
          </CardHeader>
          <CardContent>
            <div className="flex flex-col sm:flex-row gap-3">
              <Link href="/">
                <Button className="gap-2 w-full sm:w-auto" data-testid="button-go-dashboard">
                  Go to Dashboard
                  <ArrowRight className="h-4 w-4" />
                </Button>
              </Link>
              <Link href="/docs">
                <Button variant="outline" className="gap-2 w-full sm:w-auto" data-testid="button-api-docs">
                  API Documentation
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
