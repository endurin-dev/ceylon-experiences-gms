import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { getCurrentGuest } from "@/lib/guest-auth";

export async function GET() {
  const guest = await getCurrentGuest();
  if (!guest) return NextResponse.json({ error: "Unauthenticated" }, { status: 401 });

  const reservations = await prisma.excursionReservation.findMany({
    where: { guestId: guest.id },
    include: { excursion: true, guide: { select: { id: true, fullName: true } } },
    orderBy: { reservedDate: "asc" },
  });
  return NextResponse.json({ reservations });
}

export async function POST(req: NextRequest) {
  const guest = await getCurrentGuest();
  if (!guest) return NextResponse.json({ error: "Unauthenticated" }, { status: 401 });

  const body = await req.json().catch(() => null);
  const date = typeof body?.reservedDate === "string" ? body.reservedDate : "";
  if (!body?.excursionId || !/^\d{4}-\d{2}-\d{2}$/.test(date)) {
    return NextResponse.json({ error: "excursionId and a valid reservation date are required" }, { status: 400 });
  }

  const reservedDate = new Date(`${date}T12:00:00.000Z`);
  if (Number.isNaN(reservedDate.getTime()) || reservedDate < new Date(new Date().toISOString().slice(0, 10) + "T00:00:00.000Z")) {
    return NextResponse.json({ error: "Reservation date must be today or later" }, { status: 400 });
  }

  const excursion = await prisma.excursion.findFirst({ where: { id: body.excursionId, isActive: true }, select: { id: true, guideId: true } });
  if (!excursion) return NextResponse.json({ error: "Excursion not found" }, { status: 404 });

  const reservation = await prisma.excursionReservation.create({
    data: { excursionId: excursion.id, guestId: guest.id, guideId: excursion.guideId, reservedDate },
    include: { excursion: true, guide: { select: { id: true, fullName: true } } },
  });
  return NextResponse.json({ reservation }, { status: 201 });
}