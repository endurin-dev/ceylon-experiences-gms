import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { getCurrentGuest } from "@/lib/guest-auth";

export async function GET() {
  const guest = await getCurrentGuest();
  if (!guest) return NextResponse.json({ error: "Unauthenticated" }, { status: 401 });
  const reservations = await prisma.serviceReservation.findMany({ where: { guestId: guest.id }, include: { service: true, guide: { select: { id: true, fullName: true } } }, orderBy: { reservedDate: "asc" } });
  return NextResponse.json({ reservations });
}

export async function POST(req: NextRequest) {
  const guest = await getCurrentGuest();
  if (!guest) return NextResponse.json({ error: "Unauthenticated" }, { status: 401 });
  const body = await req.json().catch(() => null);
  const date = typeof body?.reservedDate === "string" ? body.reservedDate : "";
  if (!body?.serviceId || !/^\d{4}-\d{2}-\d{2}$/.test(date)) return NextResponse.json({ error: "serviceId and a valid request date are required" }, { status: 400 });
  const reservedDate = new Date(`${date}T12:00:00.000Z`);
  if (Number.isNaN(reservedDate.getTime()) || reservedDate < new Date(new Date().toISOString().slice(0, 10) + "T00:00:00.000Z")) return NextResponse.json({ error: "Request date must be today or later" }, { status: 400 });
  const service = await prisma.service.findFirst({ where: { id: body.serviceId, isActive: true }, select: { id: true, guideId: true } });
  if (!service) return NextResponse.json({ error: "Service not found" }, { status: 404 });
  const reservation = await prisma.serviceReservation.create({ data: { serviceId: service.id, guestId: guest.id, guideId: service.guideId, reservedDate }, include: { service: true, guide: { select: { id: true, fullName: true } } } });
  return NextResponse.json({ reservation }, { status: 201 });
}