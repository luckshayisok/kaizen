import { getTodayProgress } from "@/lib/actions/stat-actions";
import { Card, CardContent } from "@/components/ui/card";

function Ring({ percent }: { percent: number }) {
  const r = 36;
  const c = 2 * Math.PI * r;

  return (
    <div className="relative grid place-items-center h-24 w-24 shrink-0">
      <svg viewBox="0 0 88 88" className="h-24 w-24 -rotate-90">
        <defs>
          <linearGradient id="ringGradient" x1="0%" y1="0%" x2="100%" y2="100%">
            <stop offset="0%" stopColor="#10b981" />
            <stop offset="100%" stopColor="#34d399" />
          </linearGradient>
        </defs>
        <circle cx="44" cy="44" r={r} fill="none" stroke="hsl(var(--muted))" strokeWidth="6" />
        <circle
          cx="44"
          cy="44"
          r={r}
          fill="none"
          stroke="url(#ringGradient)"
          strokeWidth="6"
          strokeLinecap="round"
          strokeDasharray={c}
          strokeDashoffset={c - (c * percent) / 100}
          className="transition-all duration-700 ease-out"
        />
      </svg>
      <span className="absolute font-bold text-lg">{percent}%</span>
    </div>
  );
}

export default async function ProgressCard({ userId }: { userId: string }) {
  const s = await getTodayProgress(userId);

  return (
    <Card>
      <CardContent className="p-5 sm:p-6">
        <h2 className="text-sm font-semibold uppercase tracking-wide text-muted-foreground">
          Today&apos;s progress
        </h2>
        <div className="mt-4 flex items-center gap-5">
          <div className="relative grid place-items-center">
            <Ring percent={s.percent} />
            <span className="absolute font-bold text-xl">{s.percent}%</span>
          </div>
          <div className="min-w-0 space-y-3 text-sm flex-1">
            <div>
              <div className="flex justify-between gap-4 text-muted-foreground">
                <span>Tasks completed</span>
                <span className="font-semibold text-foreground">
                  {s.tasksCompleted} / {s.tasksTotal}
                </span>
              </div>
              <div className="mt-1.5 h-1.5 w-full overflow-hidden rounded-full bg-muted">
                <div
                  className="h-full rounded-full bg-primary transition-all"
                  style={{ width: `${s.tasksTotal ? (s.tasksCompleted / s.tasksTotal) * 100 : 0}%` }}
                />
              </div>
            </div>
          </div>
        </div>
      </CardContent>
    </Card>
  );
}