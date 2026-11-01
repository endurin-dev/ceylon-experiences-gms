"use client";

import { useEffect, useMemo, useState } from "react";
import { Check, ChevronDown, Hotel, Loader2, MapPinned, Sparkles, Waves, Send, Compass } from "lucide-react";
import { cn } from "@/lib/utils";

type Service = { id: string; title: string; description: string; category: string; icon: string; accent: string; details: string[] };

const ICONS: Record<string, React.ElementType> = { Hotel, MapPinned, Sparkles, Waves };
const ALL = "__all__";

/* Vehicle and bike rentals are handled in the Транспорт tab, so they are hidden here. */
const VEHICLE_ICONS = new Set(["Bike", "BusFront", "CarFront"]);
const VEHICLE_WORDS = /\b(bike|bicycle|scooter|motorbike|tuk[\s-]?tuk|car|van|bus|vehicle|jeep)\b/i;
const RENTAL_WORDS = /\b(rent|rental|hire)\b/i;

function isVehicleRental(service: Service) {
  if (VEHICLE_ICONS.has(service.icon)) return true;
  const text = `${service.title} ${service.category}`;
  return VEHICLE_WORDS.test(text) && RENTAL_WORDS.test(text);
}

/* ---------- date helpers (local time, not UTC) ---------- */
function toISO(date: Date) {
  const y = date.getFullYear();
  const m = String(date.getMonth() + 1).padStart(2, "0");
  const d = String(date.getDate()).padStart(2, "0");
  return `${y}-${m}-${d}`;
}
function addDays(days: number) {
  const date = new Date();
  date.setDate(date.getDate() + days);
  return toISO(date);
}
function prettyDate(iso: string) {
  const [y, m, d] = iso.split("-").map(Number);
  return new Date(y, m - 1, d).toLocaleDateString("ru-RU", { day: "numeric", month: "long" });
}

const QUICK_DATES = [
  { label: "Сегодня", days: 0 },
  { label: "Завтра", days: 1 },
  { label: "Послезавтра", days: 2 },
];

