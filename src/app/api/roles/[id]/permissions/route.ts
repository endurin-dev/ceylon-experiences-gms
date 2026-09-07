import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import type { ModuleName } from "@prisma/client";
import { requirePermission } from "@/lib/permissions";

export async function PUT(req: NextRequest, { params }: { params: { id: string } }) {
  try { await requirePermission("ROLES", "canEdit"); } catch (e) { const message = e instanceof Error ? e.message : "FORBIDDEN"; return NextResponse.json({ error: message }, { status: message === "UNAUTHENTICATED" ? 401 : 403 }); }
  const role = await prisma.role.findUnique({ where: { id: params.id } });
  if (!role) return NextResponse.json({ error: "Role not found" }, { status: 404 });
  const body = await req.json().catch(() => null);
  if (!Array.isArray(body?.permissions)) return NextResponse.json({ error: "permissions must be an array" }, { status: 400 });
  const modules = new Set(Object.values((await import("@prisma/client")).ModuleName));
  const permissions = body.permissions.filter((item: any) => modules.has(item.module)).map((item: any) => ({ roleId: params.id, module: item.module as ModuleName, canView: Boolean(item.canView), canCreate: Boolean(item.canCreate), canEdit: Boolean(item.canEdit), canDelete: Boolean(item.canDelete), canImport: Boolean(item.canImport), canExport: Boolean(item.canExport) }));
  await prisma.$transaction([prisma.permission.deleteMany({ where: { roleId: params.id } }), prisma.permission.createMany({ data: permissions })]);
  return NextResponse.json({ success: true });
}