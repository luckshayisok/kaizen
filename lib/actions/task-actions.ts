"use server";

import { prisma } from "@/lib/db";
import { TaskStatus } from "@prisma/client";
import { revalidatePath } from "next/cache";

// ---------- CREATE ----------
export async function createTask(data: {
  title: string;
  description?: string;
  date: string;        // ISO date string, e.g. "2026-08-22"
  categoryId?: string;
  duration?: number;    // minutes
  tagIds?: string[];
  userId: string;
}) {
  const task = await prisma.task.create({
    data: {
      title: data.title,
      description: data.description,
      date: new Date(data.date),
      categoryId: data.categoryId,
      duration: data.duration,
      userId: data.userId,
      tags: data.tagIds
        ? {
            create: data.tagIds.map((tagId) => ({ tagId })),
          }
        : undefined,
    },
  });

  revalidatePath("/"); // refresh dashboard/task list after mutation
  return task;
}

// ---------- UPDATE STATUS ----------
export async function updateTaskStatus(taskId: string, status: TaskStatus) {
  const task = await prisma.task.update({
    where: { id: taskId },
    data: { status },
  });

  revalidatePath("/");
  return task;
}

// ---------- UPDATE (general edit) ----------
export async function updateTask(
  taskId: string,
  data: Partial<{
    title: string;
    description: string;
    categoryId: string;
    duration: number;
    date: string;
  }>
) {
  const task = await prisma.task.update({
    where: { id: taskId },
    data: {
      ...data,
      date: data.date ? new Date(data.date) : undefined,
    },
  });

  revalidatePath("/");
  return task;
}

// ---------- DELETE ----------
export async function deleteTask(taskId: string) {
  await prisma.taskTag.deleteMany({ where: { taskId } }); // clear join rows first
  await prisma.task.delete({ where: { id: taskId } });

  revalidatePath("/");
}

// ---------- READ: tasks for a single date ----------
export async function getTasksForDate(userId: string, date: string) {
  return prisma.task.findMany({
    where: {
      userId,
      date: new Date(date),
    },
    include: {
      category: true,
      tags: { include: { tag: true } },
    },
    orderBy: { createdAt: "asc" },
  });
}

// ---------- READ: tasks for a date range (used by filters, weekly/monthly views) ----------
export async function getTasksInRange(
  userId: string,
  startDate: string,
  endDate: string,
  filters?: { categoryId?: string; status?: TaskStatus }
) {
  return prisma.task.findMany({
    where: {
      userId,
      date: { gte: new Date(startDate), lte: new Date(endDate) },
      categoryId: filters?.categoryId,
      status: filters?.status,
    },
    include: {
      category: true,
      tags: { include: { tag: true } },
    },
    orderBy: { date: "desc" },
  });
}

export async function updateTaskFull(
  taskId: string,
  data: {
    title: string;
    categoryId?: string;
    duration?: number;
    tagIds?: string[];
  }
) {
  await prisma.taskTag.deleteMany({ where: { taskId } });

  const task = await prisma.task.update({
    where: { id: taskId },
    data: {
      title: data.title,
      categoryId: data.categoryId || null,
      duration: data.duration ?? null,
      tags: data.tagIds?.length
        ? { create: data.tagIds.map((tagId) => ({ tagId })) }
        : undefined,
    },
  });

  revalidatePath("/");
  revalidatePath("/tasks");
  return task;
}