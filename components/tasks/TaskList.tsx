"use client";

import { useState, useTransition, useOptimistic } from "react";
import { updateTaskStatus, deleteTask } from "@/lib/actions/task-actions";
import { TaskStatus } from "@prisma/client";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { X, ClipboardList } from "lucide-react";
import { cn } from "@/lib/utils";
import { EditTaskDialog } from "./EditTaskDialog";

type Task = {
  id: string;
  title: string;
  status: TaskStatus;
  duration: number | null;
  category: { id: string; name: string; color: string } | null;
  tags: { tag: { id: string; name: string } }[];
};

type Props = {
  tasks: Task[];
  categories: { id: string; name: string; color: string }[];
  tags: { id: string; name: string }[];
};

const statusStyles: Record<TaskStatus, string> = {
  PENDING: "bg-white border-muted-foreground/30",
  IN_PROGRESS: "bg-yellow-400 border-yellow-400",
  DONE: "bg-emerald-500 border-emerald-500",
};

export default function TaskList({ tasks, categories, tags }: Props) {
  const [optimisticTasks, setOptimisticTasks] = useOptimistic(
    tasks,
    (state, update: { id: string; status?: TaskStatus; remove?: boolean }) => {
      if (update.remove) return state.filter((t) => t.id !== update.id);
      return state.map((t) => (t.id === update.id ? { ...t, status: update.status! } : t));
    }
  );
  const [, startTransition] = useTransition();

  function cycleStatus(task: Task) {
    const next: Record<TaskStatus, TaskStatus> = {
      PENDING: "IN_PROGRESS",
      IN_PROGRESS: "DONE",
      DONE: "PENDING",
    };
    const newStatus = next[task.status];

    startTransition(async () => {
      setOptimisticTasks({ id: task.id, status: newStatus });
      await updateTaskStatus(task.id, newStatus);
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
      {optimisticTasks.map((task) => (
        <Card key={task.id} className="transition-all hover:shadow-md hover:border-foreground/20">
          <CardContent className="flex items-center justify-between py-3 px-4">
            <div className="flex items-center gap-3">
              <button
                onClick={() => cycleStatus(task)}
                className={cn(
                  "w-5 h-5 rounded-full border-2 transition-all duration-300 shrink-0 hover:scale-110",
                  statusStyles[task.status]
                )}
                title={task.status}
              />
              <div>
                <p className={cn("text-sm font-medium", task.status === "DONE" && "line-through text-muted-foreground")}>
                  {task.title}
                </p>
                <div className="flex flex-wrap gap-1.5 mt-1">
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
                    <EditTaskDialog task={task} categories={categories} tags={tags} />
                    <Button
                    variant="ghost"
                    size="icon"
                    className="h-7 w-7 text-muted-foreground hover:text-red-500"
                    onClick={() => handleDelete(task.id)}
                    >
                    <X className="h-4 w-4" />
                    </Button>
                </div>
          </CardContent>
        </Card>
      ))}
    </div>
  );
}