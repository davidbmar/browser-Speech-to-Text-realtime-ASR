import { useState } from "react";
import { useQuery, useMutation } from "@tanstack/react-query";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { ArrowLeft, Radio, Zap } from "lucide-react";
import { Link } from "wouter";
import { ThemeToggle } from "@/components/theme-toggle";
import { SessionsList } from "@/components/sessions-list";
import { queryClient, apiRequest } from "@/lib/queryClient";
import type { Session } from "@shared/schema";

export default function SessionsPage() {
  const [activeSessionId, setActiveSessionId] = useState<string | undefined>();

  const { data: sessions = [], isLoading } = useQuery<Session[]>({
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

  const handleSelectSession = (session: Session) => {
    setActiveSessionId(session.id);
  };

  const handleEndSession = (sessionId: string) => {
    endSessionMutation.mutate(sessionId);
    if (sessionId === activeSessionId) {
      setActiveSessionId(undefined);
    }
  };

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

      <main className="container px-4 py-6 space-y-6">
        <div className="space-y-2">
          <h1 className="text-2xl font-bold tracking-tight">
            Sessions
          </h1>
          <p className="text-muted-foreground max-w-2xl">
            View and manage ASR recording sessions.
          </p>
        </div>

        <div className="max-w-2xl">
          <SessionsList
            sessions={sessions}
            activeSessionId={activeSessionId}
            onSelectSession={handleSelectSession}
            onEndSession={handleEndSession}
            isLoading={isLoading}
          />
        </div>
      </main>
    </div>
  );
}
