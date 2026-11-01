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
async function handle(req: NextRequest) {
  const body = await req.json().catch(() => null);
  const bookingId = typeof body?.bookingId === "string" ? body.bookingId : "";
  const username = typeof body?.username === "string" ? body.username.trim() : "";
  const whatsapp = typeof body?.whatsapp === "string" ? body.whatsapp.trim() : "";
  const imo = typeof body?.imo === "string" ? body.imo.trim() : "";
  const telegram = typeof body?.telegram === "string" ? body.telegram.trim() : "";
  const password = typeof body?.password === "string" ? body.password : "";
  const email = typeof body?.email === "string" ? body.email.trim() : "";

  if (!bookingId) {
    return NextResponse.json({ error: "Не найден номер брони" }, { status: 400 });
  }

  if (!/^[a-zA-Z0-9_.-]{3,40}$/.test(username)) {
    return NextResponse.json(
      { error: "Имя пользователя: от 3 до 40 символов, только латинские буквы, цифры, точка, подчёркивание или дефис" },
      { status: 400 }
    );
  }

  if (normalizePhone(whatsapp).length < 7) {
    return NextResponse.json({ error: "Введите корректный номер WhatsApp" }, { status: 400 });
  }

  // No password restrictions: any non-empty password is accepted.
  if (!password) {
    return NextResponse.json({ error: "Придумайте пароль" }, { status: 400 });
  }

  if (email && !/^\S+@\S+\.\S+$/.test(email)) {
    return NextResponse.json({ error: "Введите корректный адрес электронной почты" }, { status: 400 });
  }

  const booking = await prisma.booking.findUnique({
    where: { id: bookingId },
    include: { guest: true },
  });

  if (!booking || !booking.guest) {
    return NextResponse.json({ error: "Бронь не найдена" }, { status: 404 });
  }

  const token = signGuestSession(booking.guest.id);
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
      return NextResponse.json(
        { error: "Это имя пользователя или номер WhatsApp уже привязан к другому аккаунту" },
        { status: 409 }
      );
    }
    throw e;
  }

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

export async function POST(req: NextRequest) {
  try {
    return await handle(req);
  } catch (e) {
    // Always answer with JSON so the form never gets an empty body.
    console.error("[guest/verify] failed:", e);
    return NextResponse.json(
      { error: "Ошибка сервера. Попробуйте ещё раз или напишите нам." },
      { status: 500 }
    );
  }
}