import { getSummaryStats } from "@/lib/actions/stat-actions";
import { Card, CardContent } from "@/components/ui/card";
import { Flame, CheckCircle2, Clock, TrendingUp } from "lucide-react";

export default async function SummaryCards({ userId }: { userId: string }) {
  const stats = await getSummaryStats(userId);

  const cards = [
    {
      label: "Current streak",
      value: `${stats.streak} ${stats.streak === 1 ? "day" : "days"}`,
      icon: Flame,
    },
    {
      label: "Today",
      value: `${stats.today.completed}/${stats.today.total}`,
      sub: "tasks done",
      icon: CheckCircle2,
    },
    {
      label: "This week",
      value: `${Math.round(stats.week.minutes / 60)}h`,
      sub: `${stats.week.completed} completed`,
      icon: Clock,
    },
    {
      label: "This month",
      value: `${stats.month.completed}`,
      sub: "tasks done",
      icon: TrendingUp,
    },
  ];

  return (
    <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
      {cards.map((c) => (
        <Card key={c.label}>
          <CardContent className="pt-6">
            <c.icon className="h-4 w-4 text-muted-foreground mb-2" />
            <p className="text-2xl font-semibold">{c.value}</p>
            <p className="text-xs text-muted-foreground mt-0.5">
              {c.sub ?? c.label}
            </p>
          </CardContent>
        </Card>
      ))}
    </div>
  );
}