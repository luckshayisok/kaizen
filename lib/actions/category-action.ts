"use server";

import { prisma } from "@/lib/db";
import { requireUserId } from "@/lib/require-user-id";
import { revalidatePath } from "next/cache";

export async function createCategory(name: string, color: string) {
  const userId = await requireUserId();
  await prisma.category.create({ data: { userId, name, color } });
  revalidatePath("/");
}

export async function deleteCategory(categoryId: string) {
  const userId = await requireUserId();
  // The database clears the category on its tasks, so the tasks themselves are kept.
  await prisma.category.deleteMany({ where: { id: categoryId, userId } });
  revalidatePath("/");
}
