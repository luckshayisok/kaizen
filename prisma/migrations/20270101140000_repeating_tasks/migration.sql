-- AlterTable
ALTER TABLE "Task" ADD COLUMN     "repeatingTaskId" TEXT;

-- CreateTable
CREATE TABLE "RepeatingTask" (
    "id" TEXT NOT NULL,
    "title" TEXT NOT NULL,
    "duration" INTEGER,
    "weekdays" INTEGER[],
    "startDate" DATE NOT NULL,
    "lastAddedOn" DATE,
    "stoppedAt" TIMESTAMP(3),
    "categoryId" TEXT,
    "userId" TEXT NOT NULL,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "RepeatingTask_pkey" PRIMARY KEY ("id")
);

-- CreateIndex
CREATE INDEX "RepeatingTask_userId_idx" ON "RepeatingTask"("userId");

-- CreateIndex
CREATE UNIQUE INDEX "Task_repeatingTaskId_date_key" ON "Task"("repeatingTaskId", "date");

-- AddForeignKey
ALTER TABLE "Task" ADD CONSTRAINT "Task_repeatingTaskId_fkey" FOREIGN KEY ("repeatingTaskId") REFERENCES "RepeatingTask"("id") ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "RepeatingTask" ADD CONSTRAINT "RepeatingTask_categoryId_fkey" FOREIGN KEY ("categoryId") REFERENCES "Category"("id") ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "RepeatingTask" ADD CONSTRAINT "RepeatingTask_userId_fkey" FOREIGN KEY ("userId") REFERENCES "User"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

