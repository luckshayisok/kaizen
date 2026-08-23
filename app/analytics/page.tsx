import { getCurrentUser } from "@/lib/get-current-user";
import { getProductivityTrend, getCategoryBreakdown, getSummaryStats } from "@/lib/actions/stat-actions";
import SummaryCards from "@/components/dashboard/SummaryCard";
import ProductivityTrendChart from "@/components/dashboard/ProductivityTrendChart";
import CategoryBreakdownChart from "@/components/dashboard/CategoryBreakdownChart";
import ActivityHeatmap from "@/components/dashboard/ActivityHeatmap";

export default async function AnalyticsPage() {
  const user = await getCurrentUser();

  const [trend, categoryBreakdown] = await Promise.all([
    getProductivityTrend(user.id),
    getCategoryBreakdown(user.id),
  ]);

  return (
    <main className="max-w-4xl mx-auto p-6 space-y-6">
      <div>
        <h1 className="text-xl font-semibold">Analytics</h1>
        <p className="text-sm text-muted-foreground">Your productivity at a glance</p>
      </div>

      <SummaryCards userId={user.id} />
      <ActivityHeatmap userId={user.id} />

      <div className="grid md:grid-cols-2 gap-4">
        <ProductivityTrendChart data={trend} />
        <CategoryBreakdownChart data={categoryBreakdown} />
      </div>
    </main>
  );
}