import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { requirePermission } from "@/lib/permissions";

export async function GET() {
  try {
    await requirePermission("EXCURSIONS", "canView");
  } catch (e) {
    const message = e instanceof Error ? e.message : "FORBIDDEN";
    return NextResponse.json({ error: message }, { status: message === "UNAUTHENTICATED" ? 401 : 403 });
  }

  const reservations = await prisma.excursionReservation.findMany({
    include: {
      excursion: true,
      guest: { select: { id: true, fullName: true, phoneNumber: true, email: true } },
      guide: { select: { id: true, fullName: true } },
    },
    orderBy: [{ reservedDate: "asc" }, { createdAt: "desc" }],
  });
  const guides = await prisma.guide.findMany({
    where: { status: "ACTIVE" },
    select: { id: true, fullName: true },
    orderBy: { fullName: "asc" },
  });
  return NextResponse.json({ reservations, guides });
}