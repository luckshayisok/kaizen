import { getCurrentUser } from "@/lib/get-current-user";
import { getTasksInRange } from "@/lib/actions/task-actions";
import { getCategories, getTags } from "@/lib/actions/category-action";
import { toDateOnlyString } from "@/lib/date-utils";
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

  const today = new Date();
  const start = new Date(today);
  start.setDate(start.getDate() - 90); // last 90 days by default

  const tasks = await getTasksInRange(
    user.id,
    toDateOnlyString(start),
    toDateOnlyString(today),
    {
      categoryId: params.category,
      status: params.status as TaskStatus | undefined,
    }
  );

  return (
    <main className="max-w-3xl mx-auto p-6 space-y-6">
      <div>
        <h1 className="text-xl font-semibold">All tasks</h1>
        <p className="text-sm text-muted-foreground">Last 90 days</p>
      </div>

      <TaskFilters categories={categories} />

      <p className="text-xs text-muted-foreground">
        {tasks.length} task{tasks.length !== 1 ? "s" : ""}
      </p>

      <TaskList tasks={tasks} categories={categories} tags={tags} />
    </main>
  );
}