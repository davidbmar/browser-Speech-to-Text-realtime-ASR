import { useState } from "react";
import { useQuery, useMutation } from "@tanstack/react-query";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Activity, Radio, Zap, BookOpen, Github } from "lucide-react";
import { ThemeToggle } from "@/components/theme-toggle";
import { StatsCards } from "@/components/stats-cards";
import { LiveTranscription } from "@/components/live-transcription";
import { SessionsList } from "@/components/sessions-list";
import { ArchitectureDiagram, ApiEndpoints } from "@/components/architecture-diagram";
import { queryClient, apiRequest } from "@/lib/queryClient";
import type { Session, Stats } from "@shared/schema";

export default function Dashboard() {
  const [activeSessionId, setActiveSessionId] = useState<string | undefined>();

  const { data: stats, isLoading: statsLoading } = useQuery<Stats>({
    queryKey: ["/api/stats"],
    refetchInterval: 5000,
  });

  const { data: sessions = [], isLoading: sessionsLoading } = useQuery<Session[]>({
    queryKey: ["/api/sessions"],
    refetchInterval: 3000,
  });

  const endSessionMutation = useMutation({
    mutationFn: async (sessionId: string) => {
      await apiRequest("POST", `/api/sessions/${sessionId}/end`);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/sessions"] });
      queryClient.invalidateQueries({ queryKey: ["/api/stats"] });
    },
  });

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

  const handleSelectSession = (session: Session) => {
    setActiveSessionId(session.id);
  };

  const handleEndSession = (sessionId: string) => {
    endSessionMutation.mutate(sessionId);
    if (sessionId === activeSessionId) {
      setActiveSessionId(undefined);
    }
  };

  const defaultStats: Stats = {
    totalSessions: 0,
    activeSessions: 0,
    totalTranscripts: 0,
    avgLatencyMs: 0,
  };

  return (
    <div className="min-h-screen bg-background">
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
            <Badge variant="secondary" className="hidden md:flex gap-1 text-xs">
              <Zap className="h-3 w-3" />
              Phase 1
            </Badge>
          </div>

          <nav className="flex items-center gap-2">
            <Button variant="ghost" size="sm" className="gap-1 hidden sm:flex" data-testid="button-docs">
              <BookOpen className="h-4 w-4" />
              Docs
            </Button>
            <Button variant="ghost" size="sm" className="gap-1 hidden sm:flex" data-testid="button-github">
              <Github className="h-4 w-4" />
              GitHub
            </Button>
            <ThemeToggle />
          </nav>
        </div>
      </header>

      <main className="container px-4 py-6 space-y-6">
        <div className="space-y-2">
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
            Production-ready ASR service with low-latency streaming transcription. 
            Start recording to see real-time partial and final transcripts with confidence scores.
          </p>
        </div>

        <StatsCards stats={stats || defaultStats} isLoading={statsLoading} />

        <div className="grid gap-6 lg:grid-cols-3">
          <div className="lg:col-span-2">
            <LiveTranscription
              onSessionStart={handleSessionStart}
              onSessionEnd={handleSessionEnd}
              onTranscriptUpdate={handleTranscriptUpdate}
              className="h-[500px]"
            />
          </div>
          <div className="space-y-6">
            <SessionsList
              sessions={sessions}
              activeSessionId={activeSessionId}
              onSelectSession={handleSelectSession}
              onEndSession={handleEndSession}
              isLoading={sessionsLoading}
            />
          </div>
        </div>

        <div className="grid gap-6 md:grid-cols-2">
          <ArchitectureDiagram />
          <ApiEndpoints />
        </div>

        <footer className="border-t pt-6 pb-4">
          <div className="flex items-center justify-between gap-4 text-xs text-muted-foreground flex-wrap">
            <div className="flex items-center gap-4">
              <span>VoiceStream ASR v1.0</span>
              <span className="hidden sm:inline">Phase 1: Real-Time ASR Service</span>
            </div>
            <div className="flex items-center gap-4">
              <span>16kHz Mono PCM</span>
              <span className="hidden sm:inline">WebSocket Streaming</span>
              <Badge variant="outline" className="text-xs">
                Browser Speech API
              </Badge>
            </div>
          </div>
        </footer>
      </main>
    </div>
  );
}
