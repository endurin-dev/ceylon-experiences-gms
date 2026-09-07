import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { getCurrentGuide } from "@/lib/guide-auth";

export async function GET() {
  const guide = await getCurrentGuide();
  if (!guide) return NextResponse.json({ error: "Unauthenticated" }, { status: 401 });
  const reservations = await prisma.serviceReservation.findMany({ where: { guideId: guide.id }, include: { service: true, guest: { select: { fullName: true, phoneNumber: true, email: true } } }, orderBy: { reservedDate: "asc" } });
  return NextResponse.json({ reservations });
}