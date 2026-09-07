import { NextRequest, NextResponse } from "next/server";
import { compare, hash } from "bcryptjs";
import { prisma } from "@/lib/prisma";
import { getCurrentUser } from "@/lib/permissions";
import { logAudit } from "@/lib/audit";

function unauthenticated() {
  return NextResponse.json({ error: "Unauthenticated" }, { status: 401 });
}

export async function GET() {
  const user = await getCurrentUser();
  if (!user) return unauthenticated();

  const profile = await prisma.user.findUnique({
    where: { id: user.id },
    select: { id: true, name: true, username: true, email: true, status: true, lastLoginAt: true, createdAt: true, role: { select: { id: true, name: true, description: true } } },
  });
  if (!profile) return unauthenticated();
  return NextResponse.json({ profile });
}

export async function PATCH(req: NextRequest) {
  const user = await getCurrentUser();
  if (!user) return unauthenticated();

  const body = await req.json().catch(() => null);
  const name = typeof body?.name === "string" ? body.name.trim() : "";
  const username = typeof body?.username === "string" ? body.username.trim().toLowerCase() : "";
  const email = typeof body?.email === "string" ? body.email.trim().toLowerCase() : "";
  if (!name || username.length < 3 || !/^\S+@\S+\.\S+$/.test(email)) return NextResponse.json({ error: "Enter a valid name, username, and email" }, { status: 400 });

  const duplicate = await prisma.user.findFirst({ where: { OR: [{ username }, { email }], id: { not: user.id } }, select: { id: true } });
  if (duplicate) return NextResponse.json({ error: "Username or email is already in use" }, { status: 409 });

  const profile = await prisma.user.update({ where: { id: user.id }, data: { name, username, email }, select: { id: true, name: true, username: true, email: true, status: true, lastLoginAt: true, createdAt: true, role: { select: { id: true, name: true, description: true } } } });
  await logAudit({ userId: user.id, action: "UPDATE", module: "PROFILE", recordId: user.id, details: { fields: ["name", "username", "email"] } });
  return NextResponse.json({ profile });
}

export async function PUT(req: NextRequest) {
  const user = await getCurrentUser();
  if (!user) return unauthenticated();

  const body = await req.json().catch(() => null);
  const currentPassword = typeof body?.currentPassword === "string" ? body.currentPassword : "";
  const newPassword = typeof body?.newPassword === "string" ? body.newPassword : "";
  const confirmPassword = typeof body?.confirmPassword === "string" ? body.confirmPassword : "";
  if (!currentPassword || newPassword.length < 8) return NextResponse.json({ error: "Current password and a new password of at least 8 characters are required" }, { status: 400 });
  if (newPassword !== confirmPassword) return NextResponse.json({ error: "New passwords do not match" }, { status: 400 });

  const account = await prisma.user.findUnique({ where: { id: user.id }, select: { passwordHash: true } });
  if (!account || !(await compare(currentPassword, account.passwordHash))) return NextResponse.json({ error: "Current password is incorrect" }, { status: 400 });
  await prisma.user.update({ where: { id: user.id }, data: { passwordHash: await hash(newPassword, 12) } });
  await logAudit({ userId: user.id, action: "PASSWORD_CHANGE", module: "PROFILE", recordId: user.id });
  return NextResponse.json({ success: true });
}