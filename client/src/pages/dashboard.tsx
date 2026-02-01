import { useState } from "react";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Activity, Radio, Zap, BookOpen, BarChart3, List, Rocket, Lightbulb } from "lucide-react";
import { Link } from "wouter";
import { ThemeToggle } from "@/components/theme-toggle";
import { LiveTranscription } from "@/components/live-transcription";
import { queryClient } from "@/lib/queryClient";
import type { Session } from "@shared/schema";

export default function Dashboard() {
  const [activeSessionId, setActiveSessionId] = useState<string | undefined>();

  const handleSessionStart = (session: Session) => {
    setActiveSessionId(session.id);
    queryClient.invalidateQueries({ queryKey: ["/api/sessions"] });
    queryClient.invalidateQueries({ queryKey: ["/api/stats"] });
  };

  const handleSessionEnd = (sessionId: string) => {
    setActiveSessionId(undefined);
    queryClient.invalidateQueries({ queryKey: ["/api/sessions"] });
    queryClient.invalidateQueries({ queryKey: ["/api/stats"] });
  };

  const handleTranscriptUpdate = () => {
    queryClient.invalidateQueries({ queryKey: ["/api/stats"] });
  };

  return (
    <div className="min-h-screen bg-background flex flex-col">
      <header className="sticky top-0 z-50 border-b bg-background/95 backdrop-blur supports-[backdrop-filter]:bg-background/60">
        <div className="container flex h-14 items-center justify-between gap-4 px-4">
          <div className="flex items-center gap-3">
            <div className="flex items-center gap-2">
              <div className="relative">
                <Radio className="h-6 w-6 text-primary" />
                <div className="absolute -top-0.5 -right-0.5 h-2 w-2 rounded-full bg-primary animate-pulse" />
              </div>
              <span className="font-semibold text-lg hidden sm:block">
                VoiceStream <span className="gradient-text">ASR</span>
              </span>
            </div>
            <Badge variant="secondary" className="hidden lg:flex gap-1 text-xs">
              <Zap className="h-3 w-3" />
              Phase 1
            </Badge>
          </div>

          <nav className="flex items-center gap-1">
            <Link href="/getting-started">
              <Button variant="ghost" size="sm" className="gap-1" data-testid="button-getting-started">
                <Rocket className="h-4 w-4" />
                <span className="hidden md:inline">Get Started</span>
              </Button>
            </Link>
            <Link href="/examples">
              <Button variant="ghost" size="sm" className="gap-1" data-testid="button-examples">
                <Lightbulb className="h-4 w-4" />
                <span className="hidden md:inline">Examples</span>
              </Button>
            </Link>
            <div className="hidden sm:block w-px h-6 bg-border mx-1" />
            <Link href="/stats">
              <Button variant="ghost" size="sm" className="gap-1" data-testid="button-stats">
                <BarChart3 className="h-4 w-4" />
                <span className="hidden lg:inline">Stats</span>
              </Button>
            </Link>
            <Link href="/sessions">
              <Button variant="ghost" size="sm" className="gap-1" data-testid="button-sessions">
                <List className="h-4 w-4" />
                <span className="hidden lg:inline">Sessions</span>
              </Button>
            </Link>
            <Link href="/docs">
              <Button variant="ghost" size="sm" className="gap-1" data-testid="button-docs">
                <BookOpen className="h-4 w-4" />
                <span className="hidden lg:inline">API</span>
              </Button>
            </Link>
            <ThemeToggle />
          </nav>
        </div>
      </header>

      <main className="container px-4 py-6 flex-1 flex flex-col">
        <div className="space-y-2 mb-6">
          <div className="flex items-center gap-3 flex-wrap">
            <h1 className="text-2xl font-bold tracking-tight">
              Real-Time Speech Recognition
            </h1>
            <Badge className="gap-1">
              <Activity className="h-3 w-3" />
              Live Demo
            </Badge>
          </div>
          <p className="text-muted-foreground max-w-2xl">
            Start recording to see real-time transcription with confidence scores.
            <Link href="/getting-started" className="text-primary hover:underline ml-1">
              New here? Check the guide.
            </Link>
          </p>
        </div>

        <LiveTranscription
          onSessionStart={handleSessionStart}
          onSessionEnd={handleSessionEnd}
          onTranscriptUpdate={handleTranscriptUpdate}
          className="flex-1 min-h-[500px]"
        />

        <footer className="border-t pt-6 pb-4 mt-6">
          <div className="flex items-center justify-between gap-4 text-xs text-muted-foreground flex-wrap">
            <div className="flex items-center gap-4">
              <span>VoiceStream ASR v1.0</span>
              <span className="hidden sm:inline">Phase 1: Real-Time ASR Service</span>
            </div>
            <Badge variant="outline" className="text-xs">
              Browser Speech API
            </Badge>
          </div>
        </footer>
      </main>
    </div>
  );
}
