import "dotenv/config";
import { prisma } from "@/lib/db";

async function main() {
  const email = "lakshyamaheshwari870@gmail.com";
  const user = await prisma.user.findUniqueOrThrow({ where: { email } });

  const newCategories = [
    { name: "Fitness", color: "#ef4444" },
    { name: "Finance", color: "#14b8a6" },
    { name: "Social", color: "#ec4899" },
    { name: "Chores", color: "#6b7280" },
    { name: "Creative", color: "#f97316" },
    { name: "Side Project", color: "#84cc16" },
  ];

  for (const c of newCategories) {
    await prisma.category.upsert({
      where: { userId_name: { userId: user.id, name: c.name } },
      update: {},
      create: { ...c, userId: user.id },
    });
  }

  console.log("Done — categories backfilled for", email);
}

main()
  .catch((e) => {
    console.error(e);
    process.exit(1);
  })
  .finally(() => process.exit(0));