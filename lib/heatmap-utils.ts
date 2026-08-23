export type DayRecord = {
  date: string;
  tasksCompleted: number;
  tasksTotal: number;
  totalMinutes: number;
};

export function dayScore(day: DayRecord): number {
  if (day.tasksTotal === 0) return 0;
  return Math.round((day.tasksCompleted / day.tasksTotal) * 100);
}