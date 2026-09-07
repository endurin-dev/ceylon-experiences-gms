import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { requirePermission } from "@/lib/permissions";

function guard(error: unknown) { const message = error instanceof Error ? error.message : "FORBIDDEN"; return NextResponse.json({ error: message }, { status: message === "UNAUTHENTICATED" ? 401 : 403 }); }
type Params = { params: { id: string } };

export async function PATCH(req: NextRequest, { params }: Params) {
  try { await requirePermission("ROLES", "canEdit"); } catch (e) { return guard(e); }
  const role = await prisma.role.findUnique({ where: { id: params.id } });
  if (!role) return NextResponse.json({ error: "Role not found" }, { status: 404 });
  const body = await req.json().catch(() => null);
  if (!body?.name?.trim()) return NextResponse.json({ error: "Role name is required" }, { status: 400 });
  if (role.isSystem && body.name.trim().toUpperCase() !== role.name) return NextResponse.json({ error: "System role names cannot be changed" }, { status: 400 });
  try { const updated = await prisma.role.update({ where: { id: params.id }, data: { name: body.name.trim().toUpperCase(), description: typeof body.description === "string" ? body.description.trim() || null : null } }); return NextResponse.json(updated); } catch (e: unknown) { if (typeof e === "object" && e !== null && "code" in e && (e as { code: string }).code === "P2002") return NextResponse.json({ error: "A role with this name already exists" }, { status: 409 }); return NextResponse.json({ error: "Failed to update role" }, { status: 500 }); }
}

export async function DELETE(_: NextRequest, { params }: Params) {
  try { await requirePermission("ROLES", "canDelete"); } catch (e) { return guard(e); }
  const role = await prisma.role.findUnique({ where: { id: params.id }, include: { _count: { select: { users: true } } } });
  if (!role) return NextResponse.json({ error: "Role not found" }, { status: 404 });
  if (role.isSystem) return NextResponse.json({ error: "System roles cannot be deleted" }, { status: 400 });
  if (role._count.users > 0) return NextResponse.json({ error: "Move or delete users assigned to this role first" }, { status: 400 });
  await prisma.role.delete({ where: { id: params.id } });
  return NextResponse.json({ success: true });
}