"use client";

import { useState } from "react";
import { dayScore, type DayRecord } from "@/lib/heatmap-utils";
import { Card, CardContent } from "@/components/ui/card";
import { cn } from "@/lib/utils";
function level(score: number) {
  if (score === 0) return "bg-muted";
  if (score < 35) return "bg-emerald-900";
  if (score < 60) return "bg-emerald-700";
  if (score < 85) return "bg-emerald-500";
  return "bg-emerald-400";
}

export function Heatmap({ days }: { days: DayRecord[] }) {
  const [selected, setSelected] = useState<DayRecord | null>(null);

  const weeks: DayRecord[][] = [];
  for (let i = 0; i < days.length; i += 7) weeks.push(days.slice(i, i + 7));

  const active = selected ?? days[days.length - 1];
  const activeScore = dayScore(active);

  return (
    <Card>
      <CardContent className="p-5 sm:p-6">
        <div className="grid grid-cols-[minmax(0,1fr)_auto] items-center gap-3">
          <div className="min-w-0">
            <h2 className="text-lg font-bold">Consistency map</h2>
            <p className="text-sm text-muted-foreground">Last 6 months of daily completion.</p>
          </div>
          <div className="hidden shrink-0 items-center gap-1.5 text-xs text-muted-foreground sm:flex">
            Less
            {["bg-muted", "bg-emerald-900", "bg-emerald-700", "bg-emerald-500", "bg-emerald-400"].map((c) => (
              <span key={c} className={cn("h-3 w-3 rounded-[4px]", c)} />
            ))}
            More
          </div>
        </div>

        <div className="mt-5 overflow-x-auto pb-2">
          <div className="flex min-w-max gap-1">
            <div className="mr-1 grid content-start gap-1 text-[10px] leading-[14px] text-muted-foreground" aria-hidden>
              {["", "Mon", "", "Wed", "", "Fri", ""].map((label, i) => (
                <span key={i} className="h-3.5">{label}</span>
              ))}
            </div>
            {weeks.map((week, wi) => (
              <div key={wi} className="grid content-start gap-1">
                {week.map((d) => (
                  <button
                    key={d.date}
                    type="button"
                    onMouseEnter={() => setSelected(d)}
                    onClick={() => setSelected(d)}
                    title={`${d.date} — ${dayScore(d)}%`}
                    className={cn(
                      "h-3.5 w-3.5 rounded-[4px] transition-transform hover:scale-125",
                      level(dayScore(d)),
                      selected?.date === d.date && "ring-2 ring-foreground/40"
                    )}
                  />
                ))}
              </div>
            ))}
          </div>
        </div>

        <div className="mt-4 rounded-2xl border p-4">
          <div className="text-sm font-semibold">
            {new Date(`${active.date}T00:00:00`).toLocaleDateString("en-US", {
              weekday: "long",
              month: "long",
              day: "numeric",
            })}
          </div>
          <div className="mt-2 flex flex-wrap gap-x-6 gap-y-1 text-sm text-muted-foreground">
            <span>
              Tasks: <strong className="text-foreground">{active.tasksCompleted}/{active.tasksTotal}</strong>
            </span>
            <span>
              Time: <strong className="text-foreground">{active.totalMinutes}m</strong>
            </span>
            <span>
              Completion: <strong className="text-foreground">{activeScore}%</strong>
            </span>
          </div>
        </div>
      </CardContent>
    </Card>
  );
}