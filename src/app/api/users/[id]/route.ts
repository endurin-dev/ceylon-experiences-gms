import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { getCurrentUser, requirePermission } from "@/lib/permissions";
import { hash } from "bcryptjs";

type Params = { params: { id: string } };
function authError(error: unknown) { const message = error instanceof Error ? error.message : "FORBIDDEN"; return NextResponse.json({ error: message }, { status: message === "UNAUTHENTICATED" ? 401 : 403 }); }
function uniqueError(error: unknown, fallback: string) { if (typeof error === "object" && error !== null && "code" in error && (error as { code: string }).code === "P2002") return NextResponse.json({ error: "Username or email is already in use" }, { status: 409 }); return NextResponse.json({ error: fallback }, { status: 500 }); }

export async function PATCH(req: NextRequest, { params }: Params) {
  try { await requirePermission("USERS", "canEdit"); } catch (e) { return authError(e); }
  const body = await req.json().catch(() => null);
  if (!body?.name?.trim() || !body?.username?.trim() || !body?.email?.trim() || !body?.roleId) return NextResponse.json({ error: "Name, username, email, and role are required" }, { status: 400 });
  const current = await getCurrentUser();
  if (current?.id === params.id && body.status === "INACTIVE") return NextResponse.json({ error: "You cannot deactivate your own account" }, { status: 400 });
  const data: Record<string, unknown> = { name: body.name.trim(), username: body.username.trim().toLowerCase(), email: body.email.trim().toLowerCase(), roleId: body.roleId, status: body.status === "INACTIVE" ? "INACTIVE" : "ACTIVE" };
  if (typeof body.password === "string" && body.password.length > 0) { if (body.password.length < 8) return NextResponse.json({ error: "Password must be at least 8 characters" }, { status: 400 }); data.passwordHash = await hash(body.password, 12); }
  try { const user = await prisma.user.update({ where: { id: params.id }, data, select: { id: true, name: true, username: true, email: true, status: true, role: { select: { id: true, name: true } } } }); return NextResponse.json(user); } catch (e) { return uniqueError(e, "Failed to update user"); }
}

export async function DELETE(_: NextRequest, { params }: Params) {
  try { await requirePermission("USERS", "canDelete"); } catch (e) { return authError(e); }
  const current = await getCurrentUser();
  if (current?.id === params.id) return NextResponse.json({ error: "You cannot delete your own account" }, { status: 400 });
  const user = await prisma.user.findUnique({ where: { id: params.id }, include: { role: true } });
  if (!user) return NextResponse.json({ error: "User not found" }, { status: 404 });
  if (user.role.isSystem) return NextResponse.json({ error: "System role users cannot be deleted" }, { status: 400 });
  await prisma.user.delete({ where: { id: params.id } });
  return NextResponse.json({ success: true });
}