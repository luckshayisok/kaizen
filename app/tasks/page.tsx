import { getCurrentUser } from "@/lib/get-current-user";
import { getCategories, getTags, getTasksSince } from "@/lib/queries";
import { addDays, todayISO } from "@/lib/date-utils";
import TaskFilters from "@/components/tasks/TaskFilters";
import TaskList from "@/components/tasks/TaskList";
import { TaskStatus } from "@prisma/client";

export default async function TasksPage({
  searchParams,
}: {
  searchParams: Promise<{ category?: string; status?: string }>;
}) {
  const user = await getCurrentUser();
  const params = await searchParams;

  const [categories, tags] = await Promise.all([
    getCategories(user.id),
    getTags(user.id),
  ]);

  const today = todayISO();

  const tasks = await getTasksSince(user.id, addDays(today, -90), {
    categoryId: params.category,
    status: params.status as TaskStatus | undefined,
  });

  return (
    <main className="max-w-3xl mx-auto p-6 space-y-6">
      <div>
        <h1 className="text-xl font-semibold">All tasks</h1>
        <p className="text-sm text-muted-foreground">Last 90 days, and anything planned ahead</p>
      </div>

      <TaskFilters categories={categories} />

      <p className="text-xs text-muted-foreground">
        {tasks.length} task{tasks.length !== 1 ? "s" : ""}
      </p>

      <TaskList tasks={tasks} today={today} categories={categories} tags={tags} />
    </main>
  );
}