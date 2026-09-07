import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { requirePermission } from "@/lib/permissions";

export async function GET() {
  try { await requirePermission("SERVICES", "canView"); } catch (e) { const message = e instanceof Error ? e.message : "FORBIDDEN"; return NextResponse.json({ error: message }, { status: message === "UNAUTHENTICATED" ? 401 : 403 }); }
  const [services, guides] = await Promise.all([
    prisma.service.findMany({ include: { guide: { select: { id: true, fullName: true } } }, orderBy: { createdAt: "desc" } }),
    prisma.guide.findMany({ where: { status: "ACTIVE" }, select: { id: true, fullName: true }, orderBy: { fullName: "asc" } }),
  ]);
  return NextResponse.json({ services, guides });
}

export async function POST(req: NextRequest) {
  try { await requirePermission("SERVICES", "canCreate"); } catch (e) { const message = e instanceof Error ? e.message : "FORBIDDEN"; return NextResponse.json({ error: message }, { status: message === "UNAUTHENTICATED" ? 401 : 403 }); }
  const body = await req.json().catch(() => null);
  if (!body || typeof body.title !== "string" || !body.title.trim() || typeof body.description !== "string" || !body.description.trim() || typeof body.category !== "string" || !body.category.trim()) return NextResponse.json({ error: "title, description, and category are required" }, { status: 400 });
  const service = await prisma.service.create({ data: serviceData(body) });
  return NextResponse.json(service, { status: 201 });
}

function serviceData(body: Record<string, unknown>) {
  return { title: String(body.title).trim(), description: String(body.description).trim(), category: String(body.category).trim(), details: Array.isArray(body.details) ? body.details.filter((item): item is string => typeof item === "string" && item.trim().length > 0).map((item) => item.trim()) : [], icon: typeof body.icon === "string" && body.icon.trim() ? body.icon.trim() : "Sparkles", accent: typeof body.accent === "string" && body.accent.trim() ? body.accent.trim() : "from-[#1769aa] to-[#0a84ff]", isActive: body.isActive !== false && body.isActive !== "false", guideId: typeof body.guideId === "string" && body.guideId.length > 0 ? body.guideId : null };
}