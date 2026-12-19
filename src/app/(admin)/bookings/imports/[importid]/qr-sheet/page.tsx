import { notFound } from "next/navigation";
import { prisma } from "@/lib/prisma";
import { QrSheetClient } from "./qr-sheet-client";

export default async function QrSheetPage({
  params,
}: {
  params: Promise<{ importid: string }>;
}) {
  const { importid } = await params;
  const imp = await prisma.excelImport.findUnique({
    where: { id: importid },
  });

  if (!imp || imp.destinationTable !== "BOOKINGS") notFound();

  const bookings = await prisma.booking.findMany({
    where: { importId: importid },
    include: { guest: true },
    orderBy: { createdAt: "asc" },
  });

  return (
    <QrSheetClient
      fileName={imp.fileName}
      bookings={bookings.map((booking) => ({
        id: booking.id,
        bookingReference: booking.bookingReference,
        guestName: booking.guest.fullName,
        clientsNameRaw: booking.clientsNameRaw,
      }))}
    />
  );
}
