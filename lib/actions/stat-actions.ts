"use server";

import { prisma } from "@/lib/db";
import { toDateOnlyString } from "@/lib/date-utils";

export type HeatmapDay = {
  date: string;
  taskCount: number;
  totalMinutes: number;
  level: number;
};

type RawHeatmapRow = {
  date: Date;
  task_count: bigint;
  total_minutes: bigint | null;
};

export async function getHeatmapData(
  userId: string,
  startDate: string,
  endDate: string
): Promise<HeatmapDay[]> {
  const rows = await prisma.$queryRaw<RawHeatmapRow[]>`
    SELECT date, COUNT(*) as task_count, SUM(COALESCE(duration, 0)) as total_minutes
    FROM "Task"
    WHERE "userId" = ${userId}
      AND date BETWEEN ${new Date(startDate)} AND ${new Date(endDate)}
      AND status = 'DONE'
    GROUP BY date
    ORDER BY date ASC
  `;

  const maxMinutes = Math.max(
    ...rows.map((r) => Number(r.total_minutes ?? 0)),
    1
  );

  return rows.map((r) => {
    const minutes = Number(r.total_minutes ?? 0);
    const ratio = minutes / maxMinutes;
    let level = 0;
    if (minutes > 0) {
      if (ratio > 0.75) level = 4;
      else if (ratio > 0.5) level = 3;
      else if (ratio > 0.25) level = 2;
      else level = 1;
    }
    return {
      date: toDateOnlyString(new Date(r.date)),
      taskCount: Number(r.task_count),
      totalMinutes: minutes,
      level,
    };
  });
}

