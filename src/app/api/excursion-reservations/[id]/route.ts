import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { requirePermission } from "@/lib/permissions";

type Params = { params: { id: string } };

export async function PATCH(req: NextRequest, { params }: Params) {
  try {
    await requirePermission("EXCURSIONS", "canEdit");
  } catch (e) {
    const message = e instanceof Error ? e.message : "FORBIDDEN";
    return NextResponse.json({ error: message }, { status: message === "UNAUTHENTICATED" ? 401 : 403 });
  }

  const body = await req.json().catch(() => null);
  const validStatuses = ["PENDING", "CONFIRMED", "CANCELLED", "COMPLETED"];
  if (!body || !validStatuses.includes(body.status) || (body.guideId !== null && typeof body.guideId !== "string")) {
    return NextResponse.json({ error: "A valid status and guide selection are required" }, { status: 400 });
  }

  const reservation = await prisma.excursionReservation.update({
    where: { id: params.id },
    data: {
      guideId: body.guideId || null,
      status: body.status,
      notes: typeof body.notes === "string" && body.notes.trim() ? body.notes.trim() : null,
    },
    include: { excursion: true, guide: { select: { id: true, fullName: true } } },
  });

  return NextResponse.json({ reservation });
}