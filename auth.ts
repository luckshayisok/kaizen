import NextAuth from "next-auth";
import { PrismaAdapter } from "@auth/prisma-adapter";
import { prisma } from "@/lib/db";
import { authConfig } from "./auth.config";

const DEFAULT_CATEGORIES = [
  { name: "Work", color: "#3b82f6" },
  { name: "Learning", color: "#8b5cf6" },
  { name: "Health", color: "#22c55e" },
  { name: "Personal", color: "#f59e0b" },
  { name: "Fitness", color: "#ef4444" },
  { name: "Finance", color: "#14b8a6" },
  { name: "Social", color: "#ec4899" },
  { name: "Chores", color: "#6b7280" },
  { name: "Creative", color: "#f97316" },
  { name: "Side Project", color: "#84cc16" },
];

export const { handlers, auth, signIn, signOut } = NextAuth({
  ...authConfig,
  adapter: PrismaAdapter(prisma),
  callbacks: {
    ...authConfig.callbacks,
    async jwt({ token, user }) {
      if (user) {
        token.id = user.id;
      }
      return token;
    },
    session({ session, token }) {
      if (session.user && token.id) {
        session.user.id = token.id as string;
      }
      return session;
    },
  },
  events: {
    async createUser({ user }) {
      if (!user.id) return;

      await prisma.category.createMany({
        data: DEFAULT_CATEGORIES.map((c) => ({ ...c, userId: user.id! })),
      });
    },
  },
});