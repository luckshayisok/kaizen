import { PrismaClient, TaskStatus } from "@prisma/client";
import { PrismaPg } from "@prisma/adapter-pg";

const adapter = new PrismaPg({ connectionString: process.env.DATABASE_URL });
const prisma = new PrismaClient({ adapter });

const CATEGORIES = [
  { name: "Work", color: "#3b82f6" },
  { name: "Learning", color: "#8b5cf6" },
  { name: "Health", color: "#22c55e" },
  { name: "Personal", color: "#f59e0b" },
];

const TAGS = ["urgent", "deep-work", "quick-win", "meeting", "admin"];

const TASK_TITLES = [
  "Fix bug in auth flow", "Write unit tests", "Team standup",
  "Read chapter on system design", "Morning run", "Grocery shopping",
  "Review PR", "Plan sprint", "Gym session", "Call with client",
  "Update documentation", "Debug production issue", "Learn Prisma",
  "Meal prep", "Journal writing",
];

function randomFrom<T>(arr: T[]): T {
  return arr[Math.floor(Math.random() * arr.length)];
}

async function main() {
  const user = await prisma.user.upsert({
    where: { email: "you@example.com" },
    update: {},
    create: { email: "you@example.com" },
  });

  const categories = await Promise.all(
    CATEGORIES.map((c) =>
      prisma.category.upsert({
        where: { userId_name: { userId: user.id, name: c.name } },
        update: {},
        create: { ...c, userId: user.id },
      })
    )
  );

  const tags = await Promise.all(
    TAGS.map((name) =>
      prisma.tag.upsert({
        where: { userId_name: { userId: user.id, name } },
        update: {},
        create: { name, userId: user.id },
      })
    )
  );

  const today = new Date();
  const daysBack = 60;

  for (let i = 0; i < daysBack; i++) {
    const date = new Date(today);
    date.setDate(date.getDate() - i);
    date.setHours(0, 0, 0, 0);

    // Skip some days randomly to simulate inconsistency (realistic streaks)
    if (Math.random() < 0.15) continue;

    const numTasks = Math.floor(Math.random() * 5) + 1;

    for (let t = 0; t < numTasks; t++) {
      const status = randomFrom([
        TaskStatus.DONE, TaskStatus.DONE, TaskStatus.DONE, // weighted toward done
        TaskStatus.PENDING, TaskStatus.IN_PROGRESS,
      ]);
      const duration = status === TaskStatus.DONE
        ? Math.floor(Math.random() * 90) + 15
        : null;

      const task = await prisma.task.create({
        data: {
          title: randomFrom(TASK_TITLES),
          status,
          date,
          duration,
          categoryId: randomFrom(categories).id,
          userId: user.id,
        },
      });

      // randomly attach 0-2 tags
      const numTags = Math.floor(Math.random() * 3);
      const shuffledTags = [...tags].sort(() => Math.random() - 0.5).slice(0, numTags);
      for (const tag of shuffledTags) {
        await prisma.taskTag.create({
          data: { taskId: task.id, tagId: tag.id },
        });
      }
    }
  }

  console.log(`Seeded ${daysBack} days of tasks for ${user.email}`);
}

main()
  .catch((e) => {
    console.error(e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });