"use client";

import { useCallback, useEffect, useState } from "react";
import { Loader2, Pencil, Plus, RefreshCw, Trash2, X } from "lucide-react";

type Difficulty = "EASY" | "MODERATE" | "CHALLENGING";

interface Excursion {
  id: string;
  title: string;
  description: string;
  imageUrl: string | null;
  category: string | null;
  location: string | null;
  durationHours: number | null;
  difficulty: Difficulty | null;
  price: number | null;
  currency: string | null;
  isActive: boolean;
  guideId: string | null;
  guide: { id: string; fullName: string } | null;
}

type FormState = Omit<Excursion, "id" | "isActive"> & { isActive: boolean };
interface GuideOption { id: string; fullName: string }

const EMPTY_FORM: FormState = {
  title: "",
  description: "",
  imageUrl: "",
  category: "",
  location: "",
  durationHours: null,
  difficulty: null,
  price: null,
  currency: "$",
  isActive: true,
  guideId: null,
  guide: null,
};

function inputClassName() {
  return "mt-1 w-full rounded-lg border border-neutral-300 bg-white px-3 py-2 text-sm text-neutral-900 focus:border-brand-500 focus:outline-none focus:ring-1 focus:ring-brand-500 dark:border-neutral-700 dark:bg-neutral-900 dark:text-neutral-100";
}

function Field({ label, children }: { label: string; children: React.ReactNode }) {
  return <label className="block text-sm font-medium text-neutral-700 dark:text-neutral-300"><span>{label}</span>{children}</label>;
}

function ExcursionForm({
  initial,
  saving,
  error,
  onCancel,
  onSubmit,
  guides,
}: {
  initial: FormState;
  saving: boolean;
  error: string | null;
  onCancel: () => void;
  onSubmit: (form: FormState) => void;
  guides: GuideOption[];
}) {
  const [form, setForm] = useState(initial);
  const set = (key: keyof FormState, value: string | boolean | number | null) => setForm((current) => ({ ...current, [key]: value }));

  return (
    <form onSubmit={(event) => { event.preventDefault(); onSubmit(form); }} className="space-y-4 rounded-xl border border-neutral-200 bg-white p-5 shadow-sm dark:border-neutral-800 dark:bg-neutral-950">
      <div className="flex items-center justify-between">
        <h2 className="text-base font-semibold text-neutral-900 dark:text-neutral-100">{initial.title ? "Edit excursion" : "Add excursion"}</h2>
        <button type="button" onClick={onCancel} className="text-neutral-500 hover:text-neutral-900 dark:hover:text-neutral-100" aria-label="Close form"><X size={18} /></button>
      </div>
      {error && <p className="rounded-lg border border-red-200 bg-red-50 px-3 py-2 text-sm text-red-700 dark:border-red-900 dark:bg-red-950/30 dark:text-red-300">{error}</p>}
      <div className="grid gap-4 sm:grid-cols-2">
        <Field label="Title *"><input required value={form.title} onChange={(e) => set("title", e.target.value)} className={inputClassName()} /></Field>
        <Field label="Category"><input value={form.category ?? ""} onChange={(e) => set("category", e.target.value)} placeholder="Cultural, Wildlife..." className={inputClassName()} /></Field>
        <Field label="Location"><input value={form.location ?? ""} onChange={(e) => set("location", e.target.value)} className={inputClassName()} /></Field>
        <Field label="Assigned guide"><select value={form.guideId ?? ""} onChange={(e) => set("guideId", e.target.value || null)} className={inputClassName()}><option value="">No guide assigned</option>{guides.map((guide) => <option key={guide.id} value={guide.id}>{guide.fullName}</option>)}</select></Field>
        <Field label="Image URL"><input type="url" value={form.imageUrl ?? ""} onChange={(e) => set("imageUrl", e.target.value)} className={inputClassName()} /></Field>
        <Field label="Duration (hours)"><input type="number" min="0" step="0.25" value={form.durationHours ?? ""} onChange={(e) => set("durationHours", e.target.value === "" ? null : Number(e.target.value))} className={inputClassName()} /></Field>
        <Field label="Difficulty"><select value={form.difficulty ?? ""} onChange={(e) => set("difficulty", (e.target.value || null) as Difficulty | null)} className={inputClassName()}><option value="">Not specified</option><option value="EASY">Easy</option><option value="MODERATE">Moderate</option><option value="CHALLENGING">Challenging</option></select></Field>
        <Field label="Price"><input type="number" min="0" step="0.01" value={form.price ?? ""} onChange={(e) => set("price", e.target.value === "" ? null : Number(e.target.value))} className={inputClassName()} /></Field>
        <Field label="Currency"><input value={form.currency ?? ""} onChange={(e) => set("currency", e.target.value)} className={inputClassName()} /></Field>
      </div>
      <Field label="Description *"><textarea required rows={4} value={form.description} onChange={(e) => set("description", e.target.value)} className={inputClassName()} /></Field>
      <label className="flex items-center gap-2 text-sm text-neutral-700 dark:text-neutral-300"><input type="checkbox" checked={form.isActive} onChange={(e) => set("isActive", e.target.checked)} className="h-4 w-4 rounded border-neutral-300 text-brand-600" />Visible to guests</label>
      <div className="flex justify-end gap-2"><button type="button" onClick={onCancel} className="rounded-lg border border-neutral-300 px-4 py-2 text-sm font-medium text-neutral-700 dark:border-neutral-700 dark:text-neutral-300">Cancel</button><button type="submit" disabled={saving} className="flex items-center gap-2 rounded-lg bg-brand-600 px-4 py-2 text-sm font-medium text-white hover:bg-brand-700 disabled:opacity-60">{saving && <Loader2 size={14} className="animate-spin" />}Save excursion</button></div>
    </form>
  );
}

