// lib/actions/category-action.ts
"use server";

import { prisma } from "@/lib/db";

export async function getCategories(userId: string) {
  return prisma.category.findMany({ where: { userId } });
}

export async function getTags(userId: string) {
  return prisma.tag.findMany({ where: { userId } });
}