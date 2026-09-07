import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { requirePermission } from "@/lib/permissions";

export async function GET() {
  try { await requirePermission("SERVICES", "canView"); } catch (e) { const message = e instanceof Error ? e.message : "FORBIDDEN"; return NextResponse.json({ error: message }, { status: message === "UNAUTHENTICATED" ? 401 : 403 }); }
  const [reservations, guides] = await Promise.all([
    prisma.serviceReservation.findMany({ include: { service: true, guest: { select: { fullName: true, phoneNumber: true, email: true } }, guide: { select: { id: true, fullName: true } } }, orderBy: [{ reservedDate: "asc" }, { createdAt: "desc" }] }),
    prisma.guide.findMany({ where: { status: "ACTIVE" }, select: { id: true, fullName: true }, orderBy: { fullName: "asc" } }),
  ]);
  return NextResponse.json({ reservations, guides });
}