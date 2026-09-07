"use client";

import { useEffect, useMemo, useState, useCallback } from "react";
import { Loader2, MapPin, Clock, Gauge, Compass, Check, ChevronDown, ChevronUp, CalendarDays } from "lucide-react";
import { cn } from "@/lib/utils";

/* ---------- types ----------
   Adjust to match your actual API shape — this assumes:
   GET /api/guest/excursions            -> { excursions: GuestExcursion[] }
   POST /api/guest/excursion-bookings   -> { booking: ... }  body: { excursionId }
*/

interface GuestExcursion {
  id: string;
  title: string;
  description: string;
  imageUrl: string | null;
  category: string | null;
  location: string | null;
  durationHours: number | null;
  difficulty: "EASY" | "MODERATE" | "CHALLENGING" | null;
  price: number | null;
  currency: string | null;
}

function formatPrice(price: number | null, currency: string | null) {
  if (price == null) return "Price on request";
  return `${currency ?? "$"}${price % 1 === 0 ? price : price.toFixed(2)}`;
}

const DIFFICULTY: Record<string, { label: string; text: string }> = {
  EASY: { label: "Easy", text: "text-[#30D158]" },
  MODERATE: { label: "Moderate", text: "text-[#FF9F0A]" },
  CHALLENGING: { label: "Challenging", text: "text-[#FF453A]" },
};

const GLASS =
  "border border-white/[0.10] bg-white/[0.055] backdrop-blur-xl shadow-[inset_0_1px_0_0_rgba(255,255,255,0.10),0_8px_30px_-8px_rgba(0,0,0,0.6)]";

/* Glassy blue — translucent tint instead of a solid fill, used for the
   Reserve button and the active category chip. */
const GLASS_BLUE =
  "border border-[#0A84FF]/40 bg-[#0A84FF]/[0.18] text-[#8FC1FF] backdrop-blur-xl shadow-[inset_0_1px_0_0_rgba(255,255,255,0.16),0_4px_18px_-4px_rgba(10,132,255,0.45)]";

/* ---------- primitives ---------- */

function SectionHeader({ children }: { children: React.ReactNode }) {
  return <p className="px-4 pb-1.5 pt-5 text-[13px] font-semibold uppercase tracking-wide text-white/35">{children}</p>;
}

function Tag({ icon: Icon, children, tone }: { icon: React.ElementType; children: React.ReactNode; tone?: string }) {
  return (
    <span className={cn("flex items-center gap-1 rounded-full border border-white/[0.10] bg-white/[0.06] px-2 py-1 text-[11px] font-medium backdrop-blur-md", tone ?? "text-white/60")}>
      <Icon size={11} />
      {children}
    </span>
  );
}

/* ---------- catalog card ---------- */

function ExcursionCard({
  excursion,
  onReserve,
  reserving,
  reserved,
}: {
  excursion: GuestExcursion;
  onReserve: (id: string, date: string) => void;
  reserving: boolean;
  reserved: boolean;
}) {
  const difficulty = excursion.difficulty ? DIFFICULTY[excursion.difficulty] : null;
  const [expanded, setExpanded] = useState(false);
  const [reservedDate, setReservedDate] = useState("");
  const today = new Date().toISOString().slice(0, 10);

  return (
    <div className={cn("overflow-hidden rounded-[20px]", GLASS)}>
      <div className="relative aspect-[16/9] w-full bg-white/[0.04]">
        {excursion.imageUrl ? (
          <div className="absolute inset-0 bg-cover bg-center" style={{ backgroundImage: `url('${excursion.imageUrl}')` }} />
        ) : (
          <div className="absolute inset-0 flex items-center justify-center text-white/15">
            <Compass size={28} />
          </div>
        )}
        <div className="absolute inset-0 bg-gradient-to-t from-black/70 via-black/10 to-transparent" />

        {excursion.price != null && (
          <span className="absolute right-3 top-3 rounded-full border border-white/20 bg-black/40 px-2.5 py-1 text-[12px] font-semibold text-white backdrop-blur-md">
            {formatPrice(excursion.price, excursion.currency)}
          </span>
        )}

        <p className="absolute bottom-3 left-4 right-4 text-[17px] font-semibold leading-tight text-white [text-shadow:0_2px_10px_rgba(0,0,0,0.6)]">
          {excursion.title}
        </p>
      </div>

      <div className="space-y-3 p-4">
        <div>
          <p className={cn("text-[13px] leading-snug text-white/50", !expanded && "line-clamp-2")}>{excursion.description}</p>
          <button type="button" onClick={() => setExpanded((value) => !value)} className="mt-1 flex items-center gap-1 text-[12px] font-medium text-[#8FC1FF]">
            {expanded ? <>Show less <ChevronUp size={13} /></> : <>View more <ChevronDown size={13} /></>}
          </button>
        </div>

        <div className="flex flex-wrap gap-1.5">
          {excursion.durationHours != null && (
            <Tag icon={Clock}>{excursion.durationHours < 1 ? `${excursion.durationHours * 60} min` : `${excursion.durationHours} hr`}</Tag>
          )}
          {difficulty && (
            <Tag icon={Gauge} tone={difficulty.text}>
              {difficulty.label}
            </Tag>
          )}
          {excursion.location && <Tag icon={MapPin}>{excursion.location}</Tag>}
        </div>

        <label className="block text-[12px] font-medium text-white/45">
          <span className="mb-1 flex items-center gap-1"><CalendarDays size={13} />Choose a date</span>
          <input type="date" min={today} value={reservedDate} onChange={(event) => setReservedDate(event.target.value)} disabled={reserving || reserved} className="w-full rounded-[12px] border border-white/[0.12] bg-white/[0.07] px-3 py-2.5 text-[14px] text-white outline-none" />
        </label>

        <button
          onClick={() => onReserve(excursion.id, reservedDate)}
          disabled={reserving || reserved || !reservedDate}
          className={cn(
            "flex w-full items-center justify-center gap-2 rounded-[14px] py-3 text-[15px] font-semibold transition active:scale-[0.98] disabled:opacity-60",
            reserved ? "border border-[#30D158]/35 bg-[#30D158]/[0.14] text-[#30D158] backdrop-blur-xl shadow-[inset_0_1px_0_0_rgba(255,255,255,0.12)]" : GLASS_BLUE
          )}
        >
          {reserving && <Loader2 size={15} className="animate-spin" />}
          {reserved ? (
            <>
              <Check size={15} /> Requested
            </>
          ) : reserving ? (
            "Requesting…"
          ) : (
            "Reserve spot"
          )}
        </button>
      </div>
    </div>
  );
}

