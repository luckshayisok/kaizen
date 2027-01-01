"use client";

import { useState, useTransition } from "react";
import { createRepeatingTask, createTask } from "@/lib/actions/task-actions";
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
import { Card, CardContent } from "@/components/ui/card";
import { cn } from "@/lib/utils";

const DAYS = ["Sunday", "Monday", "Tuesday", "Wednesday", "Thursday", "Friday", "Saturday"];

type Props = {
  today: string;
  categories: { id: string; name: string; color: string }[];
  tags: { id: string; name: string }[];
  onDone?: () => void;
};

export default function TaskForm({ today, categories, tags, onDone }: Props) {
  const [title, setTitle] = useState("");
  const [categoryId, setCategoryId] = useState<string>("");
  const [duration, setDuration] = useState("");
  const [selectedTags, setSelectedTags] = useState<string[]>([]);
  const [date, setDate] = useState(today);
  const [repeats, setRepeats] = useState(false);
  const [weekdays, setWeekdays] = useState([0, 1, 2, 3, 4, 5, 6]);
  const [isPending, startTransition] = useTransition();

  function toggleTag(id: string) {
    setSelectedTags((prev) =>
      prev.includes(id) ? prev.filter((t) => t !== id) : [...prev, id]
    );
  }

  function toggleWeekday(day: number) {
    setWeekdays((prev) =>
      prev.includes(day) ? prev.filter((d) => d !== day) : [...prev, day]
    );
  }

  const canSubmit = title.trim() && date && (!repeats || weekdays.length > 0);

  function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    if (!canSubmit) return;

    startTransition(async () => {
      const task = {
        title,
        date,
        categoryId: categoryId || undefined,
        duration: duration ? parseInt(duration) : undefined,
      };
      if (repeats) await createRepeatingTask({ ...task, weekdays });
      else await createTask({ ...task, tagIds: selectedTags });
      onDone?.();
    });
  }

  return (
    <Card>
      <CardContent className="pt-6">
        <form onSubmit={handleSubmit} className="space-y-4">
          <Input
            placeholder="What do you want to do?"
            aria-label="Title"
            autoFocus
            value={title}
            onChange={(e) => setTitle(e.target.value)}
          />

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
              aria-label="Minutes"
              min={1}
              max={1440}
              value={duration}
              onChange={(e) => setDuration(e.target.value)}
              className="w-28"
            />
          </div>

          <div className="flex flex-wrap items-center gap-x-4 gap-y-2">
            <label className="flex items-center gap-2 text-sm text-muted-foreground">
              {repeats ? "Starts" : "Day"}
              <Input
                type="date"
                required
                value={date}
                onChange={(e) => setDate(e.target.value)}
                className="w-40 text-foreground"
              />
            </label>
            <label className="flex cursor-pointer items-center gap-2 text-sm">
              <input
                type="checkbox"
                checked={repeats}
                onChange={(e) => setRepeats(e.target.checked)}
                className="h-4 w-4 accent-emerald-500"
              />
              Repeat
            </label>
          </div>

          {repeats && (
            <div className="flex gap-1.5" role="group" aria-label="Repeat on">
              {DAYS.map((name, day) => (
                <button
                  key={name}
                  type="button"
                  aria-label={name}
                  aria-pressed={weekdays.includes(day)}
                  onClick={() => toggleWeekday(day)}
                  className={cn(
                    "h-8 w-8 rounded-full border text-xs font-medium transition-colors",
                    weekdays.includes(day)
                      ? "border-primary bg-primary text-primary-foreground"
                      : "text-muted-foreground hover:bg-secondary"
                  )}
                >
                  {name[0]}
                </button>
              ))}
            </div>
          )}

          <div className={cn("flex flex-wrap gap-2", (repeats || tags.length === 0) && "hidden")}>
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

          <Button type="submit" disabled={isPending || !canSubmit} className="w-full">
            {isPending ? "Adding..." : "Add Task"}
          </Button>
        </form>
      </CardContent>
    </Card>
  );
}