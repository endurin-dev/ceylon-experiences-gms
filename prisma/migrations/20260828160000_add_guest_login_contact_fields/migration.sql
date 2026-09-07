-- AlterTable
ALTER TABLE "Guest"
ADD COLUMN "username" TEXT,
ADD COLUMN "imoNumber" TEXT,
ADD COLUMN "telegramUsername" TEXT;

-- CreateIndex
CREATE UNIQUE INDEX "Guest_username_key" ON "Guest"("username");

-- CreateIndex
CREATE INDEX "Guest_username_idx" ON "Guest"("username");
