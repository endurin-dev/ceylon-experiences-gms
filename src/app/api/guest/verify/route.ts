import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { hash } from "bcryptjs";
import { signGuestSession, normalizePhone, GUEST_COOKIE_NAME, GUEST_COOKIE_MAX_AGE } from "@/lib/guest-auth";

/**
 * POST /api/guest/verify
 * Body: { bookingId: string, username: string, whatsapp: string, imo?: string, telegram?: string, password: string, email?: string }
 *
 * No identity check against existing data — this is a data-capture step,
 * not authentication. The QR flow creates the guest's login credentials.
 */
export async function POST(req: NextRequest) {
  const body = await req.json().catch(() => null);
  const bookingId = typeof body?.bookingId === "string" ? body.bookingId : "";
  const username = typeof body?.username === "string" ? body.username.trim() : "";
  const whatsapp = typeof body?.whatsapp === "string" ? body.whatsapp.trim() : "";
  const imo = typeof body?.imo === "string" ? body.imo.trim() : "";
  const telegram = typeof body?.telegram === "string" ? body.telegram.trim() : "";
  const password = typeof body?.password === "string" ? body.password : "";
  const email = typeof body?.email === "string" ? body.email.trim() : "";

  if (!bookingId) {
    return NextResponse.json({ error: "Missing booking reference" }, { status: 400 });
  }

  if (!/^[a-zA-Z0-9_.-]{3,40}$/.test(username)) {
    return NextResponse.json({ error: "Username must be 3-40 characters and use only letters, numbers, dots, underscores, or hyphens" }, { status: 400 });
  }

  if (normalizePhone(whatsapp).length < 7) {
    return NextResponse.json({ error: "Enter a valid WhatsApp number" }, { status: 400 });
  }

  if (password.length < 8) {
    return NextResponse.json({ error: "Password must be at least 8 characters" }, { status: 400 });
  }

  if (email && !/^\S+@\S+\.\S+$/.test(email)) {
    return NextResponse.json({ error: "Enter a valid email address" }, { status: 400 });
  }

  const booking = await prisma.booking.findUnique({
    where: { id: bookingId },
    include: { guest: true },
  });

  if (!booking || !booking.guest) {
    return NextResponse.json({ error: "Booking not found" }, { status: 404 });
  }

  const passwordHash = await hash(password, 12);

  try {
    await prisma.guest.update({
      where: { id: booking.guest.id },
      data: {
        username,
        phoneNumber: whatsapp,
        phoneNormalized: normalizePhone(whatsapp),
        imoNumber: imo || null,
        telegramUsername: telegram || null,
        passwordHash,
        ...(email ? { email } : {}),
      },
    });
  } catch (e: any) {
    if (e?.code === "P2002") {
      return NextResponse.json({ error: "That username or WhatsApp number is already linked to another account" }, { status: 409 });
    }
    throw e;
  }

  const token = signGuestSession(booking.guest.id);
  const res = NextResponse.json({
    guestId: booking.guest.id,
    fullName: booking.guest.fullName,
    hasPassword: true,
  });
  res.cookies.set(GUEST_COOKIE_NAME, token, {
    httpOnly: true,
    secure: process.env.NODE_ENV === "production",
    sameSite: "lax",
    path: "/",
    maxAge: GUEST_COOKIE_MAX_AGE,
  });
  return res;
}