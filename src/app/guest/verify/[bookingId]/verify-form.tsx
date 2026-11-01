"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { Playfair_Display } from "next/font/google";

const display = Playfair_Display({
  subsets: ["latin", "cyrillic"],
  weight: ["700", "800"],
});

interface BookingSummary {
  bookingReference: string;
  guestNameMasked: string;
  hotelName: string | null;
  checkIn: string;
  checkOut: string;
}

/* Palette: lagoon + mango sunset
   lagoon deep  #0B3A40   lagoon  #14656B   mint mist #EAF5F2
   mango        #FF9F43   coral   #FF5E5B   ink       #0F2A2E   muted #6B8286 */

function SameTick({
  checked,
  onChange,
}: {
  checked: boolean;
  onChange: (v: boolean) => void;
}) {
  return (
    <label className="mt-3 flex min-h-[48px] cursor-pointer select-none items-center gap-3">
      <input
        type="checkbox"
        checked={checked}
        onChange={(e) => onChange(e.target.checked)}
        className="peer sr-only"
      />
      <span
        className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full border-2 border-[#B9D3CE] bg-white text-transparent transition peer-checked:border-transparent peer-checked:bg-gradient-to-br peer-checked:from-[#14656B] peer-checked:to-[#1FA38F] peer-checked:text-white peer-focus-visible:ring-4 peer-focus-visible:ring-[#FF9F43]/40"
        aria-hidden
      >
        <svg viewBox="0 0 24 24" className="h-5 w-5" fill="none" stroke="currentColor" strokeWidth="3.5" strokeLinecap="round" strokeLinejoin="round">
          <path d="M5 12.5l4.5 4.5L19 7.5" />
        </svg>
      </span>
      <span className="text-base font-semibold leading-tight text-[#0F2A2E]">
        Тот же номер, что и Telegram
        <span className="mt-0.5 block text-[13px] font-normal text-[#8AA0A3]">
          Same number as Telegram
        </span>
      </span>
    </label>
  );
}

const inputCls =
  "h-16 w-full rounded-2xl border-2 border-[#A9C8C2] bg-[#EAF5F2] px-4 text-xl font-medium text-[#0F2A2E] outline-none transition placeholder:text-[#9DB5B8] focus:border-[#FF9F43] focus:bg-white focus:ring-4 focus:ring-[#FF9F43]/25 disabled:bg-[#DCE9E6] disabled:text-[#8AA0A3]";

const COUNTRY_CODE = "+7";

/* keep only the 10 local digits; accepts pasted +7 / 8 / 7 prefixes */
function cleanDigits(v: string) {
  let d = v.replace(/\D/g, "");
  if (d.length > 10 && (d.startsWith("7") || d.startsWith("8"))) d = d.slice(1);
  return d.slice(0, 10);
}

function formatDigits(d: string) {
  return [d.slice(0, 3), d.slice(3, 6), d.slice(6, 8), d.slice(8, 10)]
    .filter(Boolean)
    .join(" ");
}

function fullNumber(d: string) {
  return d ? `${COUNTRY_CODE}${d}` : "";
}

function PhoneInput({
  value,
  onChange,
  disabled,
  placeholder = "900 123 45 67",
  autoComplete,
}: {
  value: string;
  onChange: (digits: string) => void;
  disabled?: boolean;
  placeholder?: string;
  autoComplete?: string;
}) {
  return (
    <div
      className={`flex h-16 w-full items-center overflow-hidden rounded-2xl border-2 transition focus-within:border-[#FF9F43] focus-within:bg-white focus-within:ring-4 focus-within:ring-[#FF9F43]/25 ${
        disabled
          ? "border-[#C5D8D4] bg-[#DCE9E6]"
          : "border-[#A9C8C2] bg-[#EAF5F2]"
      }`}
    >
      <span className="flex h-full shrink-0 items-center border-r-2 border-[#A9C8C2] bg-[#D6EAE5] px-4 text-xl font-bold text-[#0B3A40]">
        {COUNTRY_CODE}
      </span>
      <input
        type="tel"
        inputMode="tel"
        value={formatDigits(value)}
        onChange={(e) => onChange(cleanDigits(e.target.value))}
        disabled={disabled}
        placeholder={placeholder}
        autoComplete={autoComplete}
        className="h-full min-w-0 flex-1 bg-transparent px-4 text-xl font-medium text-[#0F2A2E] outline-none placeholder:text-[#9DB5B8] disabled:text-[#8AA0A3]"
      />
    </div>
  );
}

function Field({
  ru,
  en,
  hint,
  children,
}: {
  ru: string;
  en: string;
  hint?: { ru: string; en: string };
  children: React.ReactNode;
}) {
  return (
    <div>
      <div className="mb-2 text-lg font-bold leading-tight text-[#0B3A40]">
        {ru}
        <span className="mt-0.5 block text-[13px] font-normal text-[#8AA0A3]">{en}</span>
      </div>
      {hint && (
        <p className="mb-2 text-sm leading-snug text-[#6B8286]">
          {hint.ru}
          <span className="block text-[12px] text-[#8AA0A3]">{hint.en}</span>
        </p>
      )}
      {children}
    </div>
  );
}

export default function GuestVerifyForm({
  bookingId,
  summary,
}: {
  bookingId: string;
  summary: BookingSummary;
}) {
  const router = useRouter();
  const [username, setUsername] = useState("");
  const [whatsapp, setWhatsapp] = useState("");
  const [imo, setImo] = useState("");
  const [telegram, setTelegram] = useState("");
  const [imoSame, setImoSame] = useState(false);
  const [whatsappSame, setWhatsappSame] = useState(false);
  const [password, setPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [email, setEmail] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();

    const telegramFull = fullNumber(telegram);
    const whatsappFull = whatsappSame ? telegramFull : fullNumber(whatsapp);
    const finalUsername = username;

    if (!whatsappFull) {
      setError(whatsappSame ? "Введите номер Telegram" : "Введите номер WhatsApp");
      return;
    }
    if (!finalUsername.trim()) {
      setError("Введите имя пользователя");
      return;
    }
    if (!password) {
      setError("Придумайте пароль");
      return;
    }

    setLoading(true);
    setError(null);
    try {
      const res = await fetch("/api/guest/verify", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          bookingId,
          username: finalUsername,
          whatsapp: whatsappFull,
          imo: imoSame ? telegramFull : fullNumber(imo),
          telegram: telegramFull,
          password,
          email,
        }),
      });
      const text = await res.text();
      let json: { error?: string } | null = null;
      try {
        json = text ? JSON.parse(text) : null;
      } catch {
        json = null;
      }
      if (!res.ok) {
        throw new Error(json?.error ?? "Ошибка сервера. Попробуйте ещё раз");
      }
      router.push("/guest/dashboard");
      router.refresh();
    } catch (e) {
      setError(e instanceof Error ? e.message : "Не удалось войти");
    } finally {
      setLoading(false);
    }
  }

  return (
    <div
      className="relative min-h-dvh overflow-hidden text-white"
      style={{
        background:
          "linear-gradient(180deg, #0B3A40 0%, #14656B 55%, #1C8A83 100%)",
        paddingTop: "env(safe-area-inset-top)",
        paddingBottom: "env(safe-area-inset-bottom)",
      }}
    >
      {/* sunset glow */}
      <div
        aria-hidden
        className="pointer-events-none absolute -right-24 -top-24 h-72 w-72 rounded-full opacity-80 blur-2xl"
        style={{
          background:
            "radial-gradient(circle at 40% 40%, #FFC371 0%, #FF9F43 35%, #FF5E5B66 70%, transparent 100%)",
        }}
      />
      <div
        aria-hidden
        className="pointer-events-none absolute -left-32 top-64 h-64 w-64 rounded-full bg-[#1FA38F]/30 blur-3xl"
      />

      <div className="relative mx-auto w-full max-w-md px-4 pb-10 pt-6">
        {/* Header: brand left, logo right */}
        <header className="mb-7 flex items-center justify-between gap-4 px-1">
          <div className="min-w-0">
            <h1
              className={`${display.className} text-[36px] font-extrabold leading-[1.05] tracking-tight`}
            >
              Ceylon
              <br />
              Experiences
            </h1>
            <p className="mt-3 text-xl font-semibold leading-snug text-[#FFD9A0]">
              Здравствуйте, {summary.guestNameMasked}
              <span className="mt-0.5 block text-[13px] font-normal text-white/60">
                Hello, {summary.guestNameMasked}
              </span>
            </p>
          </div>
          <div className="flex h-20 w-20 shrink-0 items-center justify-center rounded-3xl bg-white p-2 shadow-xl shadow-black/25 ring-4 ring-white/20">
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img
              src="/images/logo.png"
              alt="Ceylon Experiences"
              className="max-h-full max-w-full object-contain"
            />
          </div>
        </header>

        <form
          onSubmit={handleSubmit}
          className="space-y-7 rounded-[32px] bg-white/95 p-6 shadow-2xl shadow-[#04201f]/40 backdrop-blur"
          noValidate
        >
          {error && (
            <div
              role="alert"
              className="rounded-2xl bg-[#FFECEA] px-4 py-3 text-base font-semibold text-[#C63A37]"
            >
              {error}
            </div>
          )}

          <Field ru="Номер Telegram" en="Telegram phone number">
            <PhoneInput value={telegram} onChange={setTelegram} />
          </Field>

          <Field
            ru="Номер WhatsApp"
            en="WhatsApp number"
            hint={{
              ru: "Чтобы гид и наш офис могли связаться с вами во время поездки.",
              en: "So your guide and our office can reach you during your trip.",
            }}
          >
            <PhoneInput
              value={whatsappSame ? telegram : whatsapp}
              onChange={setWhatsapp}
              disabled={whatsappSame}
              autoComplete="tel-national"
            />
            <SameTick checked={whatsappSame} onChange={setWhatsappSame} />
          </Field>

          <Field
            ru="Электронная почта"
            en="Email address"
            hint={{
              ru: "Для обновлений по брони и важной информации о поездке.",
              en: "For booking updates and important trip information.",
            }}
          >
            <input
              type="email"
              inputMode="email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="you@example.com"
              autoComplete="email"
              autoCapitalize="none"
              className={inputCls}
            />
          </Field>

          <Field ru="Имя пользователя" en="Username">
            <input
              type="text"
              value={username}
              onChange={(e) => setUsername(e.target.value)}
              placeholder="ivan"
              autoComplete="username"
              autoCapitalize="none"
              className={inputCls}
            />
          </Field>

          <Field ru="Пароль" en="Password">
            <div className="relative">
              <input
                type={showPassword ? "text" : "password"}
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder="Любой пароль"
                autoComplete="new-password"
                className={`${inputCls} pr-28`}
              />
              <button
                type="button"
                onClick={() => setShowPassword((v) => !v)}
                className="absolute right-2 top-1/2 h-12 -translate-y-1/2 rounded-xl px-3 text-base font-bold text-[#14656B] active:bg-[#D3E6E2]"
              >
                {showPassword ? "Скрыть" : "Показать"}
                <span className="block text-[11px] font-normal leading-none text-[#8AA0A3]">
                  {showPassword ? "Hide" : "Show"}
                </span>
              </button>
            </div>
          </Field>

          <Field ru="Номер IMO" en="IMO number">
            <PhoneInput value={imoSame ? telegram : imo} onChange={setImo} disabled={imoSame} />
            <SameTick checked={imoSame} onChange={setImoSame} />
          </Field>

          <button
            type="submit"
            disabled={loading}
            className="flex h-[68px] w-full items-center justify-center gap-3 rounded-full text-2xl font-extrabold text-white shadow-lg shadow-[#FF5E5B]/40 transition active:scale-[0.98] disabled:opacity-60"
            style={{ background: "linear-gradient(90deg, #FF9F43 0%, #FF5E5B 100%)" }}
          >
            {loading && (
              <span className="h-6 w-6 animate-spin rounded-full border-[3px] border-white/40 border-t-white" />
            )}
            <span className="text-center leading-none">
              Войти
              <span className="mt-1 block text-[12px] font-medium text-white/80">Login</span>
            </span>
          </button>
        </form>
      </div>
    </div>
  );
}