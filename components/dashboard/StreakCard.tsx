import { getStreakData } from "@/lib/actions/stat-actions";
import { Card, CardContent } from "@/components/ui/card";
import { Flame } from "lucide-react";
import { cn } from "@/lib/utils";

export default async function StreakCard({ userId }: { userId: string }) {
  const { current, best, last7 } = await getStreakData(userId);

  return (
    <Card>
      <CardContent className="p-5 sm:p-6">
        <h2 className="text-sm font-semibold uppercase tracking-wide text-muted-foreground">
          Consistency
        </h2>

        <div className="mt-2 flex items-center gap-2.5">
          <div className="grid h-9 w-9 place-items-center rounded-full bg-orange-500/10">
            <Flame className="h-4.5 w-4.5 text-orange-500" fill="currentColor" fillOpacity={0.15} />
          </div>
          <div className="text-2xl font-extrabold">
            {current} day{current === 1 ? "" : "s"} streak
          </div>
        </div>
        <p className="text-sm text-muted-foreground mt-1">Best streak: {best} days</p>

        <div className="mt-5 flex items-end justify-between gap-2">
          {last7.map((d, i) => (
            <div key={i} className="flex flex-1 flex-col items-center gap-1.5">
              <div className="flex h-16 w-full items-end rounded-lg bg-muted/70">
                <div
                  className={cn(
                    "w-full rounded-lg transition-all duration-500",
                    d.score >= 60 ? "bg-primary" : "bg-primary/35"
                  )}
                  style={{ height: `${Math.max(d.score, 6)}%`, transitionDelay: `${i * 50}ms` }}
                />
              </div>
              <span className="text-[0.7rem] text-muted-foreground">{d.label}</span>
            </div>
          ))}
        </div>
      </CardContent>
    </Card>
  );
}