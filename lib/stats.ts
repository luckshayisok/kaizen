import "server-only";

import { prisma } from "@/lib/db";
import { todayListFilter } from "@/lib/queries";
import { addDays, daysBetween, fromDbDate, toDbDate, todayISO, weekday } from "@/lib/date-utils";
import { type DayRecord } from "@/lib/heatmap-utils";

// ---------- Summary cards (today / week / month / streak) ----------
export async function getSummaryStats(userId: string) {
  const day = todayISO();
  const today = toDbDate(day);
  const weekStart = toDbDate(addDays(day, -6));
  const monthStart = toDbDate(addDays(day, -29));

  const [todayTasks, weekTasks, monthTasks, streak] = await Promise.all([
    prisma.task.findMany({ where: { userId, date: today } }),
    prisma.task.findMany({ where: { userId, date: { gte: weekStart, lte: today } } }),
    prisma.task.findMany({ where: { userId, date: { gte: monthStart, lte: today } } }),
    calculateStreak(userId),
  ]);

  const summarize = (tasks: { status: string; duration: number | null }[]) => ({
    total: tasks.length,
    completed: tasks.filter((t) => t.status === "DONE").length,
    minutes: tasks.reduce((sum, t) => sum + (t.duration ?? 0), 0),
  });

  return {
    today: summarize(todayTasks),
    week: summarize(weekTasks),
    month: summarize(monthTasks),
    streak,
  };
}
type StreakRow = { date: Date };
async function calculateStreak(userId: string): Promise<number> {
  const rows = await prisma.$queryRaw<StreakRow[]>`
    SELECT DISTINCT date FROM "Task"
    WHERE "userId" = ${userId} AND status = 'DONE'
    ORDER BY date DESC
  `;

  if (rows.length === 0) return 0;

  const dates = new Set(rows.map((r) => fromDbDate(r.date)));

  // if today has no completed task yet, start checking from yesterday
  let day = todayISO();
  if (!dates.has(day)) day = addDays(day, -1);

  let streak = 0;
  while (dates.has(day)) {
    streak++;
    day = addDays(day, -1);
  }

  return streak;
}

// ---------- Trend data for line chart (last 14 days) ----------
type TrendRow = {
  date: Date;
  completed: bigint;
  total_minutes: bigint | null;
};

export async function getProductivityTrend(userId: string) {
  const today = todayISO();
  const start = addDays(today, -13);

  const rows = await prisma.$queryRaw<TrendRow[]>`
    SELECT date,
      COUNT(*) FILTER (WHERE status = 'DONE') as completed,
      SUM(COALESCE(duration, 0)) FILTER (WHERE status = 'DONE') as total_minutes
    FROM "Task"
    WHERE "userId" = ${userId} AND date BETWEEN ${start}::date AND ${today}::date
    GROUP BY date
    ORDER BY date ASC
  `;

  const map = new Map(rows.map((r) => [fromDbDate(r.date), r]));

  return daysBetween(start, today).map((date) => {
    const row = map.get(date);
    return {
      date,
      label: String(Number(date.slice(8))), // just "10", "11", "12"... no month repeated
      completed: Number(row?.completed ?? 0),
      minutes: Number(row?.total_minutes ?? 0),
    };
  });
}

// ---------- Category breakdown (for current week) ----------
type CategoryRow = {
  name: string;
  color: string;
  total_minutes: bigint | null;
};

export async function getCategoryBreakdown(userId: string) {
  const today = todayISO();
  const weekStart = addDays(today, -6);

  const rows = await prisma.$queryRaw<CategoryRow[]>`
    SELECT c.name, c.color, SUM(COALESCE(t.duration, 0)) as total_minutes
    FROM "Task" t
    JOIN "Category" c ON t."categoryId" = c.id
    WHERE t."userId" = ${userId}
      AND t.date BETWEEN ${weekStart}::date AND ${today}::date
      AND t.status = 'DONE'
    GROUP BY c.name, c.color
    ORDER BY total_minutes DESC
  `;

  return rows.map((r) => ({
    name: r.name,
    color: r.color,
    minutes: Number(r.total_minutes ?? 0),
  }));
}

type DayRow = {
  date: Date;
  total: bigint;
  completed: bigint;
  total_minutes: bigint | null;
};

export async function getHeatmapDayRecords(
  userId: string,
  startDate: string,
  endDate: string
): Promise<DayRecord[]> {
  const rows = await prisma.$queryRaw<DayRow[]>`
    SELECT date,
      COUNT(*) as total,
      COUNT(*) FILTER (WHERE status = 'DONE') as completed,
      SUM(COALESCE(duration, 0)) FILTER (WHERE status = 'DONE') as total_minutes
    FROM "Task"
    WHERE "userId" = ${userId} AND date BETWEEN ${startDate}::date AND ${endDate}::date
    GROUP BY date
    ORDER BY date ASC
  `;

  const map = new Map(rows.map((r) => [fromDbDate(r.date), r]));

  return daysBetween(startDate, endDate).map((date) => {
    const row = map.get(date);
    return {
      date,
      tasksCompleted: Number(row?.completed ?? 0),
      tasksTotal: Number(row?.total ?? 0),
      totalMinutes: Number(row?.total_minutes ?? 0),
    };
  });
}

// ---------- Today's progress ring ----------
export async function getTodayProgress(userId: string) {
  const tasks = await prisma.task.findMany({
    where: todayListFilter(userId, todayISO()),
    select: { status: true },
  });
  const tasksTotal = tasks.length;
  const tasksCompleted = tasks.filter((t) => t.status === "DONE").length;
  const percent = tasksTotal === 0 ? 0 : Math.round((tasksCompleted / tasksTotal) * 100);

  return { tasksCompleted, tasksTotal, percent };
}
// ---------- Streak + last 7 days ----------
type StreakDayRow = { date: Date; total: bigint; completed: bigint };

export async function getStreakData(userId: string) {
  const today = todayISO();
  const start = addDays(today, -6);

  const rows = await prisma.$queryRaw<StreakDayRow[]>`
    SELECT date, COUNT(*) as total, COUNT(*) FILTER (WHERE status = 'DONE') as completed
    FROM "Task"
    WHERE "userId" = ${userId} AND date BETWEEN ${start}::date AND ${today}::date
    GROUP BY date
    ORDER BY date ASC
  `;

  const map = new Map(rows.map((r) => [fromDbDate(r.date), r]));
  const DAY_LABELS = ["S", "M", "T", "W", "T", "F", "S"];

  const last7 = daysBetween(start, today).map((day) => {
    const row = map.get(day);
    const total = Number(row?.total ?? 0);
    const completed = Number(row?.completed ?? 0);
    return {
      label: DAY_LABELS[weekday(day)],
      score: total === 0 ? 0 : Math.round((completed / total) * 100),
    };
  });

  // current streak reuses the logic already in calculateStreak
  const current = await calculateStreak(userId);

  // best streak: scan full history of DONE-task dates for longest consecutive run
  const allRows = await prisma.$queryRaw<{ date: Date }[]>`
    SELECT DISTINCT date FROM "Task"
    WHERE "userId" = ${userId} AND status = 'DONE'
    ORDER BY date ASC
  `;
  let best = 0;
  let run = 0;
  let previous = "";
  for (const row of allRows) {
    const day = fromDbDate(row.date);
    run = previous && addDays(previous, 1) === day ? run + 1 : 1;
    best = Math.max(best, run);
    previous = day;
  }

  return { current, best, last7 };
}