import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { getCurrentGuest } from "@/lib/guest-auth";

export async function GET() {
  const guest = await getCurrentGuest();
  if (!guest) return NextResponse.json({ error: "Unauthenticated" }, { status: 401 });
  const services = await prisma.service.findMany({ where: { isActive: true }, orderBy: [{ category: "asc" }, { createdAt: "desc" }] });
  return NextResponse.json({ services });
}