// ---------- Summary cards (today / week / month / streak) ----------
export async function getSummaryStats(userId: string) {
  const today = new Date();
  today.setHours(0, 0, 0, 0);

  const weekStart = new Date(today);
  weekStart.setDate(weekStart.getDate() - 6);

  const monthStart = new Date(today);
  monthStart.setDate(monthStart.getDate() - 29);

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

  const dates = new Set(rows.map((r) => toDateOnlyString(new Date(r.date))));
  const today = new Date();
  today.setHours(0, 0, 0, 0);

  let streak = 0;
  const cursor = new Date(today);

  // if today has no completed task yet, start checking from yesterday
  if (!dates.has(toDateOnlyString(cursor))) {
    cursor.setDate(cursor.getDate() - 1);
  }

  while (dates.has(toDateOnlyString(cursor))) {
    streak++;
    cursor.setDate(cursor.getDate() - 1);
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
  const days = 14;
  const today = new Date(todayISO());
  const start = new Date(today);
  start.setDate(start.getDate() - (days - 1));

  const rows = await prisma.$queryRaw<TrendRow[]>`
    SELECT date,
      COUNT(*) FILTER (WHERE status = 'DONE') as completed,
      SUM(COALESCE(duration, 0)) FILTER (WHERE status = 'DONE') as total_minutes
    FROM "Task"
    WHERE "userId" = ${userId} AND date BETWEEN ${start} AND ${today}
    GROUP BY date
    ORDER BY date ASC
  `;

  const map = new Map(rows.map((r) => [toDateOnlyString(new Date(r.date)), r]));

  const result = [];
  const cursor = new Date(start);
  while (cursor <= today) {
    const key = toDateOnlyString(cursor);
    const row = map.get(key);
    result.push({
      date: key,
      label: cursor.getDate().toString(), // just "10", "11", "12"... no month repeated
      completed: row ? Number(row.completed) : 0,
      minutes: row ? Number(row.total_minutes ?? 0) : 0,
    });
    cursor.setDate(cursor.getDate() + 1);
  }

  return result;
}

// ---------- Category breakdown (for current week) ----------
type CategoryRow = {
  name: string;
  color: string;
  total_minutes: bigint | null;
};

export async function getCategoryBreakdown(userId: string) {
  const today = new Date(todayISO());
  const weekStart = new Date(today);
  weekStart.setDate(weekStart.getDate() - 6);

  const rows = await prisma.$queryRaw<CategoryRow[]>`
    SELECT c.name, c.color, SUM(COALESCE(t.duration, 0)) as total_minutes
    FROM "Task" t
    JOIN "Category" c ON t."categoryId" = c.id
    WHERE t."userId" = ${userId}
      AND t.date BETWEEN ${weekStart} AND ${today}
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
import { type DayRecord } from "@/lib/heatmap-utils";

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
    WHERE "userId" = ${userId} AND date BETWEEN ${new Date(startDate)} AND ${new Date(endDate)}
    GROUP BY date
    ORDER BY date ASC
  `;

  const map = new Map(rows.map((r) => [toDateOnlyString(new Date(r.date)), r]));

  const result: DayRecord[] = [];
  const cursor = new Date(startDate);
  const end = new Date(endDate);
  while (cursor <= end) {
    const key = toDateOnlyString(cursor);
    const row = map.get(key);
    result.push({
      date: key,
      tasksCompleted: row ? Number(row.completed) : 0,
      tasksTotal: row ? Number(row.total) : 0,
      totalMinutes: row ? Number(row.total_minutes ?? 0) : 0,
    });
    cursor.setDate(cursor.getDate() + 1);
  }

  return result;
}

// ---------- Today's progress ring ----------
import { todayISO } from "@/lib/date-utils";

export async function getTodayProgress(userId: string) {
  const today = new Date(todayISO()); // matches how task dates are actually stored

  const tasks = await prisma.task.findMany({ where: { userId, date: today } });
  const tasksTotal = tasks.length;
  const tasksCompleted = tasks.filter((t) => t.status === "DONE").length;
  const percent = tasksTotal === 0 ? 0 : Math.round((tasksCompleted / tasksTotal) * 100);

  return { tasksCompleted, tasksTotal, percent };
}
// ---------- Streak + last 7 days ----------
type StreakDayRow = { date: Date; total: bigint; completed: bigint };

export async function getStreakData(userId: string) {
  const today = new Date();
  today.setHours(0, 0, 0, 0);
  const start = new Date(today);
  start.setDate(start.getDate() - 6);

  const rows = await prisma.$queryRaw<StreakDayRow[]>`
    SELECT date, COUNT(*) as total, COUNT(*) FILTER (WHERE status = 'DONE') as completed
    FROM "Task"
    WHERE "userId" = ${userId} AND date BETWEEN ${start} AND ${today}
    GROUP BY date
    ORDER BY date ASC
  `;

  const map = new Map(rows.map((r) => [toDateOnlyString(new Date(r.date)), r]));
  const DAY_LABELS = ["S", "M", "T", "W", "T", "F", "S"];

  const last7 = [];
  const cursor = new Date(start);
  while (cursor <= today) {
    const key = toDateOnlyString(cursor);
    const row = map.get(key);
    const total = row ? Number(row.total) : 0;
    const completed = row ? Number(row.completed) : 0;
    const score = total === 0 ? 0 : Math.round((completed / total) * 100);
    last7.push({ label: DAY_LABELS[cursor.getDay()], score });
    cursor.setDate(cursor.getDate() + 1);
  }

  // current streak reuses the logic already in calculateStreak
  const current = await calculateStreak(userId);

  // best streak: scan full history of DONE-task dates for longest consecutive run
  const allRows = await prisma.$queryRaw<{ date: Date }[]>`
    SELECT DISTINCT date FROM "Task"
    WHERE "userId" = ${userId} AND status = 'DONE'
    ORDER BY date ASC
  `;
  const dates = allRows.map((r) => toDateOnlyString(new Date(r.date)));
  let best = 0;
  let run = 0;
  let prevDate: Date | null = null;
  for (const d of dates) {
    const cur = new Date(d);
    if (prevDate) {
      const diffDays = Math.round((cur.getTime() - prevDate.getTime()) / 86400000);
      run = diffDays === 1 ? run + 1 : 1;
    } else {
      run = 1;
    }
    best = Math.max(best, run);
    prevDate = cur;
  }

  return { current, best, last7 };
}