"use server";

import { prisma } from "@/lib/db";
import { requireUserId } from "@/lib/require-user-id";
import { fromDbDate, isDay, toDbDate, todayISO } from "@/lib/date-utils";
import { TaskStatus } from "@prisma/client";
import { revalidatePath } from "next/cache";

type TaskInput = {
  title: string;
  date: string; // "2027-01-08"
  categoryId?: string;
  duration?: number; // minutes
  tagIds?: string[];
};

// Checks the input, and drops any category or tag that belongs to someone else.
async function cleanInput(userId: string, input: TaskInput) {
  const title = String(input.title ?? "").trim();
  if (!title) throw new Error("A task needs a title.");
  if (!isDay(input.date)) throw new Error("That date is not valid.");

  const duration = Number(input.duration);
  const [category, tags] = await Promise.all([
    input.categoryId
      ? prisma.category.findFirst({ where: { id: input.categoryId, userId }, select: { id: true } })
      : null,
    input.tagIds?.length
      ? prisma.tag.findMany({ where: { id: { in: input.tagIds }, userId }, select: { id: true } })
      : [],
  ]);

  return {
    title,
    date: toDbDate(input.date),
    duration: Number.isInteger(duration) && duration > 0 && duration <= 1440 ? duration : null,
    categoryId: category?.id ?? null,
    tagIds: tags.map((t) => t.id),
  };
}

function refreshPages() {
  revalidatePath("/");
  revalidatePath("/tasks");
}

export async function createTask(input: TaskInput) {
  const userId = await requireUserId();
  const { tagIds, ...data } = await cleanInput(userId, input);

  await prisma.task.create({
    data: { ...data, userId, tags: { create: tagIds.map((tagId) => ({ tagId })) } },
  });
  refreshPages();
}

// The home page adds the day's copy the next time it loads.
export async function createRepeatingTask(input: Omit<TaskInput, "tagIds"> & { weekdays: number[] }) {
  const userId = await requireUserId();
  const { title, date, duration, categoryId } = await cleanInput(userId, input);
  const weekdays = [0, 1, 2, 3, 4, 5, 6].filter((d) => input.weekdays.includes(d));
  if (weekdays.length === 0) throw new Error("Pick at least one day.");

  await prisma.repeatingTask.create({
    data: { title, duration, categoryId, weekdays, startDate: date, userId },
  });
  refreshPages();
}

export async function stopRepeatingTask(id: string) {
  const userId = await requireUserId();
  await prisma.repeatingTask.updateMany({
    where: { id, userId, stoppedAt: null },
    data: { stoppedAt: new Date() },
  });
  refreshPages();
}

export async function updateTaskStatus(taskId: string, status: TaskStatus) {
  const userId = await requireUserId();
  if (!Object.values(TaskStatus).includes(status)) throw new Error("Unknown status.");

  const task = await prisma.task.findFirst({
    where: { id: taskId, userId },
    select: { repeatingTaskId: true },
  });
  if (task) {
    // A one-off task counts on the day it was finished. Repeating copies keep their own day.
    const moveToToday = status === TaskStatus.DONE && !task.repeatingTaskId;
    await prisma.task.updateMany({
      where: { id: taskId, userId },
      data: { status, ...(moveToToday && { date: toDbDate(todayISO()) }) },
    });
  }
  refreshPages();
}

export async function updateTask(taskId: string, input: TaskInput) {
  const userId = await requireUserId();
  const { tagIds, ...data } = await cleanInput(userId, input);

  const task = await prisma.task.findFirst({
    where: { id: taskId, userId },
    select: { date: true, repeatingTaskId: true },
  });
  if (task) {
    // A repeating copy moved to another day becomes a normal task, so it can't clash with that day's copy.
    const moved = fromDbDate(task.date) !== input.date;
    await prisma.$transaction([
      prisma.taskTag.deleteMany({ where: { taskId } }),
      prisma.task.update({
        where: { id: taskId, userId },
        data: {
          ...data,
          ...(moved && { repeatingTaskId: null }),
          tags: { create: tagIds.map((tagId) => ({ tagId })) },
        },
      }),
    ]);
  }
  refreshPages();
}

export async function deleteTask(taskId: string) {
  const userId = await requireUserId();
  await prisma.$transaction([
    prisma.taskTag.deleteMany({ where: { taskId, task: { userId } } }),
    prisma.task.deleteMany({ where: { id: taskId, userId } }),
  ]);
  refreshPages();
}
