import { useEffect, useRef } from "react";
import { cn } from "@/lib/utils";
import { Badge } from "@/components/ui/badge";
import { ScrollArea } from "@/components/ui/scroll-area";
import type { Transcript } from "@shared/schema";

interface TranscriptDisplayProps {
  transcripts: Transcript[];
  partialText?: string;
  className?: string;
  showTimestamps?: boolean;
}

export function TranscriptDisplay({
  transcripts,
  partialText,
  className,
  showTimestamps = true,
}: TranscriptDisplayProps) {
  const scrollRef = useRef<HTMLDivElement>(null);
  const endRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    endRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [transcripts, partialText]);

  if (transcripts.length === 0 && !partialText) {
    return (
      <div className={cn("flex items-center justify-center h-full text-muted-foreground", className)}>
        <div className="text-center space-y-2">
          <div className="text-4xl opacity-20">
            <svg xmlns="http://www.w3.org/2000/svg" width="48" height="48" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" className="mx-auto">
              <path d="M12 2a3 3 0 0 0-3 3v7a3 3 0 0 0 6 0V5a3 3 0 0 0-3-3Z"/>
              <path d="M19 10v2a7 7 0 0 1-14 0v-2"/>
              <line x1="12" x2="12" y1="19" y2="22"/>
            </svg>
          </div>
          <p className="text-sm">Start speaking to see transcription</p>
        </div>
      </div>
    );
  }

  const formatTime = (timestamp: string) => {
    const date = new Date(timestamp);
    return date.toLocaleTimeString([], { hour: "2-digit", minute: "2-digit", second: "2-digit" });
  };

  return (
    <ScrollArea className={cn("h-full", className)} ref={scrollRef}>
      <div className="space-y-3 p-4">
        {transcripts.map((transcript, index) => (
          <div
            key={transcript.id}
            className={cn(
              "fade-in-up",
              transcript.type === "final" ? "opacity-100" : "opacity-70"
            )}
            data-testid={`transcript-item-${index}`}
          >
            <div className="flex items-start gap-3">
              {showTimestamps && (
                <span className="text-xs text-muted-foreground font-mono shrink-0 pt-1">
                  {formatTime(transcript.timestamp)}
                </span>
              )}
              <div className="flex-1 space-y-1">
                <p className={cn(
                  "leading-relaxed",
                  transcript.type === "final" ? "text-foreground" : "text-muted-foreground italic"
                )}>
                  {transcript.text}
                </p>
                <div className="flex items-center gap-2">
                  <Badge 
                    variant={transcript.type === "final" ? "default" : "secondary"}
                    className="text-xs"
                  >
                    {transcript.type}
                  </Badge>
                  {transcript.confidence !== undefined && (
                    <span className="text-xs text-muted-foreground">
                      {Math.round(transcript.confidence * 100)}% confidence
                    </span>
                  )}
                </div>
              </div>
            </div>
          </div>
        ))}
        
        {partialText && (
          <div className="fade-in-up" data-testid="transcript-partial">
            <div className="flex items-start gap-3">
              {showTimestamps && (
                <span className="text-xs text-muted-foreground font-mono shrink-0 pt-1">
                  {formatTime(new Date().toISOString())}
                </span>
              )}
              <div className="flex-1">
                <p className="text-muted-foreground italic leading-relaxed">
                  {partialText}
                  <span className="typing-cursor ml-0.5 inline-block w-0.5 h-4 bg-primary align-middle" />
                </p>
              </div>
            </div>
          </div>
        )}
        
        <div ref={endRef} />
      </div>
    </ScrollArea>
  );
}
