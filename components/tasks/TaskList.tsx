"use client";

import { useTransition, useOptimistic } from "react";
import { updateTaskStatus, deleteTask } from "@/lib/actions/task-actions";
import { TaskStatus } from "@prisma/client";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Check, ClipboardList, Play, Repeat, X } from "lucide-react";
import { cn } from "@/lib/utils";
import { formatDay, fromDbDate } from "@/lib/date-utils";
import { EditTaskDialog } from "./EditTaskDialog";

type Task = {
  id: string;
  title: string;
  status: TaskStatus;
  duration: number | null;
  date: Date;
  repeatingTaskId: string | null;
  category: { id: string; name: string; color: string } | null;
  tags: { tag: { id: string; name: string } }[];
};

type Props = {
  tasks: Task[];
  today: string;
  categories: { id: string; name: string; color: string }[];
  tags: { id: string; name: string }[];
};

const statusStyles: Record<TaskStatus, string> = {
  PENDING: "border-muted-foreground/50",
  IN_PROGRESS: "bg-yellow-400 border-yellow-400",
  DONE: "bg-emerald-500 border-emerald-500 text-white",
};

export default function TaskList({ tasks, today, categories, tags }: Props) {
  const [optimisticTasks, setOptimisticTasks] = useOptimistic(
    tasks,
    (state, update: { id: string; status?: TaskStatus; remove?: boolean }) => {
      if (update.remove) return state.filter((t) => t.id !== update.id);
      return state.map((t) => (t.id === update.id ? { ...t, status: update.status! } : t));
    }
  );
  const [, startTransition] = useTransition();

  function setStatus(task: Task, status: TaskStatus) {
    startTransition(async () => {
      setOptimisticTasks({ id: task.id, status });
      await updateTaskStatus(task.id, status);
    });
  }

  function handleDelete(taskId: string) {
    startTransition(async () => {
      setOptimisticTasks({ id: taskId, remove: true });
      await deleteTask(taskId);
    });
  }

  if (optimisticTasks.length === 0) {
    return (
      <Card>
        <CardContent className="flex flex-col items-center justify-center text-center py-16 gap-2">
          <ClipboardList className="h-8 w-8 text-muted-foreground mb-2" />
          <p className="text-sm font-medium">No tasks for today.</p>
          <p className="text-sm text-muted-foreground">Add your first task for today!</p>
        </CardContent>
      </Card>
    );
  }

  return (
    <div className="space-y-2">
      {optimisticTasks.map((task) => {
        const day = fromDbDate(task.date);
        const isDone = task.status === "DONE";
        return (
          <Card key={task.id} className="transition-all hover:shadow-md hover:border-foreground/20">
            <CardContent className="flex items-center justify-between py-3 px-4">
              <div className="flex items-center gap-3">
                <button
                  onClick={() => setStatus(task, isDone ? "PENDING" : "DONE")}
                  aria-label={isDone ? `Mark "${task.title}" as not done` : `Mark "${task.title}" as done`}
                  className={cn(
                    "grid w-5 h-5 place-items-center rounded-full border-2 transition-all duration-300 shrink-0 hover:scale-110",
                    statusStyles[task.status]
                  )}
                >
                  {isDone && <Check className="h-3 w-3" strokeWidth={3} />}
                </button>
                <div>
                  <p className={cn("text-sm font-medium", isDone && "line-through text-muted-foreground")}>
                    {task.title}
                  </p>
                  <div className="flex flex-wrap gap-1.5 mt-1">
                    {day !== today && (
                      <span className={cn("text-[10px] self-center", !isDone && day < today ? "text-amber-500" : "text-muted-foreground")}>
                        {formatDay(day)}
                      </span>
                    )}
                    {task.repeatingTaskId && <Repeat className="h-3 w-3 self-center text-muted-foreground" aria-label="Repeats" />}
                    {task.category && (
                      <Badge variant="secondary" className="text-[10px] px-1.5 py-0" style={{ color: task.category.color }}>
                        {task.category.name}
                      </Badge>
                    )}
                    {task.duration && <span className="text-[10px] text-muted-foreground self-center">{task.duration}m</span>}
                    {task.tags.map((t) => (
                      <span key={t.tag.name} className="text-[10px] text-muted-foreground self-center">#{t.tag.name}</span>
                    ))}
                  </div>
                </div>
              </div>
                <div className="flex items-center gap-0.5">
                      {!isDone && (
                        <Button
                          variant="ghost"
                          size="icon"
                          className={cn("h-7 w-7", task.status === "IN_PROGRESS" ? "text-yellow-400" : "text-muted-foreground")}
                          aria-label="In progress"
                          aria-pressed={task.status === "IN_PROGRESS"}
                          title="In progress"
                          onClick={() => setStatus(task, task.status === "IN_PROGRESS" ? "PENDING" : "IN_PROGRESS")}
                        >
                          <Play className="h-3.5 w-3.5" />
                        </Button>
                      )}
                      <EditTaskDialog task={task} categories={categories} tags={tags} />
                      <Button
                      variant="ghost"
                      size="icon"
                      aria-label="Delete task"
                      className="h-7 w-7 text-muted-foreground hover:text-red-500"
                      onClick={() => handleDelete(task.id)}
                      >
                      <X className="h-4 w-4" />
                      </Button>
                  </div>
            </CardContent>
          </Card>
        );
      })}
    </div>
  );
}