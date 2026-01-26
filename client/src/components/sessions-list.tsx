import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { ScrollArea } from "@/components/ui/scroll-area";
import { cn } from "@/lib/utils";
import { Clock, Radio, StopCircle, Trash2, XCircle } from "lucide-react";
import type { Session } from "@shared/schema";

interface SessionsListProps {
  sessions: Session[];
  activeSessionId?: string;
  onSelectSession?: (session: Session) => void;
  onEndSession?: (sessionId: string) => void;
  isLoading?: boolean;
  className?: string;
}

export function SessionsList({
  sessions,
  activeSessionId,
  onSelectSession,
  onEndSession,
  isLoading,
  className,
}: SessionsListProps) {
  const getStatusColor = (status: Session["status"]) => {
    switch (status) {
      case "streaming":
        return "text-primary";
      case "pending":
        return "text-yellow-500";
      case "ended":
        return "text-muted-foreground";
      case "error":
        return "text-destructive";
      default:
        return "text-muted-foreground";
    }
  };

  const getStatusIcon = (status: Session["status"]) => {
    switch (status) {
      case "streaming":
        return Radio;
      case "pending":
        return Clock;
      case "ended":
        return StopCircle;
      case "error":
        return XCircle;
      default:
        return Clock;
    }
  };

  const formatTime = (timestamp: string) => {
    const date = new Date(timestamp);
    return date.toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" });
  };

  const formatDate = (timestamp: string) => {
    const date = new Date(timestamp);
    return date.toLocaleDateString([], { month: "short", day: "numeric" });
  };

  if (isLoading) {
    return (
      <Card className={className}>
        <CardHeader>
          <CardTitle className="text-lg">Sessions</CardTitle>
        </CardHeader>
        <CardContent>
          <div className="space-y-3">
            {[1, 2, 3].map((i) => (
              <div key={i} className="animate-pulse">
                <div className="h-16 rounded-md bg-muted" />
              </div>
            ))}
          </div>
        </CardContent>
      </Card>
    );
  }

  return (
    <Card className={className}>
      <CardHeader className="pb-3">
        <div className="flex items-center justify-between gap-2">
          <CardTitle className="text-lg">Sessions</CardTitle>
          <Badge variant="secondary" className="text-xs">
            {sessions.length} total
          </Badge>
        </div>
      </CardHeader>
      <CardContent className="p-0">
        {sessions.length === 0 ? (
          <div className="py-8 text-center text-muted-foreground">
            <Radio className="h-8 w-8 mx-auto mb-2 opacity-30" />
            <p className="text-sm">No sessions yet</p>
            <p className="text-xs mt-1">Start a new session to begin</p>
          </div>
        ) : (
          <ScrollArea className="h-[300px]">
            <div className="space-y-1 p-2">
              {sessions.map((session) => {
                const StatusIcon = getStatusIcon(session.status);
                const isActive = session.id === activeSessionId;

                return (
                  <div
                    key={session.id}
                    className={cn(
                      "flex items-center gap-3 p-3 rounded-md cursor-pointer transition-colors hover-elevate",
                      isActive && "bg-muted"
                    )}
                    onClick={() => onSelectSession?.(session)}
                    data-testid={`session-item-${session.id}`}
                  >
                    <div className={cn("shrink-0", getStatusColor(session.status))}>
                      <StatusIcon className="h-4 w-4" />
                    </div>
                    
                    <div className="flex-1 min-w-0">
                      <div className="flex items-center gap-2">
                        <span className="font-mono text-xs text-muted-foreground truncate">
                          {session.id.slice(0, 8)}...
                        </span>
                        <Badge 
                          variant={session.status === "streaming" ? "default" : "secondary"}
                          className="text-xs shrink-0"
                        >
                          {session.status}
                        </Badge>
                      </div>
                      <div className="flex items-center gap-2 mt-1 text-xs text-muted-foreground">
                        <span>{formatDate(session.createdAt)}</span>
                        <span>at</span>
                        <span>{formatTime(session.createdAt)}</span>
                      </div>
                    </div>

                    {session.status === "streaming" && onEndSession && (
                      <Button
                        variant="ghost"
                        size="icon"
                        className="shrink-0 h-8 w-8"
                        onClick={(e) => {
                          e.stopPropagation();
                          onEndSession(session.id);
                        }}
                        data-testid={`button-end-session-${session.id}`}
                      >
                        <Trash2 className="h-4 w-4 text-muted-foreground" />
                      </Button>
                    )}
                  </div>
                );
              })}
            </div>
          </ScrollArea>
        )}
      </CardContent>
    </Card>
  );
}
