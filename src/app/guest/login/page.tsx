"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { Playfair_Display } from "next/font/google";

const display = Playfair_Display({
  subsets: ["latin", "cyrillic"],
  weight: ["700", "800"],
});

/* Palette (same as the registration form): lagoon + mango sunset
   lagoon deep #0B3A40   lagoon #14656B   mint mist #EAF5F2
   mango #FF9F43         coral #FF5E5B    ink #0F2A2E */

const inputCls =
  "h-16 w-full rounded-2xl border-2 border-[#A9C8C2] bg-[#EAF5F2] px-4 text-xl font-medium text-[#0F2A2E] outline-none transition placeholder:text-[#9DB5B8] focus:border-[#FF9F43] focus:bg-white focus:ring-4 focus:ring-[#FF9F43]/25";

export default function GuestLoginPage() {
  const router = useRouter();
  const [username, setUsername] = useState("");
  const [password, setPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    if (!username.trim() || !password) {
      setError("Введите имя пользователя и пароль");
      return;
    }
    setLoading(true);
    setError(null);
    try {
      const res = await fetch("/api/guest/login", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ username: username.trim(), password }),
      });
      const text = await res.text();
      let json: { error?: string } | null = null;
      try {
        json = text ? JSON.parse(text) : null;
      } catch {
        json = null;
      }
      if (!res.ok) throw new Error(json?.error ?? "Не удалось войти. Попробуйте ещё раз");
      router.push("/guest/dashboard");
      router.refresh();
    } catch (e) {
      setError(e instanceof Error ? e.message : "Не удалось войти. Попробуйте ещё раз");
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="flex min-h-dvh flex-col bg-[#0B3A40]">
      {/* Hero */}
      <div
        className="relative h-[360px] shrink-0 overflow-hidden text-white"
        style={{ paddingTop: "env(safe-area-inset-top)" }}
      >
        <div
          className="absolute inset-0 bg-cover bg-[position:50%_25%]"
          style={{ backgroundImage: "url('/images/sri-lanka-hero.png')" }}
        />
        <div className="absolute inset-0 bg-gradient-to-b from-[#0B3A40]/40 via-[#0B3A40]/35 to-[#0B3A40]" />
        <div
          aria-hidden
          className="absolute -right-20 -top-20 h-64 w-64 rounded-full opacity-70 blur-2xl"
          style={{
            background:
              "radial-gradient(circle at 40% 40%, #FFC371 0%, #FF9F43 35%, #FF5E5B66 70%, transparent 100%)",
          }}
        />

        {/* Logo, top right */}
        <div className="relative flex justify-end px-5 pt-5">
          <div className="flex h-20 w-20 items-center justify-center rounded-3xl bg-white p-2 shadow-xl shadow-black/30 ring-4 ring-white/25">
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img
              src="/images/logo.png"
              alt="Ceylon Experiences"
              className="max-h-full max-w-full object-contain"
            />
          </div>
        </div>

        {/* Brand + greeting, bottom left */}
        <div className="absolute inset-x-0 bottom-12 px-6">
          <p className="text-lg font-semibold text-[#FFD9A0]">Аюбован! · ආයුබෝවන්</p>
          <h1
            className={`${display.className} mt-1 text-[40px] font-extrabold leading-[1.05] tracking-tight [text-shadow:0_2px_16px_rgba(0,0,0,0.45)]`}
          >
            Ceylon
            <br />
            Experiences
          </h1>
        </div>
      </div>

      {/* Form card */}
      <div
        className="relative -mt-8 flex-1 rounded-t-[36px] bg-white px-6 pt-8 shadow-[0_-20px_50px_-20px_rgba(0,0,0,0.5)]"
        style={{ paddingBottom: "calc(env(safe-area-inset-bottom) + 2rem)" }}
      >
        <div className="mx-auto w-full max-w-sm">
          <h2 className="text-[28px] font-extrabold leading-tight text-[#0B3A40]">
            Добро пожаловать!
          </h2>
          <p className="mt-1 text-lg leading-snug text-[#6B8286]">
            Войдите, чтобы увидеть вашу поездку на Шри-Ланке
          </p>

          <form onSubmit={handleSubmit} className="mt-7 space-y-6" noValidate>
            {error && (
              <div
                role="alert"
                className="rounded-2xl bg-[#FFECEA] px-4 py-3 text-base font-semibold text-[#C63A37]"
              >
                {error}
              </div>
            )}

            <div>
              <label htmlFor="username" className="mb-2 block text-lg font-bold text-[#0B3A40]">
                Имя пользователя
              </label>
              <input
                id="username"
                type="text"
                value={username}
                onChange={(e) => setUsername(e.target.value)}
                autoComplete="username"
                autoCapitalize="none"
                autoCorrect="off"
                placeholder="ivan"
                className={inputCls}
              />
            </div>

            <div>
              <label htmlFor="password" className="mb-2 block text-lg font-bold text-[#0B3A40]">
                Пароль
              </label>
              <div className="relative">
                <input
                  id="password"
                  type={showPassword ? "text" : "password"}
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  autoComplete="current-password"
                  placeholder="••••••••"
                  className={`${inputCls} pr-28`}
                />
                <button
                  type="button"
                  onClick={() => setShowPassword((v) => !v)}
                  className="absolute right-2 top-1/2 h-12 -translate-y-1/2 rounded-xl px-3 text-base font-bold text-[#14656B] active:bg-[#D3E6E2]"
                >
                  {showPassword ? "Скрыть" : "Показать"}
                </button>
              </div>
            </div>

            <button
              type="submit"
              disabled={loading}
              className="flex h-[68px] w-full items-center justify-center gap-3 rounded-full text-2xl font-extrabold text-white shadow-lg shadow-[#FF5E5B]/40 transition active:scale-[0.98] disabled:opacity-60"
              style={{ background: "linear-gradient(90deg, #FF9F43 0%, #FF5E5B 100%)" }}
            >
              {loading && (
                <span className="h-6 w-6 animate-spin rounded-full border-[3px] border-white/40 border-t-white" />
              )}
              Войти
            </button>
          </form>

          <div className="mt-7 rounded-2xl bg-[#EAF5F2] px-5 py-4 text-center">
            <p className="text-base font-semibold leading-snug text-[#0B3A40]">
              Впервые здесь?
            </p>
            <p className="mt-0.5 text-base leading-snug text-[#6B8286]">
              Попросите гида показать QR-код для регистрации.
            </p>
          </div>

          <p className="mt-6 text-center text-sm font-medium text-[#8AA0A3]">
            Проверенные местные гиды · Поддержка 24/7
          </p>
        </div>
      </div>
    </div>
  );
}