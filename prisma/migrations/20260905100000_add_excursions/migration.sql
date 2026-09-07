ALTER TYPE "ModuleName" ADD VALUE 'EXCURSIONS';

CREATE TYPE "ExcursionDifficulty" AS ENUM ('EASY', 'MODERATE', 'CHALLENGING');

CREATE TABLE "Excursion" (
    "id" TEXT NOT NULL,
    "title" TEXT NOT NULL,
    "description" TEXT NOT NULL,
    "imageUrl" TEXT,
    "category" TEXT,
    "location" TEXT,
    "durationHours" DOUBLE PRECISION,
    "difficulty" "ExcursionDifficulty",
    "price" DOUBLE PRECISION,
    "currency" TEXT DEFAULT '$',
    "isActive" BOOLEAN NOT NULL DEFAULT true,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "Excursion_pkey" PRIMARY KEY ("id")
);

CREATE INDEX "Excursion_isActive_createdAt_idx" ON "Excursion"("isActive", "createdAt");
CREATE INDEX "Excursion_category_idx" ON "Excursion"("category");