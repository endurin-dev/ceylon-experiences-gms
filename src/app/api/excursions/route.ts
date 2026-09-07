import { NextRequest, NextResponse } from "next/server";
import { ExcursionDifficulty } from "@prisma/client";
import { prisma } from "@/lib/prisma";
import { requirePermission } from "@/lib/permissions";

export async function GET(req: NextRequest) {
  try {
    await requirePermission("EXCURSIONS", "canView");
  } catch (e) {
    const message = e instanceof Error ? e.message : "FORBIDDEN";
    return NextResponse.json({ error: message }, { status: message === "UNAUTHENTICATED" ? 401 : 403 });
  }

  const q = req.nextUrl.searchParams.get("q")?.trim();
  const [excursions, guides] = await Promise.all([prisma.excursion.findMany({
    where: q
      ? { OR: [{ title: { contains: q, mode: "insensitive" } }, { category: { contains: q, mode: "insensitive" } }, { location: { contains: q, mode: "insensitive" } }] }
      : {},
    include: { guide: { select: { id: true, fullName: true } } },
    orderBy: { createdAt: "desc" },
  }), prisma.guide.findMany({ where: { status: "ACTIVE" }, select: { id: true, fullName: true }, orderBy: { fullName: "asc" } })]);

  return NextResponse.json({ excursions, guides });
}

export async function POST(req: NextRequest) {
  try {
    await requirePermission("EXCURSIONS", "canCreate");
  } catch (e) {
    const message = e instanceof Error ? e.message : "FORBIDDEN";
    return NextResponse.json({ error: message }, { status: message === "UNAUTHENTICATED" ? 401 : 403 });
  }

  const body = await req.json().catch(() => null);
  if (!body || typeof body.title !== "string" || !body.title.trim() || typeof body.description !== "string" || !body.description.trim()) {
    return NextResponse.json({ error: "title and description are required" }, { status: 400 });
  }

  const excursion = await prisma.excursion.create({ data: toExcursionData(body) });
  return NextResponse.json(excursion, { status: 201 });
}

function toExcursionData(body: Record<string, unknown>) {
  return {
    title: String(body.title).trim(),
    description: String(body.description).trim(),
    imageUrl: optionalString(body.imageUrl),
    category: optionalString(body.category),
    location: optionalString(body.location),
    durationHours: optionalNumber(body.durationHours),
    difficulty: body.difficulty === "EASY" || body.difficulty === "MODERATE" || body.difficulty === "CHALLENGING" ? body.difficulty as ExcursionDifficulty : null,
    price: optionalNumber(body.price),
    currency: optionalString(body.currency) || "$",
    isActive: body.isActive !== false,
    guideId: optionalString(body.guideId),
  };
}

function optionalString(value: unknown) {
  return typeof value === "string" && value.trim() ? value.trim() : null;
}

function optionalNumber(value: unknown) {
  if (value === "" || value == null) return null;
  const number = Number(value);
  return Number.isFinite(number) ? number : null;
}