import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Activity, Clock, FileText, Radio } from "lucide-react";
import type { Stats } from "@shared/schema";

interface StatsCardsProps {
  stats: Stats;
  isLoading?: boolean;
}

export function StatsCards({ stats, isLoading }: StatsCardsProps) {
  const cards = [
    {
      title: "Active Sessions",
      value: stats.activeSessions,
      icon: Radio,
      description: "Currently streaming",
      color: "text-primary",
    },
    {
      title: "Total Sessions",
      value: stats.totalSessions,
      icon: Activity,
      description: "All time",
      color: "text-accent",
    },
    {
      title: "Transcripts",
      value: stats.totalTranscripts,
      icon: FileText,
      description: "Total processed",
      color: "text-chart-3",
    },
    {
      title: "Avg Latency",
      value: `${stats.avgLatencyMs}ms`,
      icon: Clock,
      description: "Response time",
      color: "text-chart-4",
    },
  ];

  return (
    <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-4">
      {cards.map((card) => (
        <Card key={card.title} data-testid={`card-stat-${card.title.toLowerCase().replace(/\s+/g, '-')}`}>
          <CardHeader className="flex flex-row items-center justify-between gap-2 space-y-0 pb-2">
            <CardTitle className="text-sm font-medium text-muted-foreground">
              {card.title}
            </CardTitle>
            <card.icon className={`h-4 w-4 ${card.color}`} />
          </CardHeader>
          <CardContent>
            {isLoading ? (
              <div className="h-8 w-20 animate-pulse rounded bg-muted" />
            ) : (
              <>
                <div className="text-2xl font-bold">{card.value}</div>
                <p className="text-xs text-muted-foreground mt-1">
                  {card.description}
                </p>
              </>
            )}
          </CardContent>
        </Card>
      ))}
    </div>
  );
}
