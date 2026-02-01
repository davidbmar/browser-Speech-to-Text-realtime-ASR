import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { ArrowLeft, Radio, Zap, Mic, MousePointer, Eye, CheckCircle2, ArrowRight } from "lucide-react";
import { Link } from "wouter";
import { ThemeToggle } from "@/components/theme-toggle";

export default function GettingStartedPage() {
  const steps = [
    {
      number: 1,
      title: "Open the Dashboard",
      description: "Navigate to the main dashboard where you'll find the live transcription panel.",
      icon: MousePointer,
    },
    {
      number: 2,
      title: "Click Start Recording",
      description: "Press the microphone button to begin. Your browser will ask for microphone permission - click Allow.",
      icon: Mic,
    },
    {
      number: 3,
      title: "Start Speaking",
      description: "Speak clearly into your microphone. You'll see your words appear in real-time as you talk.",
      icon: Eye,
    },
    {
      number: 4,
      title: "View Results",
      description: "Watch as partial transcripts update live, then become final transcripts with confidence scores.",
      icon: CheckCircle2,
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
            Getting Started
          </h1>
          <p className="text-muted-foreground text-lg">
            Start transcribing speech in under a minute. No account or API keys required.
          </p>
        </div>

        <div className="space-y-6 mb-10">
          {steps.map((step, index) => (
            <Card key={step.number} className="relative">
              <CardHeader className="pb-2">
                <div className="flex items-start gap-4">
                  <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-primary text-primary-foreground font-bold">
                    {step.number}
                  </div>
                  <div className="space-y-1">
                    <CardTitle className="text-xl">{step.title}</CardTitle>
                    <CardDescription className="text-base">
                      {step.description}
                    </CardDescription>
                  </div>
                </div>
              </CardHeader>
              {index < steps.length - 1 && (
                <div className="absolute left-9 top-16 h-6 w-0.5 bg-border" />
              )}
            </Card>
          ))}
        </div>

        <Card className="bg-primary/5 border-primary/20">
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <Mic className="h-5 w-5" />
              Pro Tips
            </CardTitle>
          </CardHeader>
          <CardContent className="space-y-3">
            <div className="flex items-start gap-2">
              <CheckCircle2 className="h-4 w-4 mt-1 text-primary shrink-0" />
              <p className="text-sm"><strong>Use Chrome</strong> - Works best in Google Chrome or Edge browsers</p>
            </div>
            <div className="flex items-start gap-2">
              <CheckCircle2 className="h-4 w-4 mt-1 text-primary shrink-0" />
              <p className="text-sm"><strong>Speak clearly</strong> - Pause briefly between sentences for best results</p>
            </div>
            <div className="flex items-start gap-2">
              <CheckCircle2 className="h-4 w-4 mt-1 text-primary shrink-0" />
              <p className="text-sm"><strong>Quiet environment</strong> - Reduce background noise for higher accuracy</p>
            </div>
            <div className="flex items-start gap-2">
              <CheckCircle2 className="h-4 w-4 mt-1 text-primary shrink-0" />
              <p className="text-sm"><strong>Check the waveform</strong> - The visualizer shows your audio levels in real-time</p>
            </div>
          </CardContent>
        </Card>

        <div className="mt-8 flex flex-col sm:flex-row gap-4">
          <Link href="/">
            <Button size="lg" className="gap-2 w-full sm:w-auto" data-testid="button-try-now">
              Try It Now
              <ArrowRight className="h-4 w-4" />
            </Button>
          </Link>
          <Link href="/examples">
            <Button size="lg" variant="outline" className="gap-2 w-full sm:w-auto" data-testid="button-view-examples">
              View Examples
              <ArrowRight className="h-4 w-4" />
            </Button>
          </Link>
        </div>
      </main>
    </div>
  );
}
