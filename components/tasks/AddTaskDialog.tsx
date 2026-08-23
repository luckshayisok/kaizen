"use client";

import { useState } from "react";
import { Plus, X } from "lucide-react";
import TaskForm from "./TaskForm";

type Props = {
  userId: string;
  date: string;
  categories: { id: string; name: string; color: string }[];
  tags: { id: string; name: string }[];
  trigger?: "fab" | "button";
};

export function AddTaskDialog({ userId, date, categories, tags, trigger = "button" }: Props) {
  const [open, setOpen] = useState(false);

  return (
    <>
      {trigger === "button" ? (
        <button
          onClick={() => setOpen(true)}
          className="inline-flex items-center gap-2 rounded-xl bg-primary px-4 py-2.5 text-sm font-semibold text-primary-foreground transition-opacity hover:opacity-90"
        >
          <Plus className="h-4 w-4" /> Add task
        </button>
      ) : (
        <button
          onClick={() => setOpen(true)}
          aria-label="Quick add task"
          className="fixed bottom-6 right-5 z-40 grid h-14 w-14 place-items-center rounded-full bg-primary text-primary-foreground shadow-lg transition-transform hover:scale-105 lg:bottom-8 lg:right-8"
        >
          <Plus className="h-6 w-6" />
        </button>
      )}

      {open && (
        <div className="fixed inset-0 z-50 grid place-items-center overflow-y-auto bg-black/40 p-4 backdrop-blur-sm">
          <div className="absolute inset-0" onClick={() => setOpen(false)} aria-hidden />

          <div className="relative w-full max-w-lg rounded-2xl border bg-card p-5 shadow-xl sm:p-6">
            <div className="grid grid-cols-[minmax(0,1fr)_auto] items-start gap-3">
              <div className="min-w-0">
                <h2 className="text-lg font-bold">Add a new task</h2>
                <p className="text-sm text-muted-foreground">Capture it now, do it today.</p>
              </div>
              <button
                onClick={() => setOpen(false)}
                aria-label="Close"
                className="rounded-lg p-1.5 text-muted-foreground transition-colors hover:bg-secondary"
              >
                <X className="h-4 w-4" />
              </button>
            </div>

            <div className="mt-5">
              <TaskForm
                userId={userId}
                date={date}
                categories={categories}
                tags={tags}
                onDone={() => setOpen(false)}
              />
            </div>
          </div>
        </div>
      )}
    </>
  );
}