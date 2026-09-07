import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { requirePermission } from "@/lib/permissions";
import type { ModuleName } from "@prisma/client";

function guard(error: unknown) { const message = error instanceof Error ? error.message : "FORBIDDEN"; return NextResponse.json({ error: message }, { status: message === "UNAUTHENTICATED" ? 401 : 403 }); }

export async function GET() {
  try { await requirePermission("ROLES", "canView"); } catch (e) { return guard(e); }
  const roles = await prisma.role.findMany({ include: { _count: { select: { users: true } }, permissions: { orderBy: { module: "asc" } } }, orderBy: { name: "asc" } });
  return NextResponse.json({ roles, modules: Object.values((await import("@prisma/client")).ModuleName) });
}

export async function POST(req: NextRequest) {
  try { await requirePermission("ROLES", "canCreate"); } catch (e) { return guard(e); }
  const body = await req.json().catch(() => null);
  if (!body?.name?.trim()) return NextResponse.json({ error: "Role name is required" }, { status: 400 });
  try { const role = await prisma.role.create({ data: { name: body.name.trim().toUpperCase(), description: typeof body.description === "string" ? body.description.trim() || null : null } }); return NextResponse.json(role, { status: 201 }); } catch (e: unknown) { if (typeof e === "object" && e !== null && "code" in e && (e as { code: string }).code === "P2002") return NextResponse.json({ error: "A role with this name already exists" }, { status: 409 }); return NextResponse.json({ error: "Failed to create role" }, { status: 500 }); }
}