import "server-only";

import { prisma } from "@/lib/db";
import { addDays, toDbDate, weekday } from "@/lib/date-utils";
import { Prisma, TaskStatus } from "@prisma/client";

const CARRY_OVER_DAYS = 14;

const taskDetails = {
  category: true,
  tags: { include: { tag: true } },
} satisfies Prisma.TaskInclude;

// Today's tasks, plus one-off tasks from the last two weeks that never got done.
// Missed repeating tasks are left behind: a new copy is added each day anyway.
export function todayListFilter(userId: string, today: string): Prisma.TaskWhereInput {
  return {
    userId,
    OR: [
      { date: toDbDate(today) },
      {
        date: { gte: toDbDate(addDays(today, -CARRY_OVER_DAYS)), lt: toDbDate(today) },
        status: { not: TaskStatus.DONE },
        repeatingTaskId: null,
      },
    ],
  };
}

export async function getTodayList(userId: string, today: string) {
  await addRepeatingTasks(userId, today);
  return prisma.task.findMany({
    where: todayListFilter(userId, today),
    include: taskDetails,
    orderBy: [{ date: "asc" }, { createdAt: "asc" }],
  });
}

// Adds today's copy of each repeating task, once per day.
async function addRepeatingTasks(userId: string, today: string) {
  const date = toDbDate(today);
  const due = await prisma.repeatingTask.findMany({
    where: {
      userId,
      stoppedAt: null,
      startDate: { lte: date },
      weekdays: { has: weekday(today) },
      OR: [{ lastAddedOn: null }, { lastAddedOn: { lt: date } }],
    },
    orderBy: { createdAt: "asc" },
  });
  if (due.length === 0) return;

  await prisma.$transaction([
    prisma.task.createMany({
      data: due.map((r) => ({
        title: r.title,
        duration: r.duration,
        categoryId: r.categoryId,
        userId,
        date,
        repeatingTaskId: r.id,
      })),
      skipDuplicates: true,
    }),
    prisma.repeatingTask.updateMany({
      where: { id: { in: due.map((r) => r.id) } },
      data: { lastAddedOn: date },
    }),
  ]);
}

export async function getUpcomingTasks(userId: string, today: string) {
  return prisma.task.findMany({
    where: { userId, date: { gt: toDbDate(today) }, status: { not: TaskStatus.DONE } },
    select: { id: true, title: true, date: true },
    orderBy: [{ date: "asc" }, { createdAt: "asc" }],
    take: 5,
  });
}

// Everything since startDate, including tasks planned for later.
export async function getTasksSince(
  userId: string,
  startDate: string,
  filters?: { categoryId?: string; status?: TaskStatus }
) {
  return prisma.task.findMany({
    where: {
      userId,
      date: { gte: toDbDate(startDate) },
      categoryId: filters?.categoryId,
      status: filters?.status,
    },
    include: taskDetails,
    orderBy: [{ date: "desc" }, { createdAt: "asc" }],
  });
}

export async function getRepeatingTasks(userId: string) {
  return prisma.repeatingTask.findMany({
    where: { userId, stoppedAt: null },
    select: { id: true, title: true, duration: true, weekdays: true },
    orderBy: { createdAt: "asc" },
  });
}

export async function getCategories(userId: string) {
  return prisma.category.findMany({ where: { userId }, orderBy: { name: "asc" } });
}

export async function getTags(userId: string) {
  return prisma.tag.findMany({ where: { userId } });
}
