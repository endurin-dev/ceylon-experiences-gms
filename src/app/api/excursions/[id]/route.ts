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
  if (!body || typeof body.title !== "string" || !body.title.trim() || typeof body.description !== "string" || !body.description.trim()) {
    return NextResponse.json({ error: "title and description are required" }, { status: 400 });
  }

  const excursion = await prisma.excursion.update({
    where: { id: params.id },
    data: {
      title: body.title.trim(),
      description: body.description.trim(),
      imageUrl: stringOrNull(body.imageUrl),
      category: stringOrNull(body.category),
      location: stringOrNull(body.location),
      durationHours: numberOrNull(body.durationHours),
      difficulty: ["EASY", "MODERATE", "CHALLENGING"].includes(body.difficulty) ? body.difficulty : null,
      price: numberOrNull(body.price),
      currency: stringOrNull(body.currency) || "$",
      isActive: body.isActive !== false,
      guideId: stringOrNull(body.guideId),
    },
  });
  return NextResponse.json(excursion);
}

export async function DELETE(_: NextRequest, { params }: Params) {
  try {
    await requirePermission("EXCURSIONS", "canDelete");
  } catch (e) {
    const message = e instanceof Error ? e.message : "FORBIDDEN";
    return NextResponse.json({ error: message }, { status: message === "UNAUTHENTICATED" ? 401 : 403 });
  }

  await prisma.excursion.delete({ where: { id: params.id } });
  return NextResponse.json({ success: true });
}

function stringOrNull(value: unknown) {
  return typeof value === "string" && value.trim() ? value.trim() : null;
}

function numberOrNull(value: unknown) {
  if (value === "" || value == null) return null;
  const number = Number(value);
  return Number.isFinite(number) ? number : null;
}