import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { getCurrentUser, requirePermission } from "@/lib/permissions";
import { hash } from "bcryptjs";

function authError(error: unknown) {
  const message = error instanceof Error ? error.message : "FORBIDDEN";
  return NextResponse.json({ error: message }, { status: message === "UNAUTHENTICATED" ? 401 : 403 });
}

export async function GET(req: NextRequest) {
  try { await requirePermission("USERS", "canView"); } catch (e) { return authError(e); }
  const q = req.nextUrl.searchParams.get("q")?.trim();
  const users = await prisma.user.findMany({
    where: q ? { OR: [{ name: { contains: q, mode: "insensitive" } }, { username: { contains: q, mode: "insensitive" } }, { email: { contains: q, mode: "insensitive" } }] } : {},
    select: { id: true, name: true, username: true, email: true, status: true, role: { select: { id: true, name: true } }, lastLoginAt: true, createdAt: true },
    orderBy: { createdAt: "desc" },
  });
  const roles = await prisma.role.findMany({ select: { id: true, name: true }, orderBy: { name: "asc" } });
  return NextResponse.json({ users, roles });
}

export async function POST(req: NextRequest) {
  try { await requirePermission("USERS", "canCreate"); } catch (e) { return authError(e); }
  const body = await req.json().catch(() => null);
  if (!body?.name?.trim() || !body?.username?.trim() || !body?.email?.trim() || typeof body.password !== "string" || body.password.length < 8 || !body.roleId) return NextResponse.json({ error: "Name, username, email, password (8+ characters), and role are required" }, { status: 400 });
  try {
    const user = await prisma.user.create({ data: { name: body.name.trim(), username: body.username.trim().toLowerCase(), email: body.email.trim().toLowerCase(), passwordHash: await hash(body.password, 12), roleId: body.roleId, status: body.status === "INACTIVE" ? "INACTIVE" : "ACTIVE" }, select: { id: true, name: true, username: true, email: true, status: true, role: { select: { id: true, name: true } } } });
    return NextResponse.json(user, { status: 201 });
  } catch (e: unknown) {
    if (typeof e === "object" && e !== null && "code" in e && (e as { code: string }).code === "P2002") return NextResponse.json({ error: "Username or email is already in use" }, { status: 409 });
    return NextResponse.json({ error: "Failed to create user" }, { status: 500 });
  }
}
