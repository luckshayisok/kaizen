import { getCurrentUser } from "@/lib/get-current-user";
import { getTasksForDate } from "@/lib/actions/task-actions";
import { getCategories, getTags } from "@/lib/actions/category-action";
import { getProductivityTrend, getCategoryBreakdown } from "@/lib/actions/stat-actions";
import { todayISO } from "@/lib/date-utils";
import { Logo } from "@/components/Logo";
import TaskList from "@/components/tasks/TaskList";
import ActivityHeatmap from "@/components/dashboard/ActivityHeatmap";
import ProductivityTrendChart from "@/components/dashboard/ProductivityTrendChart";
import CategoryBreakdownChart from "@/components/dashboard/CategoryBreakdownChart";
import { signOut } from "@/auth";
import Link from "next/link";
import { Button } from "@/components/ui/button";
import { ListTodo } from "lucide-react";
import { AddTaskDialog } from "@/components/tasks/AddTaskDialog";
import ProgressCard from "@/components/dashboard/ProgressCard";
import StreakCard from "@/components/dashboard/StreakCard";
import { ThemeToggle } from "@/components/ThemeToggle";
import { CategoryManager } from "@/components/settings/CategoryManager";

export default async function HomePage() {
  const user = await getCurrentUser();
  const date = todayISO();

  const [tasks, categories, tags, trend, categoryBreakdown] = await Promise.all([
    getTasksForDate(user.id, date),
    getCategories(user.id),
    getTags(user.id),
    getProductivityTrend(user.id),
    getCategoryBreakdown(user.id),
  ]);

  const firstName = user.name?.split(" ")[0] ?? "there";

  return (
    <div className="min-h-screen w-full bg-gradient-to-b from-background via-background to-muted/30">
      <div className="min-h-screen w-full">
        {/* Header */}
        <header className="sticky top-0 z-50 flex items-center justify-between px-4 sm:px-8 py-3 sm:py-4 bg-background/80 backdrop-blur-md">
          <Logo />
          <nav className="flex items-center gap-0.5 sm:gap-1">
            <ThemeToggle />
            <CategoryManager userId={user.id} categories={categories} />
            <Link href="/tasks">
              <Button variant="ghost" size="sm" className="px-2 sm:px-3">
                <ListTodo className="h-4 w-4 sm:mr-1.5" />
                <span className="hidden sm:inline">All tasks</span>
              </Button>
            </Link>
            <form
              action={async () => {
                "use server";
                await signOut({ redirectTo: "/login" });
              }}
            >
              <Button variant="ghost" size="sm" type="submit" className="px-2 sm:px-3">
                <span className="hidden sm:inline">Sign out</span>
                <span className="sm:hidden">Out</span>
              </Button>
            </form>
          </nav>
        </header>

        {/* Main content */}
        <main className="px-4 sm:px-8 py-6 sm:py-8 max-w-7xl mx-auto space-y-6 sm:space-y-8">
          <h1 className="text-xl sm:text-2xl font-semibold">Hi, {firstName}</h1>

          <div className="grid lg:grid-cols-3 gap-6 sm:gap-8">
            {/* Left: Today's tasks */}
            <div className="lg:col-span-2 space-y-4">
              <h2 className="text-sm font-medium text-muted-foreground uppercase tracking-wide">
                Today&apos;s tasks
              </h2>
              <TaskList tasks={tasks} categories={categories} tags={tags} />
            </div>

            {/* Right: Add task */}
            <div className="space-y-4">
              <h2 className="text-sm font-medium text-muted-foreground uppercase tracking-wide">
                Add task
              </h2>
              <AddTaskDialog userId={user.id} date={date} categories={categories} tags={tags} />
            </div>
          </div>

          <div className="grid sm:grid-cols-2 gap-4">
            <ProgressCard userId={user.id} />
            <StreakCard userId={user.id} />
          </div>

          <ActivityHeatmap userId={user.id} />

          <div className="grid md:grid-cols-2 gap-4">
            <ProductivityTrendChart data={trend} />
            <CategoryBreakdownChart data={categoryBreakdown} />
          </div>
        </main>
      </div>
    </div>
  );
}