"use client";

import { useCallback, useEffect, useState } from "react";
import { Loader2, Pencil, Plus, RefreshCw, Search, Trash2, X } from "lucide-react";

type User = { id: string; name: string; username: string; email: string; status: "ACTIVE" | "INACTIVE"; role: { id: string; name: string }; lastLoginAt: string | null };
type Role = { id: string; name: string };
type FormState = { name: string; username: string; email: string; password: string; roleId: string; status: "ACTIVE" | "INACTIVE" };
const EMPTY: FormState = { name: "", username: "", email: "", password: "", roleId: "", status: "ACTIVE" };
const input = "mt-1 w-full rounded-lg border border-neutral-300 bg-white px-3 py-2 text-sm dark:border-neutral-700 dark:bg-neutral-900";

export default function UsersPage() {
  const [users, setUsers] = useState<User[]>([]);
  const [roles, setRoles] = useState<Role[]>([]);
  const [query, setQuery] = useState("");
  const [form, setForm] = useState<FormState>(EMPTY);
  const [editing, setEditing] = useState<string | null>(null);
  const [showForm, setShowForm] = useState(false);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const load = useCallback(async () => {
    setLoading(true);
    try {
      const response = await fetch(`/api/users?q=${encodeURIComponent(query)}`);
      const json = await response.json();
      if (!response.ok) throw new Error(json.error ?? "Failed to load users");
      setUsers(json.users); setRoles(json.roles); setError(null);
    } catch (e) { setError(e instanceof Error ? e.message : "Failed to load users"); }
    finally { setLoading(false); }
  }, [query]);
  useEffect(() => { load(); }, [load]);
  function edit(user: User) { setEditing(user.id); setForm({ name: user.name, username: user.username, email: user.email, password: "", roleId: user.role.id, status: user.status }); setShowForm(true); }
  async function save(event: React.FormEvent) { event.preventDefault(); setSaving(true); try { const response = await fetch(editing ? `/api/users/${editing}` : "/api/users", { method: editing ? "PATCH" : "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify(form) }); const json = await response.json(); if (!response.ok) throw new Error(json.error ?? "Failed to save user"); setShowForm(false); setEditing(null); setForm(EMPTY); await load(); } catch (e) { setError(e instanceof Error ? e.message : "Failed to save user"); } finally { setSaving(false); } }
  async function remove(id: string) { if (!window.confirm("Delete this user?")) return; const response = await fetch(`/api/users/${id}`, { method: "DELETE" }); const json = await response.json(); if (!response.ok) setError(json.error ?? "Failed to delete user"); else await load(); }

  return <div className="mx-auto max-w-6xl space-y-6">
    <div className="flex items-center justify-between gap-3"><div><h1 className="text-xl font-semibold text-neutral-900 dark:text-neutral-100">Users</h1><p className="text-sm text-neutral-500">Manage staff access to the operations system.</p></div><button onClick={() => { setEditing(null); setForm({ ...EMPTY, roleId: roles[0]?.id ?? "" }); setShowForm(true); }} className="flex items-center gap-2 rounded-lg bg-brand-600 px-3 py-2 text-sm text-white"><Plus size={15} />Add user</button></div>
    <div className="flex gap-2"><div className="relative flex-1"><Search size={15} className="absolute left-3 top-1/2 -translate-y-1/2 text-neutral-400" /><input value={query} onChange={(e) => setQuery(e.target.value)} placeholder="Search name, username, or email" className="w-full rounded-lg border border-neutral-300 py-2 pl-9 pr-3 text-sm dark:border-neutral-700 dark:bg-neutral-900" /></div><button onClick={load} className="flex items-center gap-2 rounded-lg border px-3 text-sm"><RefreshCw size={14} />Refresh</button></div>
    {error && <p className="rounded-lg bg-red-50 px-4 py-3 text-sm text-red-700">{error}</p>}
    {showForm && <form onSubmit={save} className="space-y-4 rounded-xl border bg-white p-5 dark:border-neutral-800 dark:bg-neutral-950"><div className="flex items-center justify-between"><h2 className="font-semibold">{editing ? "Edit user" : "Add user"}</h2><button type="button" onClick={() => setShowForm(false)}><X size={18} /></button></div><div className="grid gap-4 sm:grid-cols-2"><label className="text-sm">Name<input required className={input} value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} /></label><label className="text-sm">Username<input required className={input} value={form.username} onChange={(e) => setForm({ ...form, username: e.target.value })} /></label><label className="text-sm">Email<input required type="email" className={input} value={form.email} onChange={(e) => setForm({ ...form, email: e.target.value })} /></label><label className="text-sm">{editing ? "New password (optional)" : "Password"}<input required={!editing} minLength={8} type="password" className={input} value={form.password} onChange={(e) => setForm({ ...form, password: e.target.value })} /></label><label className="text-sm">Role<select required className={input} value={form.roleId} onChange={(e) => setForm({ ...form, roleId: e.target.value })}>{roles.map((role) => <option key={role.id} value={role.id}>{role.name}</option>)}</select></label><label className="text-sm">Status<select className={input} value={form.status} onChange={(e) => setForm({ ...form, status: e.target.value as FormState["status"] })}><option value="ACTIVE">Active</option><option value="INACTIVE">Inactive</option></select></label></div><div className="flex justify-end gap-2"><button type="button" onClick={() => setShowForm(false)} className="rounded-lg border px-4 py-2 text-sm">Cancel</button><button disabled={saving} className="rounded-lg bg-brand-600 px-4 py-2 text-sm text-white">{saving ? "Saving..." : "Save user"}</button></div></form>}
    {loading ? <div className="flex justify-center py-16"><Loader2 className="animate-spin" /></div> : <div className="overflow-x-auto rounded-xl border bg-white dark:border-neutral-800 dark:bg-neutral-950"><table className="w-full text-left text-sm"><thead className="border-b bg-neutral-50 text-xs uppercase text-neutral-500"><tr><th className="px-4 py-3">User</th><th className="px-4 py-3">Role</th><th className="px-4 py-3">Status</th><th className="px-4 py-3">Last login</th><th className="px-4 py-3">Actions</th></tr></thead><tbody className="divide-y">{users.map((user) => <tr key={user.id}><td className="px-4 py-3"><p className="font-medium">{user.name}</p><p className="text-xs text-neutral-500">{user.username} · {user.email}</p></td><td className="px-4 py-3">{user.role.name}</td><td className="px-4 py-3"><span className={user.status === "ACTIVE" ? "text-emerald-600" : "text-neutral-400"}>{user.status}</span></td><td className="px-4 py-3 text-neutral-500">{user.lastLoginAt ? new Date(user.lastLoginAt).toLocaleString() : "Never"}</td><td className="px-4 py-3"><div className="flex gap-3"><button onClick={() => edit(user)} aria-label={`Edit ${user.name}`}><Pencil size={16} /></button><button onClick={() => remove(user.id)} aria-label={`Delete ${user.name}`}><Trash2 size={16} /></button></div></td></tr>)}</tbody></table></div>}
  </div>;
}
