import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { getCurrentGuide } from "@/lib/guide-auth";

export async function GET() {
  const guide = await getCurrentGuide();
  if (!guide) return NextResponse.json({ error: "Unauthenticated" }, { status: 401 });

  const reservations = await prisma.excursionReservation.findMany({
    where: { guideId: guide.id },
    include: { excursion: true, guest: { select: { id: true, fullName: true, phoneNumber: true, email: true } } },
    orderBy: { reservedDate: "asc" },
  });
  return NextResponse.json({ reservations });
}