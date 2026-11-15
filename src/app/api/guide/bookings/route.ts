import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { getCurrentGuide } from "@/lib/guide-auth";

export async function GET() {
  const guide = await getCurrentGuide();
  if (!guide) return NextResponse.json({ error: "Unauthenticated" }, { status: 401 });

  const bookings = await prisma.booking.findMany({
    where: { guideId: guide.id },
    include: {
      guest: { select: { id: true, fullName: true, phoneNumber: true, email: true } },
      hotel: { select: { id: true, name: true, city: true, phoneNumber: true } },
      import: { select: { id: true, fileName: true, createdAt: true } },
    },
    orderBy: [{ checkInDate: "asc" }],
  });

  return NextResponse.json({ guide, bookings });
}