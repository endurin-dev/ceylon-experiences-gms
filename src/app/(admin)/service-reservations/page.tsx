"use client";

import { useEffect, useState } from "react";
import { Loader2, RefreshCw, Save } from "lucide-react";

type Reservation = { id: string; reservedDate: string; status: string; notes: string | null; service: { title: string; category: string }; guest: { fullName: string; phoneNumber: string | null; email: string | null }; guide: { id: string; fullName: string } | null };
type Guide = { id: string; fullName: string };
function dateLabel(value: string) { return new Date(value).toLocaleDateString(undefined, { year: "numeric", month: "short", day: "numeric" }); }

export default function ServiceReservationsPage() {
  const [reservations, setReservations] = useState<Reservation[]>([]);
  const [guides, setGuides] = useState<Guide[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [saving, setSaving] = useState<string | null>(null);
  async function load() { setLoading(true); try { const response = await fetch("/api/service-reservations"); const json = await response.json(); if (!response.ok) throw new Error(json.error ?? "Failed to load reservations"); setReservations(json.reservations); setGuides(json.guides); setError(null); } catch (e) { setError(e instanceof Error ? e.message : "Failed to load reservations"); } finally { setLoading(false); } }
  useEffect(() => { load(); }, []);
  async function update(reservation: Reservation, guideId: string, status: string, notes: string) { setSaving(reservation.id); const response = await fetch(`/api/service-reservations/${reservation.id}`, { method: "PATCH", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ guideId: guideId || null, status, notes }) }); if (!response.ok) { const json = await response.json(); setError(json.error ?? "Failed to update reservation"); } else await load(); setSaving(null); }
  return <div className="mx-auto max-w-6xl space-y-6"><div className="flex items-center justify-between"><div><h1 className="text-xl font-semibold text-neutral-900 dark:text-neutral-100">Reserved services</h1><p className="text-sm text-neutral-500">Manage guest service requests and assignments.</p></div><button onClick={load} className="flex items-center gap-2 rounded-lg border px-3 py-2 text-sm">{loading ? <Loader2 size={14} className="animate-spin" /> : <RefreshCw size={14} />}Refresh</button></div>{error && <p className="rounded-lg bg-red-50 px-4 py-3 text-sm text-red-700">{error}</p>}{loading ? <div className="flex justify-center py-16"><Loader2 className="animate-spin" /></div> : reservations.length === 0 ? <div className="rounded-xl border border-dashed px-6 py-16 text-center text-sm text-neutral-500">No service reservations yet.</div> : <div className="overflow-x-auto rounded-xl border bg-white dark:bg-neutral-950"><table className="w-full text-left text-sm"><thead className="border-b bg-neutral-50 text-xs uppercase text-neutral-500"><tr><th className="px-4 py-3">Date</th><th className="px-4 py-3">Service</th><th className="px-4 py-3">Guest</th><th className="px-4 py-3">Guide</th><th className="px-4 py-3">Status</th><th className="px-4 py-3">Note</th><th className="px-4 py-3">Save</th></tr></thead><tbody className="divide-y">{reservations.map((reservation) => <ServiceReservationRow key={reservation.id} reservation={reservation} guides={guides} saving={saving === reservation.id} onSave={update} />)}</tbody></table></div>}</div>;
}

function ServiceReservationRow({ reservation, guides, saving, onSave }: { reservation: Reservation; guides: Guide[]; saving: boolean; onSave: (reservation: Reservation, guideId: string, status: string, notes: string) => void }) {
  const [guideId, setGuideId] = useState(reservation.guide?.id ?? "");
  const [status, setStatus] = useState(reservation.status);
  const [notes, setNotes] = useState(reservation.notes ?? "");
  return <tr><td className="whitespace-nowrap px-4 py-3">{dateLabel(reservation.reservedDate)}</td><td className="px-4 py-3"><p className="font-medium">{reservation.service.title}</p><p className="text-xs text-neutral-500">{reservation.service.category}</p></td><td className="px-4 py-3"><p>{reservation.guest.fullName}</p><p className="text-xs text-neutral-500">{reservation.guest.phoneNumber ?? reservation.guest.email ?? "No contact"}</p></td><td className="px-4 py-3"><select value={guideId} onChange={(e) => setGuideId(e.target.value)} className="min-w-36 rounded border px-2 py-1.5 text-xs"><option value="">Unassigned</option>{guides.map((guide) => <option key={guide.id} value={guide.id}>{guide.fullName}</option>)}</select></td><td className="px-4 py-3"><select value={status} onChange={(e) => setStatus(e.target.value)} className="rounded border px-2 py-1.5 text-xs"><option value="PENDING">Pending</option><option value="CONFIRMED">Confirmed</option><option value="CANCELLED">Cancelled</option><option value="COMPLETED">Completed</option></select></td><td className="px-4 py-3"><textarea rows={2} value={notes} onChange={(e) => setNotes(e.target.value)} className="min-w-48 rounded border px-2 py-1.5 text-xs" /></td><td className="px-4 py-3"><button onClick={() => onSave(reservation, guideId, status, notes)} disabled={saving} className="flex items-center gap-1 rounded bg-brand-600 px-2.5 py-1.5 text-xs text-white">{saving ? <Loader2 size={12} className="animate-spin" /> : <Save size={12} />}Save</button></td></tr>;
}
