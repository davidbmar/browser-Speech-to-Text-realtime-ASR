import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { ArrowDown, Cpu, Database, Globe, Mic, Radio, Server, Zap } from "lucide-react";

export function ArchitectureDiagram() {
  const layers = [
    {
      icon: Mic,
      title: "Audio Source",
      description: "WebRTC / WebSocket",
      color: "text-chart-1",
      bgColor: "bg-chart-1/10",
    },
    {
      icon: Radio,
      title: "Audio Gateway",
      description: "Resample, Normalize, VAD",
      color: "text-chart-2",
      bgColor: "bg-chart-2/10",
    },
    {
      icon: Cpu,
      title: "ASR Service",
      description: "Streaming Speech Recognition",
      color: "text-primary",
      bgColor: "bg-primary/10",
      highlight: true,
    },
    {
      icon: Database,
      title: "Transcript Stream",
      description: "Partial + Final Text",
      color: "text-chart-4",
      bgColor: "bg-chart-4/10",
    },
    {
      icon: Server,
      title: "Downstream Consumer",
      description: "Analytics, LLM, Logs",
      color: "text-chart-5",
      bgColor: "bg-chart-5/10",
    },
  ];

  return (
    <Card>
      <CardHeader className="pb-3">
        <div className="flex items-center justify-between gap-2 flex-wrap">
          <CardTitle className="text-lg">System Architecture</CardTitle>
          <Badge variant="secondary" className="text-xs gap-1">
            <Zap className="h-3 w-3" />
            Phase 1
          </Badge>
        </div>
      </CardHeader>
      <CardContent>
        <div className="flex flex-col items-center gap-2">
          {layers.map((layer, index) => (
            <div key={layer.title} className="w-full">
              <div
                className={`
                  flex items-center gap-4 p-4 rounded-md border transition-all
                  ${layer.highlight ? "border-primary/50 glow-primary" : "border-transparent"}
                  ${layer.bgColor}
                `}
              >
                <div className={`p-2 rounded-md ${layer.bgColor}`}>
                  <layer.icon className={`h-5 w-5 ${layer.color}`} />
                </div>
                <div className="flex-1">
                  <div className="font-medium text-sm">{layer.title}</div>
                  <div className="text-xs text-muted-foreground">{layer.description}</div>
                </div>
                {layer.highlight && (
                  <Badge variant="default" className="text-xs">
                    GPU-Backed
                  </Badge>
                )}
              </div>
              {index < layers.length - 1 && (
                <div className="flex justify-center py-1">
                  <ArrowDown className="h-4 w-4 text-muted-foreground/50" />
                </div>
              )}
            </div>
          ))}
        </div>
      </CardContent>
    </Card>
  );
}

export function ApiEndpoints() {
  const endpoints = [
    { method: "POST", path: "/api/sessions", description: "Create new ASR session" },
    { method: "GET", path: "/api/sessions", description: "List all sessions" },
    { method: "GET", path: "/api/sessions/:id", description: "Get session details" },
    { method: "POST", path: "/api/sessions/:id/end", description: "End session" },
    { method: "GET", path: "/api/sessions/:id/transcripts", description: "Get transcripts" },
    { method: "POST", path: "/api/sessions/:id/transcripts", description: "Add transcript" },
    { method: "WS", path: "/ws?sessionId=&type=audio", description: "Stream audio" },
    { method: "WS", path: "/ws?sessionId=&type=transcript", description: "Receive transcripts" },
  ];

  const getMethodColor = (method: string) => {
    switch (method) {
      case "POST":
        return "bg-chart-2 text-white";
      case "GET":
        return "bg-primary text-primary-foreground";
      case "WS":
        return "bg-chart-3 text-white";
      default:
        return "bg-muted text-muted-foreground";
    }
  };

  return (
    <Card>
      <CardHeader className="pb-3">
        <div className="flex items-center justify-between gap-2 flex-wrap">
          <CardTitle className="text-lg">API Surface</CardTitle>
          <Badge variant="secondary" className="text-xs gap-1">
            <Globe className="h-3 w-3" />
            REST + WebSocket
          </Badge>
        </div>
      </CardHeader>
      <CardContent>
        <div className="space-y-2">
          {endpoints.map((endpoint) => (
            <div
              key={`${endpoint.method}-${endpoint.path}`}
              className="flex items-center gap-3 p-2.5 rounded-md bg-muted/30 border border-transparent hover:border-border transition-colors"
            >
              <Badge className={`${getMethodColor(endpoint.method)} text-xs font-mono shrink-0 min-w-[3rem] justify-center`}>
                {endpoint.method}
              </Badge>
              <code className="text-xs font-mono text-primary flex-1 truncate">
                {endpoint.path}
              </code>
              <span className="text-xs text-muted-foreground hidden lg:block whitespace-nowrap">
                {endpoint.description}
              </span>
            </div>
          ))}
        </div>
      </CardContent>
    </Card>
  );
}
