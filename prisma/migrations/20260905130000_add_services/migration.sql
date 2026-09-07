ALTER TYPE "ModuleName" ADD VALUE 'SERVICES';

CREATE TABLE "Service" (
    "id" TEXT NOT NULL,
    "title" TEXT NOT NULL,
    "description" TEXT NOT NULL,
    "category" TEXT NOT NULL,
    "details" TEXT[] NOT NULL,
    "icon" TEXT NOT NULL DEFAULT 'Sparkles',
    "accent" TEXT NOT NULL DEFAULT 'from-[#1769aa] to-[#0a84ff]',
    "isActive" BOOLEAN NOT NULL DEFAULT true,
    "guideId" TEXT,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,
    CONSTRAINT "Service_pkey" PRIMARY KEY ("id")
);

CREATE TABLE "ServiceReservation" (
    "id" TEXT NOT NULL,
    "serviceId" TEXT NOT NULL,
    "guestId" TEXT NOT NULL,
    "guideId" TEXT,
    "reservedDate" TIMESTAMP(3) NOT NULL,
    "status" "BookingStatus" NOT NULL DEFAULT 'PENDING',
    "notes" TEXT,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,
    CONSTRAINT "ServiceReservation_pkey" PRIMARY KEY ("id")
);

CREATE INDEX "Service_isActive_createdAt_idx" ON "Service"("isActive", "createdAt");
CREATE INDEX "Service_category_idx" ON "Service"("category");
CREATE INDEX "Service_guideId_idx" ON "Service"("guideId");
CREATE INDEX "ServiceReservation_guestId_reservedDate_idx" ON "ServiceReservation"("guestId", "reservedDate");
CREATE INDEX "ServiceReservation_guideId_reservedDate_idx" ON "ServiceReservation"("guideId", "reservedDate");
CREATE INDEX "ServiceReservation_status_reservedDate_idx" ON "ServiceReservation"("status", "reservedDate");

ALTER TABLE "Service" ADD CONSTRAINT "Service_guideId_fkey" FOREIGN KEY ("guideId") REFERENCES "Guide"("id") ON DELETE SET NULL ON UPDATE CASCADE;
ALTER TABLE "ServiceReservation" ADD CONSTRAINT "ServiceReservation_serviceId_fkey" FOREIGN KEY ("serviceId") REFERENCES "Service"("id") ON DELETE CASCADE ON UPDATE CASCADE;
ALTER TABLE "ServiceReservation" ADD CONSTRAINT "ServiceReservation_guestId_fkey" FOREIGN KEY ("guestId") REFERENCES "Guest"("id") ON DELETE CASCADE ON UPDATE CASCADE;
ALTER TABLE "ServiceReservation" ADD CONSTRAINT "ServiceReservation_guideId_fkey" FOREIGN KEY ("guideId") REFERENCES "Guide"("id") ON DELETE SET NULL ON UPDATE CASCADE;