/* ---------- service card ---------- */
function ServiceCard({
  service,
  requested,
  onRequest,
}: {
  service: Service;
  requested: boolean;
  onRequest: (date: string) => Promise<void>;
}) {
  const [open, setOpen] = useState(false);
  const [more, setMore] = useState(false);
  const [date, setDate] = useState("");
  const [saving, setSaving] = useState(false);
  const Icon = ICONS[service.icon] ?? Sparkles;
  const today = toISO(new Date());

  async function submit() {
    if (!date) return;
    setSaving(true);
    await onRequest(date);
    setSaving(false);
    setOpen(false);
  }

  return (
    <article className="overflow-hidden rounded-[28px] border border-white/10 bg-white/[0.06] shadow-[0_20px_50px_-20px_rgba(0,0,0,0.8)] backdrop-blur-xl">
      {/* Hero */}
      <div className={cn("relative h-44 overflow-hidden bg-gradient-to-br", service.accent)}>
        <div className="absolute inset-0 bg-[radial-gradient(circle_at_85%_10%,rgba(255,255,255,0.35),transparent_55%)]" />
        <div className="absolute inset-0 bg-gradient-to-t from-black/55 via-black/10 to-transparent" />
        <Icon
          size={190}
          strokeWidth={0.8}
          className="absolute -bottom-10 -right-8 rotate-[-12deg] text-white/20"
        />
        <div className="relative flex items-start justify-between p-5">
          <span className="flex h-14 w-14 items-center justify-center rounded-2xl bg-white/20 text-white shadow-lg ring-1 ring-white/30 backdrop-blur-md">
            <Icon size={28} />
          </span>
          <span className="rounded-full bg-black/25 px-3 py-1.5 text-[13px] font-semibold text-white ring-1 ring-white/20 backdrop-blur-md">
            {service.category}
          </span>
        </div>
        <h2 className="absolute inset-x-5 bottom-4 text-[26px] font-extrabold leading-[1.1] tracking-tight text-white drop-shadow">
          {service.title}
        </h2>
      </div>

      {/* Body */}
      <div className="space-y-4 p-5">
        <div>
          <p className={cn("text-[16px] leading-relaxed text-white/70", !more && "line-clamp-3")}>
            {service.description}
          </p>
          {service.description.length > 120 && (
            <button
              type="button"
              onClick={() => setMore((v) => !v)}
              className="mt-1.5 flex items-center gap-1 text-[14px] font-semibold text-[#8FC1FF]"
            >
              {more ? "Свернуть" : "Подробнее"}
              <ChevronDown size={15} className={cn("transition", more && "rotate-180")} />
            </button>
          )}
        </div>

        {service.details.length > 0 && (
          <div className="flex flex-wrap gap-2">
            {service.details.map((detail) => (
              <span
                key={detail}
                className="inline-flex items-center gap-1.5 rounded-full bg-white/[0.08] px-3 py-1.5 text-[14px] font-medium text-white/80 ring-1 ring-white/10"
              >
                <Check size={14} className="text-[#5AE0A8]" />
                {detail}
              </span>
            ))}
          </div>
        )}

        {/* Action */}
        {requested ? (
          <div className="flex h-14 items-center justify-center gap-2 rounded-2xl bg-[#30D158]/15 text-[17px] font-bold text-[#5AE08A] ring-1 ring-[#30D158]/40">
            <Check size={20} strokeWidth={3} />
            Заявка отправлена
          </div>
        ) : (
          <>
            {!open && (
              <button
                type="button"
                onClick={() => setOpen(true)}
                className="flex h-14 w-full items-center justify-center rounded-2xl bg-gradient-to-r from-[#3D8BFF] to-[#7A5CFF] text-[17px] font-bold text-white shadow-lg shadow-[#3D8BFF]/30 active:scale-[0.98]"
              >
                Заказать услугу
              </button>
            )}

            <div
              className={cn(
                "grid transition-all duration-300",
                open ? "grid-rows-[1fr] opacity-100" : "grid-rows-[0fr] opacity-0"
              )}
            >
              <div className="overflow-hidden">
                <div className="space-y-4 rounded-2xl bg-black/25 p-4 ring-1 ring-white/10">
                  <p className="text-[15px] font-semibold text-white">Выберите дату</p>

                  <div className="flex flex-wrap gap-2">
                    {QUICK_DATES.map(({ label, days }) => {
                      const value = addDays(days);
                      const active = date === value;
                      return (
                        <button
                          key={label}
                          type="button"
                          onClick={() => setDate(value)}
                          className={cn(
                            "rounded-full px-4 py-2.5 text-[15px] font-semibold ring-1 transition",
                            active
                              ? "bg-white text-[#1B2559] ring-white"
                              : "bg-white/[0.08] text-white/85 ring-white/15"
                          )}
                        >
                          {label}
                        </button>
                      );
                    })}
                  </div>

                  <input
                    type="date"
                    min={today}
                    value={date}
                    onChange={(e) => setDate(e.target.value)}
                    disabled={saving}
                    style={{ colorScheme: "dark" }}
                    className="h-14 w-full rounded-2xl border border-white/15 bg-white/[0.08] px-4 text-[17px] font-medium text-white outline-none focus:border-[#5AA6FF]"
                  />

                  <div className="flex gap-3">
                    <button
                      type="button"
                      onClick={() => setOpen(false)}
                      disabled={saving}
                      className="h-14 rounded-2xl bg-white/[0.08] px-5 text-[16px] font-semibold text-white/80 ring-1 ring-white/15 active:scale-[0.98]"
                    >
                      Отмена
                    </button>
                    <button
                      type="button"
                      onClick={submit}
                      disabled={saving || !date}
                      className="flex h-14 flex-1 items-center justify-center gap-2 rounded-2xl bg-gradient-to-r from-[#3D8BFF] to-[#7A5CFF] text-[16px] font-bold text-white shadow-lg shadow-[#3D8BFF]/30 active:scale-[0.98] disabled:opacity-40"
                    >
                      {saving ? <Loader2 size={18} className="animate-spin" /> : <Send size={17} />}
                      {date ? `Отправить на ${prettyDate(date)}` : "Отправить заявку"}
                    </button>
                  </div>
                </div>
              </div>
            </div>
          </>
        )}
      </div>
    </article>
  );
}

