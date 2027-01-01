"use client";

import { useState, useTransition } from "react";
import { updateTask } from "@/lib/actions/task-actions";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Badge } from "@/components/ui/badge";
import { fromDbDate } from "@/lib/date-utils";
import { cn } from "@/lib/utils";
import { Pencil, X } from "lucide-react";

type Task = {
  id: string;
  title: string;
  duration: number | null;
  date: Date;
  category: { id: string; name: string } | null;
  tags: { tag: { id: string; name: string } }[];
};

type Props = {
  task: Task;
  categories: { id: string; name: string; color: string }[];
  tags: { id: string; name: string }[];
};

export function EditTaskDialog(props: Props) {
  const [open, setOpen] = useState(false);

  return (
    <>
      <Button
        variant="ghost"
        size="icon"
        aria-label="Edit task"
        className="h-7 w-7 text-muted-foreground hover:text-foreground"
        onClick={() => setOpen(true)}
      >
        <Pencil className="h-3.5 w-3.5" />
      </Button>

      {open && <EditTaskForm {...props} onClose={() => setOpen(false)} />}
    </>
  );
}

// Mounted only while open, so it always starts from the task's current values.
function EditTaskForm({ task, categories, tags, onClose }: Props & { onClose: () => void }) {
  const [title, setTitle] = useState(task.title);
  const [categoryId, setCategoryId] = useState(task.category?.id ?? "");
  const [duration, setDuration] = useState(task.duration?.toString() ?? "");
  const [selectedTags, setSelectedTags] = useState<string[]>(
    task.tags.map((t) => t.tag.id)
  );
  const [date, setDate] = useState(fromDbDate(task.date));
  const [isPending, startTransition] = useTransition();

  function toggleTag(id: string) {
    setSelectedTags((prev) =>
      prev.includes(id) ? prev.filter((t) => t !== id) : [...prev, id]
    );
  }

  function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    if (!title.trim() || !date) return;

    startTransition(async () => {
      await updateTask(task.id, {
        title,
        date,
        categoryId: categoryId || undefined,
        duration: duration ? parseInt(duration) : undefined,
        tagIds: selectedTags,
      });
      onClose();
    });
  }

  return (
    <div className="fixed inset-0 z-50 grid place-items-center overflow-y-auto bg-black/40 p-4 backdrop-blur-sm">
      <div className="absolute inset-0" onClick={onClose} aria-hidden />

      <div className="relative w-full max-w-lg rounded-2xl border bg-card p-5 shadow-xl sm:p-6">
        <div className="grid grid-cols-[minmax(0,1fr)_auto] items-start gap-3">
          <h2 className="text-lg font-bold">Edit task</h2>
          <button
            onClick={onClose}
            aria-label="Close"
            className="rounded-lg p-1.5 text-muted-foreground hover:bg-secondary"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        <form onSubmit={handleSubmit} className="mt-5 space-y-4">
          <Input value={title} onChange={(e) => setTitle(e.target.value)} />

          <div className="flex gap-3">
            <Select value={categoryId} onValueChange={setCategoryId}>
              <SelectTrigger className="flex-1">
                <SelectValue placeholder="Category" />
              </SelectTrigger>
              <SelectContent>
                {categories.map((c) => (
                  <SelectItem key={c.id} value={c.id}>
                    {c.name}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>

            <Input
              type="number"
              placeholder="Minutes"
              value={duration}
              onChange={(e) => setDuration(e.target.value)}
              className="w-28"
            />
          </div>

          <label className="flex items-center gap-2 text-sm text-muted-foreground">
            Day
            <Input
              type="date"
              required
              value={date}
              onChange={(e) => setDate(e.target.value)}
              className="w-40 text-foreground"
            />
          </label>

          <div className={cn("flex flex-wrap gap-2", tags.length === 0 && "hidden")}>
            {tags.map((tag) => (
              <Badge
                key={tag.id}
                variant={selectedTags.includes(tag.id) ? "default" : "outline"}
                className="cursor-pointer select-none"
                onClick={() => toggleTag(tag.id)}
              >
                {tag.name}
              </Badge>
            ))}
          </div>

          <Button type="submit" disabled={isPending} className="w-full">
            {isPending ? "Saving..." : "Save changes"}
          </Button>
        </form>
      </div>
    </div>
  );
}