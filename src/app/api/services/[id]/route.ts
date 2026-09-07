import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { requirePermission } from "@/lib/permissions";

type Params = { params: { id: string } };

export async function PATCH(req: NextRequest, { params }: Params) {
  try { await requirePermission("SERVICES", "canEdit"); } catch (e) { const message = e instanceof Error ? e.message : "FORBIDDEN"; return NextResponse.json({ error: message }, { status: message === "UNAUTHENTICATED" ? 401 : 403 }); }
  const body = await req.json().catch(() => null);
  if (!body || typeof body.title !== "string" || !body.title.trim() || typeof body.description !== "string" || !body.description.trim() || typeof body.category !== "string" || !body.category.trim()) return NextResponse.json({ error: "title, description, and category are required" }, { status: 400 });
  const service = await prisma.service.update({ where: { id: params.id }, data: { title: body.title.trim(), description: body.description.trim(), category: body.category.trim(), details: Array.isArray(body.details) ? body.details.filter((item: unknown): item is string => typeof item === "string" && item.trim().length > 0).map((item: string) => item.trim()) : [], icon: typeof body.icon === "string" && body.icon.trim() ? body.icon : "Sparkles", accent: typeof body.accent === "string" && body.accent.trim() ? body.accent : "from-[#1769aa] to-[#0a84ff]", isActive: body.isActive !== false && body.isActive !== "false", guideId: typeof body.guideId === "string" && body.guideId.length > 0 ? body.guideId : null } });
  return NextResponse.json(service);
}

export async function DELETE(_: NextRequest, { params }: Params) {
  try { await requirePermission("SERVICES", "canDelete"); } catch (e) { const message = e instanceof Error ? e.message : "FORBIDDEN"; return NextResponse.json({ error: message }, { status: message === "UNAUTHENTICATED" ? 401 : 403 }); }
  await prisma.service.delete({ where: { id: params.id } });
  return NextResponse.json({ success: true });
}