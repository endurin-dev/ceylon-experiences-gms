"use client";

import { useEffect, useState } from "react";
import { Loader2, RefreshCw, Save } from "lucide-react";

interface Reservation {
  id: string;
  reservedDate: string;
  status: string;
  notes: string | null;
  createdAt: string;
  excursion: { title: string; location: string | null };
  guest: { fullName: string; phoneNumber: string | null; email: string | null };
  guide: { id: string; fullName: string } | null;
}

interface GuideOption { id: string; fullName: string }

function dateLabel(value: string) {
  return new Date(value).toLocaleDateString(undefined, { year: "numeric", month: "short", day: "numeric" });
}

export default function ExcursionReservationsPage() {
  const [reservations, setReservations] = useState<Reservation[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [guides, setGuides] = useState<GuideOption[]>([]);
  const [savingId, setSavingId] = useState<string | null>(null);

  async function load() {
    setLoading(true);
    try {
      const response = await fetch("/api/excursion-reservations");
      const json = await response.json();
      if (!response.ok) throw new Error(json.error ?? "Failed to load reservations");
      setReservations(json.reservations);
      setGuides(json.guides ?? []);
      setError(null);
    } catch (e) {
      setError(e instanceof Error ? e.message : "Failed to load reservations");
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => { load(); }, []);

  async function updateReservation(reservation: Reservation, guideId: string, status: string, notes: string) {
    setSavingId(reservation.id);
    try {
      const response = await fetch(`/api/excursion-reservations/${reservation.id}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ guideId: guideId || null, status, notes }),
      });
      const json = await response.json();
      if (!response.ok) throw new Error(json.error ?? "Failed to update reservation");
      await load();
    } catch (e) {
      setError(e instanceof Error ? e.message : "Failed to update reservation");
    } finally {
      setSavingId(null);
    }
  }

  return (
    <div className="mx-auto max-w-6xl space-y-6">
      <div className="flex items-center justify-between"><div><h1 className="text-xl font-semibold text-neutral-900 dark:text-neutral-100">Reserved excursions</h1><p className="text-sm text-neutral-500">Guest excursion requests and assigned guides.</p></div><button onClick={load} className="flex items-center gap-2 rounded-lg border border-neutral-300 px-3 py-2 text-sm font-medium text-neutral-700 dark:border-neutral-700 dark:text-neutral-300">{loading ? <Loader2 size={14} className="animate-spin" /> : <RefreshCw size={14} />}Refresh</button></div>
      {error && <p className="rounded-lg border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700 dark:border-red-900 dark:bg-red-950/30 dark:text-red-300">{error}</p>}
      {loading ? <div className="flex justify-center py-16"><Loader2 className="animate-spin text-brand-600" /></div> : reservations.length === 0 ? <div className="rounded-xl border border-dashed border-neutral-300 px-6 py-16 text-center text-sm text-neutral-500 dark:border-neutral-700">No excursion reservations yet.</div> : <div className="overflow-hidden rounded-xl border border-neutral-200 bg-white dark:border-neutral-800 dark:bg-neutral-950"><div className="overflow-x-auto"><table className="w-full text-left text-sm"><thead className="border-b border-neutral-200 bg-neutral-50 text-xs uppercase tracking-wide text-neutral-500 dark:border-neutral-800 dark:bg-neutral-900"><tr><th className="px-4 py-3">Date</th><th className="px-4 py-3">Excursion</th><th className="px-4 py-3">Guest</th><th className="px-4 py-3">Guide</th><th className="px-4 py-3">Status</th><th className="px-4 py-3">Admin note</th><th className="px-4 py-3">Save</th></tr></thead><tbody className="divide-y divide-neutral-100 dark:divide-neutral-800">{reservations.map((reservation) => <ReservationRow key={reservation.id} reservation={reservation} guides={guides} saving={savingId === reservation.id} onSave={updateReservation} />)}</tbody></table></div></div>}
    </div>
  );
}

function ReservationRow({ reservation, guides, saving, onSave }: { reservation: Reservation; guides: GuideOption[]; saving: boolean; onSave: (reservation: Reservation, guideId: string, status: string, notes: string) => void }) {
  const [guideId, setGuideId] = useState(reservation.guide?.id ?? "");
  const [status, setStatus] = useState(reservation.status);
  const [notes, setNotes] = useState(reservation.notes ?? "");

  return <tr><td className="whitespace-nowrap px-4 py-3 font-medium text-neutral-800 dark:text-neutral-200">{dateLabel(reservation.reservedDate)}</td><td className="px-4 py-3"><p className="font-medium text-neutral-900 dark:text-neutral-100">{reservation.excursion.title}</p><p className="text-xs text-neutral-500">{reservation.excursion.location ?? "No location"}</p></td><td className="px-4 py-3"><p className="text-neutral-800 dark:text-neutral-200">{reservation.guest.fullName}</p><p className="text-xs text-neutral-500">{reservation.guest.phoneNumber ?? reservation.guest.email ?? "No contact"}</p></td><td className="px-4 py-3"><select value={guideId} onChange={(event) => setGuideId(event.target.value)} className="min-w-36 rounded border border-neutral-300 bg-white px-2 py-1.5 text-xs dark:border-neutral-700 dark:bg-neutral-900"><option value="">Unassigned</option>{guides.map((guide) => <option key={guide.id} value={guide.id}>{guide.fullName}</option>)}</select></td><td className="px-4 py-3"><select value={status} onChange={(event) => setStatus(event.target.value)} className="rounded border border-neutral-300 bg-white px-2 py-1.5 text-xs dark:border-neutral-700 dark:bg-neutral-900"><option value="PENDING">Pending</option><option value="CONFIRMED">Confirmed</option><option value="CANCELLED">Cancelled</option><option value="COMPLETED">Completed</option></select></td><td className="px-4 py-3"><textarea value={notes} onChange={(event) => setNotes(event.target.value)} rows={2} placeholder="Add a note" className="min-w-48 rounded border border-neutral-300 px-2 py-1.5 text-xs dark:border-neutral-700 dark:bg-neutral-900" /></td><td className="px-4 py-3"><button onClick={() => onSave(reservation, guideId, status, notes)} disabled={saving} className="flex items-center gap-1 rounded bg-brand-600 px-2.5 py-1.5 text-xs font-medium text-white disabled:opacity-60">{saving ? <Loader2 size={12} className="animate-spin" /> : <Save size={12} />}Save</button></td></tr>;
}