export default function ExcursionsPage() {
  const [excursions, setExcursions] = useState<Excursion[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [editing, setEditing] = useState<Excursion | null>(null);
  const [showForm, setShowForm] = useState(false);
  const [saving, setSaving] = useState(false);
  const [guides, setGuides] = useState<GuideOption[]>([]);

  const load = useCallback(async () => {
    setLoading(true);
    try {
      const response = await fetch("/api/excursions");
      const json = await response.json();
      if (!response.ok) throw new Error(json.error ?? "Failed to load excursions");
      setExcursions(json.excursions);
      setGuides(json.guides ?? []);
      setError(null);
    } catch (e) {
      setError(e instanceof Error ? e.message : "Failed to load excursions");
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => { load(); }, [load]);

  async function save(form: FormState) {
    setSaving(true);
    setError(null);
    try {
      const response = await fetch(editing ? `/api/excursions/${editing.id}` : "/api/excursions", { method: editing ? "PATCH" : "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify(form) });
      const json = await response.json();
      if (!response.ok) throw new Error(json.error ?? "Failed to save excursion");
      setShowForm(false);
      setEditing(null);
      await load();
    } catch (e) {
      setError(e instanceof Error ? e.message : "Failed to save excursion");
    } finally {
      setSaving(false);
    }
  }

  async function remove(id: string) {
    if (!window.confirm("Delete this excursion?")) return;
    const response = await fetch(`/api/excursions/${id}`, { method: "DELETE" });
    if (!response.ok) {
      const json = await response.json();
      setError(json.error ?? "Failed to delete excursion");
      return;
    }
    await load();
  }

  const formInitial = editing ? { ...editing } : EMPTY_FORM;

  return (
    <div className="mx-auto max-w-6xl space-y-6">
      <div className="flex items-center justify-between gap-4"><div><h1 className="text-xl font-semibold text-neutral-900 dark:text-neutral-100">Excursions</h1><p className="text-sm text-neutral-500">Manage experiences displayed in the guest app.</p></div><div className="flex gap-2"><button onClick={load} className="flex items-center gap-2 rounded-lg border border-neutral-300 px-3 py-2 text-sm font-medium text-neutral-700 dark:border-neutral-700 dark:text-neutral-300">{loading ? <Loader2 size={14} className="animate-spin" /> : <RefreshCw size={14} />}Refresh</button><button onClick={() => { setEditing(null); setShowForm(true); setError(null); }} className="flex items-center gap-2 rounded-lg bg-brand-600 px-3 py-2 text-sm font-medium text-white hover:bg-brand-700"><Plus size={15} />Add excursion</button></div></div>
      {error && !showForm && <p className="rounded-lg border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700 dark:border-red-900 dark:bg-red-950/30 dark:text-red-300">{error}</p>}
      {showForm && <ExcursionForm initial={formInitial} saving={saving} error={error} guides={guides} onCancel={() => { setShowForm(false); setEditing(null); setError(null); }} onSubmit={save} />}
      {loading ? <div className="flex justify-center py-16"><Loader2 className="animate-spin text-brand-600" /></div> : excursions.length === 0 ? <div className="rounded-xl border border-dashed border-neutral-300 px-6 py-16 text-center text-sm text-neutral-500 dark:border-neutral-700">No excursions yet. Add the first one for guests to see.</div> : <div className="overflow-hidden rounded-xl border border-neutral-200 bg-white dark:border-neutral-800 dark:bg-neutral-950"><div className="overflow-x-auto"><table className="w-full text-left text-sm"><thead className="border-b border-neutral-200 bg-neutral-50 text-xs uppercase tracking-wide text-neutral-500 dark:border-neutral-800 dark:bg-neutral-900"><tr><th className="px-4 py-3">Excursion</th><th className="px-4 py-3">Category</th><th className="px-4 py-3">Price</th><th className="px-4 py-3">Visibility</th><th className="px-4 py-3 text-right">Actions</th></tr></thead><tbody className="divide-y divide-neutral-100 dark:divide-neutral-800">{excursions.map((excursion) => <tr key={excursion.id}><td className="px-4 py-3"><p className="font-medium text-neutral-900 dark:text-neutral-100">{excursion.title}</p><p className="mt-0.5 max-w-xl truncate text-xs text-neutral-500">{excursion.location ?? "No location"} · {excursion.description}</p></td><td className="px-4 py-3 text-neutral-600 dark:text-neutral-400">{excursion.category ?? "—"}</td><td className="px-4 py-3 text-neutral-600 dark:text-neutral-400">{excursion.price == null ? "On request" : `${excursion.currency ?? "$"}${excursion.price}`}</td><td className="px-4 py-3"><span className={excursion.isActive ? "text-emerald-600" : "text-neutral-400"}>{excursion.isActive ? "Active" : "Hidden"}</span></td><td className="px-4 py-3"><div className="flex justify-end gap-3"><button onClick={() => { setEditing(excursion); setShowForm(true); setError(null); }} className="text-neutral-500 hover:text-brand-600" aria-label={`Edit ${excursion.title}`}><Pencil size={16} /></button><button onClick={() => remove(excursion.id)} className="text-neutral-500 hover:text-red-600" aria-label={`Delete ${excursion.title}`}><Trash2 size={16} /></button></div></td></tr>)}</tbody></table></div></div>}
    </div>
  );
}