/* ---------- page ---------- */
export default function GuestServicesPage() {
  const [services, setServices] = useState<Service[]>([]);
  const [requested, setRequested] = useState<Set<string>>(new Set());
  const [category, setCategory] = useState(ALL);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    Promise.all([fetch("/api/guest/services"), fetch("/api/guest/service-reservations")])
      .then(async ([serviceResponse, reservationResponse]) => {
        if (!serviceResponse.ok || !reservationResponse.ok) throw new Error("Не удалось загрузить услуги");
        const serviceJson = await serviceResponse.json();
        const reservationJson = await reservationResponse.json();
        setServices((serviceJson.services as Service[]).filter((service) => !isVehicleRental(service)));
        setRequested(new Set(reservationJson.reservations.map((item: { serviceId: string }) => item.serviceId)));
      })
      .catch((e) => setError(e instanceof Error ? e.message : "Не удалось загрузить услуги"))
      .finally(() => setLoading(false));
  }, []);

  const categories = useMemo(() => Array.from(new Set(services.map((s) => s.category))), [services]);
  const filtered = useMemo(
    () => (category === ALL ? services : services.filter((s) => s.category === category)),
    [category, services]
  );

  async function request(serviceId: string, reservedDate: string) {
    setError(null);
    const response = await fetch("/api/guest/service-reservations", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ serviceId, reservedDate }),
    });
    const text = await response.text();
    let json: { error?: string } | null = null;
    try {
      json = text ? JSON.parse(text) : null;
    } catch {
      json = null;
    }
    if (!response.ok) {
      setError(json?.error ?? "Не удалось отправить заявку. Попробуйте ещё раз");
      return;
    }
    setRequested((current) => new Set(current).add(serviceId));
  }

  return (
    <div className="pb-4">
      {/* Header */}
      <header className="relative px-5 pb-5 pt-6">
        <div className="pointer-events-none absolute -right-10 -top-10 h-44 w-44 rounded-full bg-[#7A5CFF]/40 blur-3xl" />
        <p className="relative inline-flex items-center gap-2 rounded-full bg-white/10 px-3.5 py-1.5 text-[14px] font-semibold text-[#BBD6FF] ring-1 ring-white/15">
          <Sparkles size={15} />
          Сделайте поездку своей
        </p>
        <h1 className="relative mt-4 text-[42px] font-extrabold leading-none tracking-tight text-white">
          Услуги
        </h1>
        <p className="relative mt-3 text-[17px] leading-snug text-white/65">
          Выберите услугу и дату — наша команда подтвердит заявку.
        </p>
      </header>

      {/* Category chips */}
      {categories.length > 0 && (
        <div className="sticky top-0 z-20 -mt-1 bg-[#0F1438]/70 pb-3 pt-2 backdrop-blur-xl">
          <div className="flex gap-2.5 overflow-x-auto px-5 [scrollbar-width:none]">
            {[ALL, ...categories].map((item) => {
              const active = item === category;
              return (
                <button
                  key={item}
                  type="button"
                  onClick={() => setCategory(item)}
                  className={cn(
                    "shrink-0 rounded-full px-5 py-3 text-[16px] font-bold transition",
                    active
                      ? "bg-gradient-to-r from-[#3D8BFF] to-[#7A5CFF] text-white shadow-lg shadow-[#3D8BFF]/30"
                      : "bg-white/[0.08] text-white/70 ring-1 ring-white/15"
                  )}
                >
                  {item === ALL ? "Все" : item}
                </button>
              );
            })}
          </div>
        </div>
      )}

      <div className="space-y-5 px-4 pt-3">
        {error && (
          <p role="alert" className="rounded-2xl bg-[#FF453A]/15 px-4 py-3.5 text-[16px] font-semibold text-[#FF8A83] ring-1 ring-[#FF453A]/30">
            {error}
          </p>
        )}

        {loading && (
          <div className="space-y-5">
            {[0, 1].map((i) => (
              <div key={i} className="h-80 animate-pulse rounded-[28px] bg-white/[0.06]" />
            ))}
          </div>
        )}

        {!loading && !error && filtered.length === 0 && (
          <div className="flex flex-col items-center gap-3 py-20 text-center">
            <Compass size={34} className="text-white/30" />
            <p className="text-[19px] font-bold text-white/85">Пока нет доступных услуг</p>
            <p className="text-[15px] text-white/45">Новые услуги скоро появятся здесь.</p>
          </div>
        )}

        {filtered.map((service) => (
          <ServiceCard
            key={service.id}
            service={service}
            requested={requested.has(service.id)}
            onRequest={(date) => request(service.id, date)}
          />
        ))}

        {!loading && filtered.length > 0 && (
          <p className="pt-2 text-center text-[14px] text-white/35">
            Нужна другая услуга? Напишите нам в разделе «Чат».
          </p>
        )}
      </div>
    </div>
  );
}