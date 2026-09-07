ALTER TABLE "Excursion" ADD COLUMN "guideId" TEXT;

CREATE TABLE "ExcursionReservation" (
    "id" TEXT NOT NULL,
    "excursionId" TEXT NOT NULL,
    "guestId" TEXT NOT NULL,
    "guideId" TEXT,
    "reservedDate" TIMESTAMP(3) NOT NULL,
    "status" "BookingStatus" NOT NULL DEFAULT 'PENDING',
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "ExcursionReservation_pkey" PRIMARY KEY ("id")
);

CREATE INDEX "Excursion_guideId_idx" ON "Excursion"("guideId");
CREATE INDEX "ExcursionReservation_guestId_reservedDate_idx" ON "ExcursionReservation"("guestId", "reservedDate");
CREATE INDEX "ExcursionReservation_guideId_reservedDate_idx" ON "ExcursionReservation"("guideId", "reservedDate");
CREATE INDEX "ExcursionReservation_status_reservedDate_idx" ON "ExcursionReservation"("status", "reservedDate");

ALTER TABLE "Excursion" ADD CONSTRAINT "Excursion_guideId_fkey" FOREIGN KEY ("guideId") REFERENCES "Guide"("id") ON DELETE SET NULL ON UPDATE CASCADE;
ALTER TABLE "ExcursionReservation" ADD CONSTRAINT "ExcursionReservation_excursionId_fkey" FOREIGN KEY ("excursionId") REFERENCES "Excursion"("id") ON DELETE CASCADE ON UPDATE CASCADE;
ALTER TABLE "ExcursionReservation" ADD CONSTRAINT "ExcursionReservation_guestId_fkey" FOREIGN KEY ("guestId") REFERENCES "Guest"("id") ON DELETE CASCADE ON UPDATE CASCADE;
ALTER TABLE "ExcursionReservation" ADD CONSTRAINT "ExcursionReservation_guideId_fkey" FOREIGN KEY ("guideId") REFERENCES "Guide"("id") ON DELETE SET NULL ON UPDATE CASCADE;