/* ---------- page ---------- */

export default function GuestExcursionsPage() {
  const [excursions, setExcursions] = useState<GuestExcursion[] | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [activeCategory, setActiveCategory] = useState("All");
  const [reservingId, setReservingId] = useState<string | null>(null);
  const [reservedIds, setReservedIds] = useState<Set<string>>(new Set());

  const load = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const [excursionRes, reservationRes] = await Promise.all([fetch("/api/guest/excursions"), fetch("/api/guest/excursion-reservations")]);
      if (!excursionRes.ok || !reservationRes.ok) throw new Error("Couldn't load excursions. Pull down to try again.");
      const excursionJson = await excursionRes.json();
      const reservationJson = await reservationRes.json();
      setExcursions(excursionJson.excursions);
      setReservedIds(new Set(reservationJson.reservations.map((reservation: { excursionId: string }) => reservation.excursionId)));
    } catch (e) {
      setError(e instanceof Error ? e.message : "Couldn't load excursions.");
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    load();
  }, [load]);

  async function handleReserve(excursionId: string, reservedDate: string) {
    setReservingId(excursionId);
    try {
      const res = await fetch("/api/guest/excursion-reservations", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ excursionId, reservedDate }),
      });
      const json = await res.json();
      if (!res.ok) throw new Error(json.error ?? "Couldn't request that excursion.");
      setReservedIds((prev) => new Set(prev).add(excursionId));
    } catch (e) {
      setError(e instanceof Error ? e.message : "Couldn't request that excursion. Try again in a moment.");
    } finally {
      setReservingId(null);
    }
  }

  const categories = useMemo(() => {
    if (!excursions) return ["All"];
    const set = new Set(excursions.map((e) => e.category).filter(Boolean) as string[]);
    return ["All", ...Array.from(set)];
  }, [excursions]);

  const filtered = useMemo(() => {
    if (!excursions) return [];
    if (activeCategory === "All") return excursions;
    return excursions.filter((e) => e.category === activeCategory);
  }, [excursions, activeCategory]);

  return (
    <div className="px-4">
      {/* Large title */}
      <div className="pb-4 pt-3">
        <h1 className="text-[34px] font-bold leading-tight tracking-tight text-white">Excursions</h1>
        <p className="mt-0.5 text-[14px] text-white/40">Optional adventures to add to your stay</p>
      </div>

      {loading && (
        <div className="flex justify-center py-20">
          <Loader2 size={22} className="animate-spin text-[#5AA6FF]" />
        </div>
      )}

      {error && !loading && (
        <div className="mb-4 rounded-[16px] border border-[#FF453A]/25 bg-[#FF453A]/10 px-4 py-3 text-[14px] text-[#FF6961] backdrop-blur-md">
          {error}
        </div>
      )}

      {!loading && (
        <>
          {categories.length > 1 && (
            <div className="-mx-4 mb-3 flex gap-2 overflow-x-auto px-4 pb-1 [scrollbar-width:none] [&::-webkit-scrollbar]:hidden">
              {categories.map((cat) => {
                const active = cat === activeCategory;
                return (
                  <button
                    key={cat}
                    onClick={() => setActiveCategory(cat)}
                    className={cn(
                      "shrink-0 rounded-full px-3.5 py-1.5 text-[13px] font-medium transition active:scale-95",
                      active ? cn(GLASS_BLUE, "text-white") : "border border-white/[0.10] bg-white/[0.06] text-white/55 backdrop-blur-md"
                    )}
                  >
                    {cat}
                  </button>
                );
              })}
            </div>
          )}

          {filtered.length === 0 ? (
            <div className="flex flex-col items-center gap-3 py-20 text-center">
              <span className={cn("flex h-16 w-16 items-center justify-center rounded-full text-white/30", GLASS)}>
                <Compass size={26} />
              </span>
              <div>
                <p className="text-[16px] font-semibold text-white/85">No excursions here yet</p>
                <p className="mt-0.5 text-[13px] text-white/35">Check back soon, or try a different category.</p>
              </div>
            </div>
          ) : (
            <div className="space-y-3 pb-2">
              {filtered.map((excursion) => (
                <ExcursionCard
                  key={excursion.id}
                  excursion={excursion}
                  onReserve={handleReserve}
                  reserving={reservingId === excursion.id}
                  reserved={reservedIds.has(excursion.id)}
                />
              ))}
            </div>
          )}
        </>
      )}
    </div>
  );
}