import { getCurrentUser } from "@/lib/get-current-user";
import { getCategories, getRepeatingTasks, getTags, getTodayList, getUpcomingTasks } from "@/lib/queries";
import { getProductivityTrend, getCategoryBreakdown } from "@/lib/stats";
import { formatDay, fromDbDate, todayISO } from "@/lib/date-utils";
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
import { RepeatingTasks } from "@/components/tasks/RepeatingTasks";

export default async function HomePage() {
  const user = await getCurrentUser();
  const today = todayISO();

  const [tasks, upcoming, repeatingTasks, categories, tags, trend, categoryBreakdown] = await Promise.all([
    getTodayList(user.id, today),
    getUpcomingTasks(user.id, today),
    getRepeatingTasks(user.id),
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
          <Logo className="max-sm:[&>span]:hidden" />
          <nav className="flex items-center gap-0.5 sm:gap-1">
            <ThemeToggle />
            <RepeatingTasks tasks={repeatingTasks} />
            <CategoryManager categories={categories} />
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
              <TaskList tasks={tasks} today={today} categories={categories} tags={tags} />
            </div>

            {/* Right: Add task */}
            <div className="space-y-4">
              <h2 className="text-sm font-medium text-muted-foreground uppercase tracking-wide">
                Add task
              </h2>
              <AddTaskDialog today={today} categories={categories} tags={tags} />

              {upcoming.length > 0 && (
                <div className="space-y-2 pt-2">
                  <h2 className="text-sm font-medium text-muted-foreground uppercase tracking-wide">
                    Coming up
                  </h2>
                  <ul className="space-y-1.5">
                    {upcoming.map((task) => (
                      <li key={task.id} className="flex justify-between gap-3 text-sm">
                        <span className="min-w-0 truncate">{task.title}</span>
                        <span className="shrink-0 text-muted-foreground">{formatDay(fromDbDate(task.date))}</span>
                      </li>
                    ))}
                  </ul>
                </div>
              )}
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