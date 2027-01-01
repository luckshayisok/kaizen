import "server-only";

import { auth } from "@/auth";

// Server actions can be called directly, so each one has to check who is asking.
export async function requireUserId(): Promise<string> {
  const session = await auth();
  if (!session?.user?.id) throw new Error("You need to sign in first.");
  return session.user.id;
}
