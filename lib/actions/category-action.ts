"use server";

import { prisma } from "@/lib/db";
import { revalidatePath } from "next/cache";

export async function getCategories(userId: string) {
  return prisma.category.findMany({ where: { userId }, orderBy: { name: "asc" } });
}

export async function getTags(userId: string) {
  return prisma.tag.findMany({ where: { userId } });
}

export async function createCategory(userId: string, name: string, color: string) {
  const category = await prisma.category.create({
    data: { userId, name, color },
  });
  revalidatePath("/");
  return category;
}

export async function updateCategory(categoryId: string, name: string, color: string) {
  const category = await prisma.category.update({
    where: { id: categoryId },
    data: { name, color },
  });
  revalidatePath("/");
  return category;
}

export async function deleteCategory(categoryId: string) {
  // Unlink tasks from this category rather than deleting them
  await prisma.task.updateMany({
    where: { categoryId },
    data: { categoryId: null },
  });
  await prisma.category.delete({ where: { id: categoryId } });
  revalidatePath("/");
}