import { useState, useEffect, useCallback, useRef } from "react";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Mic, MicOff, Square, Settings, Volume2 } from "lucide-react";
import { cn } from "@/lib/utils";
import { WaveformVisualizer, AudioLevelVisualizer } from "./waveform-visualizer";
import { TranscriptDisplay } from "./transcript-display";
import { useToast } from "@/hooks/use-toast";
import { apiRequest } from "@/lib/queryClient";
import type { Session } from "@shared/schema";

interface Transcript {
  id: string;
  sessionId: string;
  text: string;
  type: "partial" | "final";
  timestamp: string;
  confidence?: number;
}

interface LiveTranscriptionProps {
  onSessionStart?: (session: Session) => void;
  onSessionEnd?: (sessionId: string) => void;
  onTranscriptUpdate?: () => void;
  className?: string;
}

declare global {
  interface Window {
    webkitSpeechRecognition: any;
    SpeechRecognition: any;
  }
}

export function LiveTranscription({
  onSessionStart,
  onSessionEnd,
  onTranscriptUpdate,
  className,
}: LiveTranscriptionProps) {
  const { toast } = useToast();
  const [isRecording, setIsRecording] = useState(false);
  const [isPaused, setIsPaused] = useState(false);
  const [session, setSession] = useState<Session | null>(null);
  const [transcripts, setTranscripts] = useState<Transcript[]>([]);
  const [partialText, setPartialText] = useState<string>("");
  const [audioLevel, setAudioLevel] = useState(0);
  const [error, setError] = useState<string | null>(null);

  const recognitionRef = useRef<any>(null);
  const audioContextRef = useRef<AudioContext | null>(null);
  const analyserRef = useRef<AnalyserNode | null>(null);
  const mediaStreamRef = useRef<MediaStream | null>(null);
  const animationFrameRef = useRef<number | null>(null);
  const isRecordingRef = useRef(false);
  const isPausedRef = useRef(false);

  const checkBrowserSupport = useCallback(() => {
    const SpeechRecognition = window.SpeechRecognition || window.webkitSpeechRecognition;
    if (!SpeechRecognition) {
      setError("Speech recognition is not supported in this browser. Please use Chrome or Edge.");
      return false;
    }
    return true;
  }, []);

  const startAudioAnalysis = useCallback(async () => {
    try {
      const stream = await navigator.mediaDevices.getUserMedia({ audio: true });
      mediaStreamRef.current = stream;

      audioContextRef.current = new AudioContext();
      analyserRef.current = audioContextRef.current.createAnalyser();
      const source = audioContextRef.current.createMediaStreamSource(stream);
      source.connect(analyserRef.current);
      analyserRef.current.fftSize = 256;

      const dataArray = new Uint8Array(analyserRef.current.frequencyBinCount);

      const updateLevel = () => {
        if (analyserRef.current) {
          analyserRef.current.getByteFrequencyData(dataArray);
          const average = dataArray.reduce((a, b) => a + b) / dataArray.length;
          setAudioLevel(Math.min(100, average * 1.5));
        }
        animationFrameRef.current = requestAnimationFrame(updateLevel);
      };

      updateLevel();
    } catch (err) {
      console.error("Error accessing microphone:", err);
      toast({
        title: "Microphone Access Required",
        description: "Please allow microphone access to use speech recognition.",
        variant: "destructive",
      });
    }
  }, [toast]);

  const stopAudioAnalysis = useCallback(() => {
    if (animationFrameRef.current) {
      cancelAnimationFrame(animationFrameRef.current);
      animationFrameRef.current = null;
    }
    if (mediaStreamRef.current) {
      mediaStreamRef.current.getTracks().forEach((track) => track.stop());
      mediaStreamRef.current = null;
    }
    if (audioContextRef.current) {
      audioContextRef.current.close();
      audioContextRef.current = null;
    }
    setAudioLevel(0);
  }, []);

  const postTranscript = useCallback(async (
    sessionId: string, 
    text: string, 
    isFinal: boolean, 
    confidence?: number
  ) => {
    try {
      const response = await fetch(`/api/sessions/${sessionId}/transcripts`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ text, isFinal, confidence }),
      });
      
      if (!response.ok) {
        console.error("Failed to post transcript:", response.status, response.statusText);
        return;
      }
      
      const transcript = await response.json();
      console.log("Transcript received:", transcript);
      
      if (isFinal) {
        setTranscripts((prev) => {
          console.log("Updating transcripts, current count:", prev.length);
          return [...prev, transcript];
        });
        setPartialText("");
        onTranscriptUpdate?.();
      }
    } catch (err) {
      console.error("Error posting transcript:", err instanceof Error ? err.message : err);
    }
  }, [onTranscriptUpdate]);

  const startRecording = useCallback(async () => {
    if (!checkBrowserSupport()) return;

    setError(null);
    setTranscripts([]);
    setPartialText("");

    // Create server session first
    let serverSession: Session;
    try {
      const response = await apiRequest("POST", "/api/sessions", {
        audioFormat: {
          sampleRate: 16000,
          channels: 1,
          encoding: "linear16",
        },
      });
      serverSession = await response.json();
      setSession(serverSession);
      onSessionStart?.(serverSession);
    } catch (err) {
      console.error("Error creating session:", err);
      setError("Failed to create session. Please try again.");
      return;
    }

    const SpeechRecognition = window.SpeechRecognition || window.webkitSpeechRecognition;
    recognitionRef.current = new SpeechRecognition();
    recognitionRef.current.continuous = true;
    recognitionRef.current.interimResults = true;
    recognitionRef.current.lang = "en-US";

    recognitionRef.current.onstart = () => {
      setIsRecording(true);
      isRecordingRef.current = true;
      toast({
        title: "Recording Started",
        description: "Speak now to see live transcription.",
      });
    };

    recognitionRef.current.onresult = (event: any) => {
      let interimTranscript = "";

      for (let i = event.resultIndex; i < event.results.length; i++) {
        const transcript = event.results[i][0].transcript;
        const confidence = event.results[i][0].confidence;

        if (event.results[i].isFinal) {
          // Post final transcript to backend
          postTranscript(serverSession.id, transcript.trim(), true, confidence);
        } else {
          interimTranscript += transcript;
        }
      }

      if (interimTranscript) {
        setPartialText(interimTranscript);
      }
    };

    recognitionRef.current.onerror = (event: any) => {
      console.error("Speech recognition error:", event.error);
      if (event.error === "not-allowed") {
        setError("Microphone access was denied. Please allow microphone access and try again.");
      } else if (event.error !== "aborted") {
        setError(`Speech recognition error: ${event.error}`);
      }
    };

    recognitionRef.current.onend = () => {
      if (isRecordingRef.current && !isPausedRef.current) {
        try {
          recognitionRef.current?.start();
        } catch (e) {
          console.log("Recognition already started");
        }
      }
    };

    try {
      await startAudioAnalysis();
      recognitionRef.current.start();
    } catch (err) {
      console.error("Error starting recognition:", err);
      setError("Failed to start speech recognition. Please try again.");
    }
  }, [checkBrowserSupport, onSessionStart, startAudioAnalysis, toast, postTranscript]);

  const stopRecording = useCallback(async () => {
    isRecordingRef.current = false;
    isPausedRef.current = false;
    if (recognitionRef.current) {
      recognitionRef.current.stop();
      recognitionRef.current = null;
    }
    stopAudioAnalysis();
    setIsRecording(false);
    setIsPaused(false);
    setPartialText("");
    
    if (session) {
      try {
        await apiRequest("POST", `/api/sessions/${session.id}/end`);
        onSessionEnd?.(session.id);
        toast({
          title: "Recording Stopped",
          description: `Session ${session.id.slice(0, 12)}... ended.`,
        });
      } catch (err) {
        console.error("Error ending session:", err);
      }
      setSession(null);
    }
  }, [session, onSessionEnd, stopAudioAnalysis, toast]);

  const togglePause = useCallback(() => {
    if (isPaused) {
      isPausedRef.current = false;
      recognitionRef.current?.start();
      setIsPaused(false);
    } else {
      isPausedRef.current = true;
      recognitionRef.current?.stop();
      setIsPaused(true);
    }
  }, [isPaused]);

  useEffect(() => {
    return () => {
      if (recognitionRef.current) {
        recognitionRef.current.stop();
      }
      stopAudioAnalysis();
    };
  }, [stopAudioAnalysis]);

  return (
    <Card className={cn("flex flex-col overflow-hidden", className)}>
      <CardHeader className="pb-3 shrink-0">
        <div className="flex items-center justify-between gap-3 flex-wrap">
          <div className="flex items-center gap-3">
            <CardTitle className="text-lg">Live Transcription</CardTitle>
            {isRecording && (
              <div className="flex items-center gap-2">
                <div className="relative">
                  <div className="h-3 w-3 rounded-full bg-destructive" />
                  <div className="absolute inset-0 h-3 w-3 rounded-full bg-destructive pulse-ring" />
                </div>
                <span className="text-sm text-muted-foreground">Recording</span>
              </div>
            )}
          </div>
          <div className="flex items-center gap-2">
            {session && (
              <Badge variant="secondary" className="font-mono text-xs">
                {session.id.slice(0, 16)}...
              </Badge>
            )}
            {isRecording && (
              <AudioLevelVisualizer level={audioLevel} barCount={12} />
            )}
          </div>
        </div>
      </CardHeader>

      <CardContent className="flex-1 flex flex-col gap-4 overflow-hidden min-h-0">
        {error && (
          <div className="p-3 rounded-md bg-destructive/10 border border-destructive/20 text-destructive text-sm shrink-0">
            {error}
          </div>
        )}

        <div className="flex-1 min-h-0 border rounded-md bg-muted/30 overflow-hidden">
          <TranscriptDisplay
            transcripts={transcripts}
            partialText={partialText}
            className="h-full"
          />
        </div>

        <div className="flex items-center justify-center gap-3 pt-2 shrink-0">
          {!isRecording ? (
            <Button
              size="lg"
              onClick={startRecording}
              className="gap-2 glow-primary"
              data-testid="button-start-recording"
            >
              <Mic className="h-5 w-5" />
              Start Recording
            </Button>
          ) : (
            <>
              <Button
                variant="secondary"
                size="lg"
                onClick={togglePause}
                className="gap-2"
                data-testid="button-pause-recording"
              >
                {isPaused ? (
                  <>
                    <Mic className="h-5 w-5" />
                    Resume
                  </>
                ) : (
                  <>
                    <MicOff className="h-5 w-5" />
                    Pause
                  </>
                )}
              </Button>
              <Button
                variant="destructive"
                size="lg"
                onClick={stopRecording}
                className="gap-2 glow-destructive"
                data-testid="button-stop-recording"
              >
                <Square className="h-5 w-5" />
                Stop
              </Button>
            </>
          )}
        </div>

        <div className="flex items-center justify-between text-xs text-muted-foreground pt-2 border-t shrink-0">
          <div className="flex items-center gap-4">
            <span className="flex items-center gap-1">
              <Volume2 className="h-3 w-3" />
              16kHz Mono PCM
            </span>
            <span>
              {transcripts.length} transcript{transcripts.length !== 1 ? "s" : ""}
            </span>
          </div>
          <Button variant="ghost" size="sm" className="h-7 text-xs gap-1">
            <Settings className="h-3 w-3" />
            Settings
          </Button>
        </div>
      </CardContent>
    </Card>
  );
}
