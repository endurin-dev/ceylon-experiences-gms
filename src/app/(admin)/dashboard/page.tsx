import Link from "next/link";
import { ArrowRight, ChevronRight, Clock3, LogIn, LogOut, MessageCircle } from "lucide-react";
import { prisma } from "@/lib/prisma";

function dateLabel(value: Date | null) {
  if (!value) return "Date not set";
  return value.toLocaleDateString(undefined, { month: "short", day: "numeric", year: "numeric" });
}

function relativeWindow(days: number) {
  const date = new Date();
  date.setHours(23, 59, 59, 999);
  date.setDate(date.getDate() + days);
  return date;
}

function Section({ title, count, href, children, className = "" }: { title: string; count?: number; href: string; children: React.ReactNode; className?: string }) {
  return <section className={`rounded-xl border border-neutral-200 bg-white shadow-sm dark:border-neutral-800 dark:bg-neutral-950 ${className}`}><div className="flex items-center justify-between border-b border-neutral-100 px-5 py-4 dark:border-neutral-800"><div className="flex items-center gap-2"><h2 className="font-semibold text-neutral-900 dark:text-neutral-100">{title}</h2>{count !== undefined && <span className="rounded-full bg-brand-50 px-2 py-0.5 text-xs font-semibold text-brand-700 dark:bg-brand-900/30 dark:text-brand-300">{count}</span>}</div><Link href={href} className="flex items-center gap-1 text-xs font-medium text-brand-600 hover:text-brand-700">View all <ArrowRight size={13} /></Link></div>{children}</section>;
}

function Empty({ children }: { children: string }) {
  return <p className="px-5 py-8 text-center text-sm text-neutral-500">{children}</p>;
}

