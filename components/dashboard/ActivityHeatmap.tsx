import { getHeatmapDayRecords } from "@/lib/actions/stat-actions";
import { toDateOnlyString } from "@/lib/date-utils";
import { Heatmap } from "./Heatmap";

export default async function ActivityHeatmap({ userId }: { userId: string }) {
  const today = new Date();
  const start = new Date(today);
  start.setDate(start.getDate() - 180);

  const days = await getHeatmapDayRecords(
    userId,
    toDateOnlyString(start),
    toDateOnlyString(today)
  );

  return <Heatmap days={days} />;
}