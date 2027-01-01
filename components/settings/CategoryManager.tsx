"use client";

import { useState, useTransition } from "react";
import {
  createCategory,
  deleteCategory,
} from "@/lib/actions/category-action";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { Plus, X, Settings2 } from "lucide-react";
import { Modal } from "@/components/Modal";

type Category = { id: string; name: string; color: string };

const PALETTE = [
  "#3b82f6", "#8b5cf6", "#22c55e", "#f59e0b", "#ef4444",
  "#14b8a6", "#ec4899", "#6b7280", "#f97316", "#84cc16",
];

export function CategoryManager({
  categories,
}: {
  categories: Category[];
}) {
  const [open, setOpen] = useState(false);
  const [newName, setNewName] = useState("");
  const [newColor, setNewColor] = useState(PALETTE[0]);
  const [isPending, startTransition] = useTransition();

  function handleAdd(e: React.FormEvent) {
    e.preventDefault();
    if (!newName.trim()) return;
    startTransition(async () => {
      await createCategory(newName.trim(), newColor);
      setNewName("");
    });
  }

  function handleDelete(id: string) {
    startTransition(async () => {
      await deleteCategory(id);
    });
  }

  return (
    <>
      <Button variant="ghost" size="sm" className="px-2 sm:px-3" onClick={() => setOpen(true)} aria-label="Categories">
        <Settings2 className="h-4 w-4 sm:mr-1.5" />
        <span className="hidden sm:inline">Categories</span>
      </Button>

      {open && (
        <Modal>
        <div className="fixed inset-0 z-50 grid place-items-center overflow-y-auto bg-black/40 p-4 backdrop-blur-sm">
          <div className="absolute inset-0" onClick={() => setOpen(false)} aria-hidden />

          <div className="relative w-full max-w-md rounded-2xl border bg-card p-5 shadow-xl sm:p-6">
            <div className="grid grid-cols-[minmax(0,1fr)_auto] items-start gap-3">
              <h2 className="text-lg font-bold">Manage categories</h2>
              <button
                onClick={() => setOpen(false)}
                className="rounded-lg p-1.5 text-muted-foreground hover:bg-secondary"
              >
                <X className="h-4 w-4" />
              </button>
            </div>

            <div className="mt-4 space-y-2 max-h-64 overflow-y-auto">
              {categories.map((c) => (
                <div
                  key={c.id}
                  className="flex items-center justify-between rounded-lg border px-3 py-2"
                >
                  <div className="flex items-center gap-2">
                    <div
                      className="w-3 h-3 rounded-full"
                      style={{ background: c.color }}
                    />
                    <span className="text-sm">{c.name}</span>
                  </div>
                  <Button
                    variant="ghost"
                    size="icon"
                    className="h-6 w-6 text-muted-foreground hover:text-red-500"
                    onClick={() => handleDelete(c.id)}
                  >
                    <X className="h-3.5 w-3.5" />
                  </Button>
                </div>
              ))}
            </div>

            <form onSubmit={handleAdd} className="mt-4 space-y-3 border-t pt-4">
              <Input
                placeholder="New category name"
                value={newName}
                onChange={(e) => setNewName(e.target.value)}
              />
              <div className="flex flex-wrap gap-1.5">
                {PALETTE.map((color) => (
                  <button
                    key={color}
                    type="button"
                    onClick={() => setNewColor(color)}
                    className="w-6 h-6 rounded-full border-2 transition-transform hover:scale-110"
                    style={{
                      background: color,
                      borderColor: newColor === color ? "hsl(var(--foreground))" : "transparent",
                    }}
                  />
                ))}
              </div>
              <Button type="submit" disabled={isPending} className="w-full">
                <Plus className="h-4 w-4 mr-1.5" /> Add category
              </Button>
            </form>
          </div>
        </div>
        </Modal>
      )}
    </>
  );
}