export default async function DashboardPage() {
    const today = new Date();
    today.setHours(0, 0, 0, 0);
    const todayEnd = new Date(today);
    todayEnd.setHours(23, 59, 59, 999);
    const upcomingEnd = relativeWindow(30);
    const recentStart = new Date(today);
    recentStart.setDate(recentStart.getDate() - 7);

    const [excursionRequests, serviceRequests, guestMessages, upcomingBookings, recentDepartures] = await Promise.all([
      prisma.excursionReservation.findMany({ where: { status: "PENDING" }, include: { excursion: { select: { title: true, location: true } }, guest: { select: { fullName: true } }, guide: { select: { fullName: true } } }, orderBy: [{ reservedDate: "asc" }, { createdAt: "desc" }], take: 6 }),
      prisma.serviceReservation.findMany({ where: { status: "PENDING" }, include: { service: { select: { title: true, category: true } }, guest: { select: { fullName: true } }, guide: { select: { fullName: true } } }, orderBy: [{ reservedDate: "asc" }, { createdAt: "desc" }], take: 6 }),
      prisma.supportThread.findMany({ where: { messages: { some: { sender: "GUEST" } } }, include: { guest: { select: { fullName: true } }, messages: { where: { sender: "GUEST" }, orderBy: { createdAt: "desc" }, take: 1 } }, orderBy: { updatedAt: "desc" }, take: 6 }),
      prisma.booking.findMany({ where: { OR: [{ checkInDate: { gte: today, lte: upcomingEnd } }, { checkOutDate: { gte: today, lte: upcomingEnd } }] }, include: { guest: { select: { fullName: true } }, hotel: { select: { name: true, city: true } } }, orderBy: [{ checkInDate: "asc" }, { checkOutDate: "asc" }], take: 20 }),
      prisma.booking.findMany({ where: { checkOutDate: { gte: recentStart, lte: todayEnd }, status: { not: "CANCELLED" } }, include: { guest: { select: { fullName: true } }, hotel: { select: { name: true, city: true } } }, orderBy: { checkOutDate: "desc" }, take: 8 }),
    ]);

    const arrivals = upcomingBookings.filter((booking) => booking.checkInDate);
    const departures = upcomingBookings.filter((booking) => booking.checkOutDate);

    return <div className="mx-auto max-w-7xl space-y-6">
      <div><h1 className="text-xl font-semibold text-neutral-900 dark:text-neutral-100">Operations dashboard</h1><p className="text-sm text-neutral-500">The next actions for your travel team.</p></div>
<section className="overflow-hidden rounded-xl border-2 border-rose-200 bg-rose-50 shadow-sm dark:border-rose-900/60 dark:bg-rose-950/20"><div className="flex items-center justify-between border-b border-rose-200 px-5 py-4 dark:border-rose-900/60"><div className="flex items-center gap-2"><Clock3 size={18} className="text-rose-600" /><div><h2 className="font-semibold text-rose-900 dark:text-rose-200">Recent departures</h2><p className="text-xs text-rose-700/70 dark:text-rose-300/70">Guests who checked out in the last 7 days</p></div><span className="rounded-full bg-rose-600 px-2 py-0.5 text-xs font-bold text-white">{recentDepartures.length}</span></div><Link href="/bookings" className="flex items-center gap-1 text-xs font-semibold text-rose-700 dark:text-rose-300">Open bookings <ArrowRight size={13} /></Link></div>{recentDepartures.length === 0 ? <p className="px-5 py-8 text-center text-sm text-rose-700/70 dark:text-rose-300/70">No recent departures.</p> : <div className="grid gap-px bg-rose-200 sm:grid-cols-2 lg:grid-cols-4 dark:bg-rose-900/50">{recentDepartures.map((booking) => <Link href={`/bookings/${booking.id}`} key={booking.id} className="bg-rose-50 p-4 hover:bg-white dark:bg-rose-950/20 dark:hover:bg-rose-950/40"><p className="text-sm font-semibold text-rose-950 dark:text-rose-100">{booking.guest.fullName}</p><p className="mt-1 text-xs text-rose-800/70 dark:text-rose-200/70">{booking.hotel?.name ?? "Hotel not set"}</p><p className="mt-2 text-xs font-bold text-rose-700 dark:text-rose-300">Departed {dateLabel(booking.checkOutDate)}</p></Link>)}</div>}</section>

      <div className="grid gap-6 lg:grid-cols-2">
        <Section title="New excursion requests" count={excursionRequests.length} href="/excursion-reservations"><div className="divide-y divide-neutral-100 dark:divide-neutral-800">{excursionRequests.length === 0 ? <Empty>No new excursion requests.</Empty> : excursionRequests.map((request) => <Link href="/excursion-reservations" key={request.id} className="flex items-center justify-between gap-4 px-5 py-3 hover:bg-neutral-50 dark:hover:bg-neutral-900"><div className="min-w-0"><p className="truncate text-sm font-medium text-neutral-900 dark:text-neutral-100">{request.excursion.title}</p><p className="mt-0.5 text-xs text-neutral-500">{request.guest.fullName} · {request.excursion.location ?? "Location not set"}</p></div><div className="shrink-0 text-right"><p className="text-xs font-semibold text-amber-600">{dateLabel(request.reservedDate)}</p><p className="text-[11px] text-neutral-400">{request.guide?.fullName ?? "Unassigned"}</p></div><ChevronRight size={15} className="shrink-0 text-neutral-400" /></Link>)}</div></Section>
        <Section title="New service requests" count={serviceRequests.length} href="/service-reservations"><div className="divide-y divide-neutral-100 dark:divide-neutral-800">{serviceRequests.length === 0 ? <Empty>No new service requests.</Empty> : serviceRequests.map((request) => <Link href="/service-reservations" key={request.id} className="flex items-center justify-between gap-4 px-5 py-3 hover:bg-neutral-50 dark:hover:bg-neutral-900"><div className="min-w-0"><p className="truncate text-sm font-medium text-neutral-900 dark:text-neutral-100">{request.service.title}</p><p className="mt-0.5 text-xs text-neutral-500">{request.guest.fullName} · {request.service.category}</p></div><div className="shrink-0 text-right"><p className="text-xs font-semibold text-amber-600">{dateLabel(request.reservedDate)}</p><p className="text-[11px] text-neutral-400">{request.guide?.fullName ?? "Unassigned"}</p></div><ChevronRight size={15} className="shrink-0 text-neutral-400" /></Link>)}</div></Section>
      </div>

      <Section title="New messages from guests" count={guestMessages.length} href="/feedback"><div className="divide-y divide-neutral-100 dark:divide-neutral-800">{guestMessages.length === 0 ? <Empty>No new guest messages.</Empty> : guestMessages.map((thread) => <Link href="/feedback" key={thread.id} className="flex items-start gap-3 px-5 py-3 hover:bg-neutral-50 dark:hover:bg-neutral-900"><span className="mt-0.5 flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-brand-50 text-brand-600 dark:bg-brand-900/30 dark:text-brand-300"><MessageCircle size={15} /></span><div className="min-w-0"><p className="text-sm font-medium text-neutral-900 dark:text-neutral-100">{thread.guest.fullName}</p><p className="mt-0.5 truncate text-sm text-neutral-500">{thread.messages[0]?.body ?? "New conversation"}</p></div><span className="ml-auto shrink-0 text-xs text-neutral-400">{thread.messages[0] ? dateLabel(thread.messages[0].createdAt) : "New"}</span></Link>)}</div></Section>

      <div className="grid gap-6 lg:grid-cols-2"><Section title="Upcoming arrivals" count={arrivals.length} href="/calendar"><div className="divide-y divide-neutral-100 dark:divide-neutral-800">{arrivals.length === 0 ? <Empty>No arrivals in the next 30 days.</Empty> : arrivals.slice(0, 8).map((booking) => <div key={`arrival-${booking.id}`} className="flex items-center gap-3 px-5 py-3"><span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-emerald-50 text-emerald-600 dark:bg-emerald-900/20 dark:text-emerald-300"><LogIn size={15} /></span><div className="min-w-0 flex-1"><p className="truncate text-sm font-medium text-neutral-900 dark:text-neutral-100">{booking.guest.fullName}</p><p className="truncate text-xs text-neutral-500">{booking.hotel?.name ?? "Hotel not set"} · {booking.hotel?.city ?? ""}</p></div><span className="shrink-0 text-xs font-semibold text-emerald-600">{dateLabel(booking.checkInDate)}</span></div>)}</div></Section><Section title="Upcoming departures" count={departures.length} href="/calendar"><div className="divide-y divide-neutral-100 dark:divide-neutral-800">{departures.length === 0 ? <Empty>No departures in the next 30 days.</Empty> : departures.slice(0, 8).map((booking) => <div key={`departure-${booking.id}`} className="flex items-center gap-3 px-5 py-3"><span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-orange-50 text-orange-600 dark:bg-orange-900/20 dark:text-orange-300"><LogOut size={15} /></span><div className="min-w-0 flex-1"><p className="truncate text-sm font-medium text-neutral-900 dark:text-neutral-100">{booking.guest.fullName}</p><p className="truncate text-xs text-neutral-500">{booking.hotel?.name ?? "Hotel not set"} · {booking.hotel?.city ?? ""}</p></div><span className="shrink-0 text-xs font-semibold text-orange-600">{dateLabel(booking.checkOutDate)}</span></div>)}</div></Section></div>


    </div>;
}
