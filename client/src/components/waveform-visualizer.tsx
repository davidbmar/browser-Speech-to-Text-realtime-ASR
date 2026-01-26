import { cn } from "@/lib/utils";

interface WaveformVisualizerProps {
  isActive: boolean;
  className?: string;
  barCount?: number;
}

export function WaveformVisualizer({ 
  isActive, 
  className,
  barCount = 5 
}: WaveformVisualizerProps) {
  return (
    <div className={cn("flex items-center justify-center gap-1", className)}>
      {Array.from({ length: barCount }).map((_, i) => (
        <div
          key={i}
          className={cn(
            "w-1 rounded-full bg-primary transition-all duration-200",
            isActive ? "waveform-bar h-6" : "h-1"
          )}
          style={{
            animationDelay: isActive ? `${i * 0.1}s` : undefined,
          }}
        />
      ))}
    </div>
  );
}

interface AudioLevelVisualizerProps {
  level: number;
  className?: string;
  barCount?: number;
}

export function AudioLevelVisualizer({
  level,
  className,
  barCount = 20,
}: AudioLevelVisualizerProps) {
  const activeCount = Math.floor((level / 100) * barCount);

  return (
    <div className={cn("flex items-end gap-0.5 h-8", className)}>
      {Array.from({ length: barCount }).map((_, i) => {
        const isActive = i < activeCount;
        const height = ((i + 1) / barCount) * 100;
        return (
          <div
            key={i}
            className={cn(
              "w-1 rounded-sm transition-all duration-75",
              isActive
                ? i < barCount * 0.6
                  ? "bg-primary"
                  : i < barCount * 0.8
                  ? "bg-yellow-500"
                  : "bg-destructive"
                : "bg-muted"
            )}
            style={{ height: `${height}%` }}
          />
        );
      })}
    </div>
  );
}
