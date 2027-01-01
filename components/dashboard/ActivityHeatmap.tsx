import { getHeatmapDayRecords } from "@/lib/stats";
import { addDays, todayISO, weekday } from "@/lib/date-utils";
import { Heatmap } from "./Heatmap";

export default async function ActivityHeatmap({ userId }: { userId: string }) {
  const today = todayISO();
  const sixMonthsAgo = addDays(today, -180);
  // Start on a Sunday, so each row of the map is one weekday.
  const start = addDays(sixMonthsAgo, -weekday(sixMonthsAgo));

  return <Heatmap days={await getHeatmapDayRecords(userId, start, today)} />;
}
