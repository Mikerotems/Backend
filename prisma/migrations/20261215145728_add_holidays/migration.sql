-- CreateEnum
CREATE TYPE "HolidayType" AS ENUM ('STATUTORY', 'CUSTOM');

-- CreateTable
CREATE TABLE "Holiday" (
    "id" TEXT NOT NULL,
    "workspaceId" TEXT NOT NULL,
    "name" TEXT NOT NULL,
    "date" DATE NOT NULL,
    "type" "HolidayType" NOT NULL DEFAULT 'CUSTOM',
    "description" TEXT,
    "isRecurring" BOOLEAN NOT NULL DEFAULT false,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "Holiday_pkey" PRIMARY KEY ("id")
);

-- CreateIndex
CREATE INDEX "Holiday_workspaceId_date_idx" ON "Holiday"("workspaceId", "date");

-- CreateIndex
CREATE UNIQUE INDEX "Holiday_workspaceId_date_name_key" ON "Holiday"("workspaceId", "date", "name");

-- AddForeignKey
ALTER TABLE "Holiday" ADD CONSTRAINT "Holiday_workspaceId_fkey" FOREIGN KEY ("workspaceId") REFERENCES "Workspace"("id") ON DELETE CASCADE ON UPDATE CASCADE;
