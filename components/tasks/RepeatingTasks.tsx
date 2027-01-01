"use client";

import { useState, useTransition } from "react";
import { stopRepeatingTask } from "@/lib/actions/task-actions";
import { Button } from "@/components/ui/button";
import { Modal } from "@/components/Modal";
import { Repeat, X } from "lucide-react";

const DAY_NAMES = ["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"];

function describeDays(weekdays: number[]) {
  if (weekdays.length === 7) return "Every day";
  if (weekdays.join() === "1,2,3,4,5") return "Monday to Friday";
  return weekdays.map((d) => DAY_NAMES[d]).join(", ");
}

type Props = {
  tasks: { id: string; title: string; duration: number | null; weekdays: number[] }[];
};

export function RepeatingTasks({ tasks }: Props) {
  const [open, setOpen] = useState(false);
  const [isPending, startTransition] = useTransition();

  return (
    <>
      <Button variant="ghost" size="sm" className="px-2 sm:px-3" onClick={() => setOpen(true)} aria-label="Repeating tasks">
        <Repeat className="h-4 w-4 sm:mr-1.5" />
        <span className="hidden sm:inline">Repeating</span>
      </Button>

      {open && (
        <Modal>
          <div className="fixed inset-0 z-50 grid place-items-center overflow-y-auto bg-black/40 p-4 backdrop-blur-sm">
            <div className="absolute inset-0" onClick={() => setOpen(false)} aria-hidden />

            <div className="relative w-full max-w-md rounded-2xl border bg-card p-5 shadow-xl sm:p-6">
              <div className="grid grid-cols-[minmax(0,1fr)_auto] items-start gap-3">
                <div>
                  <h2 className="text-lg font-bold">Repeating tasks</h2>
                  <p className="text-sm text-muted-foreground">
                    These are added to your list on their days.
                  </p>
                </div>
                <button
                  onClick={() => setOpen(false)}
                  aria-label="Close"
                  className="rounded-lg p-1.5 text-muted-foreground hover:bg-secondary"
                >
                  <X className="h-4 w-4" />
                </button>
              </div>

              <div className="mt-4 max-h-80 space-y-2 overflow-y-auto">
                {tasks.length === 0 && (
                  <p className="py-4 text-sm text-muted-foreground">
                    Nothing repeats yet. Turn on &ldquo;Repeat&rdquo; when you add a task.
                  </p>
                )}
                {tasks.map((task) => (
                  <div key={task.id} className="flex items-center justify-between gap-3 rounded-lg border px-3 py-2">
                    <div className="min-w-0">
                      <p className="truncate text-sm font-medium">{task.title}</p>
                      <p className="text-xs text-muted-foreground">
                        {describeDays(task.weekdays)}
                        {task.duration && ` · ${task.duration}m`}
                      </p>
                    </div>
                    <Button
                      variant="ghost"
                      size="sm"
                      disabled={isPending}
                      className="text-muted-foreground hover:text-red-500"
                      onClick={() => startTransition(() => stopRepeatingTask(task.id))}
                    >
                      Stop
                    </Button>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </Modal>
      )}
    </>
  );
}
