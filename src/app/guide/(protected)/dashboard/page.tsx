"use client";

import { useCallback, useEffect, useMemo, useState } from "react";
import { QRCodeSVG } from "qrcode.react";
import {
  ArrowLeft,
  CalendarDays,
  ChevronRight,
  Clock,
  Compass,
  FileSpreadsheet,
  Loader2,
  MapPin,
  Phone,
  Plane,
  QrCode,
  RefreshCw,
  Search,
  Users,
  UtensilsCrossed,
  X,
} from "lucide-react";

const STATUS_STYLES: Record<string, string> = {
  PENDING: "bg-amber-50 text-amber-700",
  CONFIRMED: "bg-green-50 text-green-700",
  CANCELLED: "bg-red-50 text-red-700",
  COMPLETED: "bg-gray-100 text-gray-600",
};

interface GuideBooking {
  id: string;
  bookingReference: string;
  status: string;
  checkInDate: string | null;
  checkOutDate: string | null;
  numberOfGuests: number | null;
  clientsNameRaw: string | null;
  arrivalFlight: string | null;
  departureFlight: string | null;
  pickupTime: string | null;
  mealPlan: string | null;
  guest: { id: string; fullName: string; phoneNumber: string | null; email: string | null } | null;
  hotel: { id: string; name: string; city: string | null; phoneNumber: string | null } | null;
  import: { id: string; fileName: string; createdAt: string } | null;
}

interface BookingFileGroup {
  id: string;
  fileName: string;
  uploadedAt: string | null;
  bookings: GuideBooking[];
}

interface GuideExcursionReservation {
  id: string;
  reservedDate: string;
  status: string;
  notes: string | null;
  excursion: { title: string; location: string | null };
  guest: { fullName: string; phoneNumber: string | null; email: string | null };
}

interface GuideServiceReservation {
  id: string;
  reservedDate: string;
  status: string;
  notes: string | null;
  service: { title: string; category: string };
  guest: { fullName: string; phoneNumber: string | null; email: string | null };
}

function formatDate(value: string | null, withYear = false) {
  if (!value) return "Not set";
  const date = new Date(value);
  if (Number.isNaN(date.getTime())) return "Not set";
  return date.toLocaleDateString(undefined, {
    month: "short",
    day: "numeric",
    ...(withYear ? { year: "numeric" } : {}),
  });
}

function dateKey(value: string | null) {
  return value ? value.slice(0, 10) : "";
}

function getGreeting() {
  const hour = new Date().getHours();
  if (hour < 12) return "Good morning";
  if (hour < 17) return "Good afternoon";
  return "Good evening";
}

function GuestQrModal({ booking, onClose }: { booking: GuideBooking; onClose: () => void }) {
  const [url, setUrl] = useState("");

  useEffect(() => {
    setUrl(`${window.location.origin}/guest/verify/${booking.id}`);
  }, [booking.id]);

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-end bg-black/40 p-4 backdrop-blur-sm sm:p-6">
      <div className="w-full max-w-sm rounded-[28px] border border-white/70 bg-white/80 p-6 shadow-2xl backdrop-blur-2xl">
        <div className="mb-5 flex items-center justify-between">
          <div>
            <h2 className="text-lg font-semibold text-[#172033]">Guest itinerary</h2>
            <p className="mt-1 text-sm text-[#758198]">
              {booking.guest?.fullName ?? booking.clientsNameRaw ?? "Guest"} can scan this code.
            </p>
          </div>
          <button onClick={onClose} aria-label="Close QR code" className="rounded-full bg-[#EEF2FA] p-2 text-[#34405A]">
            <X size={18} />
          </button>
        </div>
        {url ? (
          <div className="mx-auto flex w-fit rounded-2xl border border-[#DCE4F2] bg-white p-4">
            <QRCodeSVG value={url} size={210} />
          </div>
        ) : (
          <div className="flex h-[242px] items-center justify-center">
            <Loader2 size={22} className="animate-spin text-[#758198]" />
          </div>
        )}
        <p className="mt-4 text-center font-mono text-xs tracking-widest text-[#758198]">
          {booking.bookingReference}
        </p>
      </div>
    </div>
  );
}

function BookingCard({ booking, onShowQr }: { booking: GuideBooking; onShowQr: () => void }) {
  const [expanded, setExpanded] = useState(false);
  const guestName = booking.guest?.fullName ?? booking.clientsNameRaw ?? "Guest";
  const statusClass = STATUS_STYLES[booking.status] ?? STATUS_STYLES.PENDING;

  return (
    <article className="overflow-hidden rounded-2xl border border-white/80 bg-white/65 shadow-[0_12px_32px_rgba(47,64,108,0.08)] backdrop-blur-xl">
      <div className="flex items-start gap-3 p-4">
        <button onClick={() => setExpanded((value) => !value)} className="min-w-0 flex-1 text-left">
          <div className="mb-2 flex flex-wrap items-center gap-2">
            <span className={`rounded-full px-2.5 py-1 text-[11px] font-semibold ${statusClass}`}>
              {booking.status.toLowerCase().replace(/^\w/, (letter) => letter.toUpperCase())}
            </span>
            <span className="text-xs text-[#758198]">{booking.bookingReference}</span>
          </div>
          <h3 className="truncate text-base font-semibold text-[#172033]">{guestName}</h3>
          <p className="mt-1 flex items-center gap-1.5 truncate text-sm text-[#536078]">
            <MapPin size={14} className="shrink-0 text-[#758198]" />
            {booking.hotel?.name ?? booking.hotel?.city ?? "Hotel not set"}
          </p>
        </button>
        <div className="flex shrink-0 items-center gap-1">
          <button
            onClick={onShowQr}
            aria-label={`Show itinerary QR for ${guestName}`}
            className="rounded-full bg-[#EAF0FF] p-2.5 text-[#4169E1]"
          >
            <QrCode size={18} />
          </button>
          <button
            onClick={() => setExpanded((value) => !value)}
            aria-label={expanded ? "Collapse booking details" : "Expand booking details"}
            className="rounded-full p-2.5 text-[#758198]"
          >
            <ChevronRight size={18} className={`transition-transform ${expanded ? "rotate-90" : ""}`} />
          </button>
        </div>
      </div>

      <div className="flex flex-wrap items-center gap-x-4 gap-y-2 border-t border-[#EEF2FA] px-4 py-3 text-sm text-[#536078]">
        <span className="flex items-center gap-1.5">
          <CalendarDays size={15} className="text-[#758198]" />
          {formatDate(booking.checkInDate)} – {formatDate(booking.checkOutDate)}
        </span>
        {booking.numberOfGuests != null && (
          <span className="flex items-center gap-1.5">
            <Users size={15} className="text-[#758198]" />
            {booking.numberOfGuests} guests
          </span>
        )}
      </div>

      {expanded && (
        <div className="space-y-4 border-t border-white/70 bg-white/35 p-4 backdrop-blur-xl">
          <div className="grid grid-cols-2 gap-3 text-sm">
            <Detail label="Arrival" value={formatDate(booking.checkInDate, true)} />
            <Detail label="Departure" value={formatDate(booking.checkOutDate, true)} />
            {booking.pickupTime && <Detail label="Pickup time" value={booking.pickupTime} icon={<Clock size={14} />} />}
            {booking.mealPlan && <Detail label="Meal plan" value={booking.mealPlan} icon={<UtensilsCrossed size={14} />} />}
            {booking.arrivalFlight && <Detail label="Arrival flight" value={booking.arrivalFlight} icon={<Plane size={14} />} />}
            {booking.departureFlight && <Detail label="Departure flight" value={booking.departureFlight} icon={<Plane size={14} />} />}
          </div>
          <div className="flex gap-2">
            {booking.guest?.phoneNumber && (
              <a href={`tel:${booking.guest.phoneNumber}`} className="flex flex-1 items-center justify-center gap-2 rounded-xl bg-[#4169E1] px-3 py-3 text-sm font-semibold text-white">
                <Phone size={16} /> Call guest
              </a>
            )}
            {booking.hotel?.phoneNumber && (
              <a href={`tel:${booking.hotel.phoneNumber}`} className="flex flex-1 items-center justify-center gap-2 rounded-xl border border-[#DCE4F2] bg-white px-3 py-3 text-sm font-semibold text-[#172033]">
                <Phone size={16} /> Call hotel
              </a>
            )}
          </div>
        </div>
      )}
    </article>
  );
}

function Detail({ label, value, icon }: { label: string; value: string; icon?: React.ReactNode }) {
  return (
    <div className="min-w-0">
      <p className="flex items-center gap-1.5 text-xs text-[#758198]">{icon}{label}</p>
      <p className="mt-1 break-words font-medium text-[#172033]">{value}</p>
    </div>
  );
}

function ReservationCard({
  title,
  subtitle,
  status,
  guestName,
  contact,
  notes,
}: {
  title: string;
  subtitle: string;
  status: string;
  guestName: string;
  contact: string;
  notes: string | null;
}) {
  return (
    <article className="rounded-2xl border border-white/80 bg-white/65 p-4 shadow-[0_12px_32px_rgba(47,64,108,0.08)] backdrop-blur-xl">
      <div className="flex items-start justify-between gap-3">
        <div className="min-w-0">
          <h3 className="font-semibold text-[#172033]">{title}</h3>
          <p className="mt-1 text-sm text-[#536078]">{subtitle}</p>
        </div>
        <span className="shrink-0 rounded-full bg-[#EAF0FF] px-2.5 py-1 text-xs font-medium text-[#4169E1]">
          {status}
        </span>
      </div>
      <p className="mt-3 text-sm text-[#172033]">{guestName}</p>
      <p className="mt-1 text-sm text-[#758198]">{contact}</p>
      {notes && <p className="mt-3 rounded-xl bg-white/45 p-3 text-sm text-[#536078]">{notes}</p>}
    </article>
  );
}

export default function GuideDashboardPage() {
  const [bookings, setBookings] = useState<GuideBooking[] | null>(null);
  const [excursionReservations, setExcursionReservations] = useState<GuideExcursionReservation[]>([]);
  const [serviceReservations, setServiceReservations] = useState<GuideServiceReservation[]>([]);
  const [selectedFileId, setSelectedFileId] = useState<string | null>(null);
  const [guestSearch, setGuestSearch] = useState("");
  const [arrivalDate, setArrivalDate] = useState("");
  const [departureDate, setDepartureDate] = useState("");
  const [qrBooking, setQrBooking] = useState<GuideBooking | null>(null);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const load = useCallback(async (isRefresh = false) => {
    if (isRefresh) setRefreshing(true);
    else setLoading(true);
    setError(null);
    try {
      const [bookingRes, excursionRes, serviceRes] = await Promise.all([
        fetch("/api/guide/bookings", { cache: "no-store" }),
        fetch("/api/guide/excursion-reservations", { cache: "no-store" }),
        fetch("/api/guide/service-reservations", { cache: "no-store" }),
      ]);
      if (!bookingRes.ok || !excursionRes.ok || !serviceRes.ok) {
        throw new Error("Couldn't load your assignments. Tap refresh to try again.");
      }
      const [bookingJson, excursionJson, serviceJson] = await Promise.all([
        bookingRes.json(),
        excursionRes.json(),
        serviceRes.json(),
      ]);
      setBookings(bookingJson.bookings);
      setExcursionReservations(excursionJson.reservations);
      setServiceReservations(serviceJson.reservations);
    } catch (reason) {
      setError(reason instanceof Error ? reason.message : "Couldn't load your assignments.");
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  }, []);

  useEffect(() => {
    load();
  }, [load]);

  const fileGroups = useMemo(() => {
    const groups = new Map<string, BookingFileGroup>();
    for (const booking of bookings ?? []) {
      const id = booking.import?.id ?? "no-import-file";
      const group = groups.get(id);
      if (group) {
        group.bookings.push(booking);
      } else {
        groups.set(id, {
          id,
          fileName: booking.import?.fileName ?? "Bookings without an import file",
          uploadedAt: booking.import?.createdAt ?? null,
          bookings: [booking],
        });
      }
    }
    return Array.from(groups.values()).sort((a, b) => {
      if (!a.uploadedAt) return 1;
      if (!b.uploadedAt) return -1;
      return new Date(b.uploadedAt).getTime() - new Date(a.uploadedAt).getTime();
    });
  }, [bookings]);

  const selectedFile = fileGroups.find((group) => group.id === selectedFileId) ?? null;
  const visibleBookings = useMemo(() => {
    const query = guestSearch.trim().toLocaleLowerCase();
    return (selectedFile?.bookings ?? []).filter((booking) => {
      const name = booking.guest?.fullName ?? booking.clientsNameRaw ?? "";
      return (
        (!query || name.toLocaleLowerCase().includes(query)) &&
        (!arrivalDate || dateKey(booking.checkInDate) === arrivalDate) &&
        (!departureDate || dateKey(booking.checkOutDate) === departureDate)
      );
    });
  }, [arrivalDate, departureDate, guestSearch, selectedFile]);

  function openFile(id: string) {
    setSelectedFileId(id);
    setGuestSearch("");
    setArrivalDate("");
    setDepartureDate("");
  }

  function clearSearch() {
    setGuestSearch("");
    setArrivalDate("");
    setDepartureDate("");
  }

  return (
    <div className="relative isolate min-h-screen bg-gradient-to-br from-[#EFF4FF] via-[#F7F7FC] to-[#EDF8F5] pb-10 text-[#172033]">
      <div aria-hidden className="pointer-events-none fixed inset-0 z-0 overflow-hidden">
        <div className="absolute -left-24 -top-32 h-96 w-96 rounded-full bg-blue-200/50 blur-3xl" />
        <div className="absolute -right-20 top-1/3 h-80 w-80 rounded-full bg-violet-200/40 blur-3xl" />
        <div className="absolute -bottom-32 left-1/3 h-96 w-96 rounded-full bg-cyan-100/60 blur-3xl" />
      </div>
      <header className="sticky top-0 z-20 border-b border-white/60 bg-white/55 px-4 pb-4 pt-[max(1rem,env(safe-area-inset-top))] shadow-[0_8px_32px_rgba(31,38,135,0.06)] backdrop-blur-2xl">
        <div className="mx-auto flex max-w-2xl items-center justify-between gap-3">
          <div className="min-w-0">
            {selectedFile ? (
              <button onClick={() => setSelectedFileId(null)} className="mb-2 flex items-center gap-1 text-sm font-medium text-[#4169E1]">
                <ArrowLeft size={16} /> All booking files
              </button>
            ) : (
              <p className="flex items-center gap-1.5 text-xs font-semibold uppercase tracking-wide text-[#4169E1]">
                <Compass size={14} /> {getGreeting()}
              </p>
            )}
            <h1 className="truncate text-[26px] font-bold tracking-tight">
              {selectedFile ? "Bookings" : "Your assignments"}
            </h1>
            <p className="truncate text-sm text-[#758198]">
              {selectedFile
                ? selectedFile.fileName
                : `${bookings?.length ?? 0} bookings · ${fileGroups.length} files`}
            </p>
          </div>
          <button
            onClick={() => load(true)}
            disabled={refreshing}
            aria-label="Refresh assignments"
            className="flex h-11 w-11 shrink-0 items-center justify-center rounded-full border border-white/70 bg-white/60 text-[#4169E1] shadow-sm backdrop-blur-xl disabled:opacity-60"
          >
            {refreshing ? <Loader2 size={19} className="animate-spin" /> : <RefreshCw size={18} />}
          </button>
        </div>
      </header>

      <main className="relative z-10 mx-auto max-w-2xl space-y-6 px-4 pt-5">
        {error && (
          <div role="alert" className="flex items-center justify-between gap-3 rounded-2xl border border-red-200 bg-red-50 p-4 text-sm text-red-700">
            <span>{error}</span>
            <button onClick={() => load(true)} className="shrink-0 font-semibold">Try again</button>
          </div>
        )}

        {loading ? (
          <div className="flex flex-col items-center gap-3 py-20 text-sm text-[#758198]">
            <Loader2 size={24} className="animate-spin text-[#4169E1]" />
            Loading your assignments…
          </div>
        ) : selectedFile ? (
          <>
            <section className="space-y-3 rounded-2xl border border-white/80 bg-white/65 p-4 shadow-[0_12px_32px_rgba(47,64,108,0.08)] backdrop-blur-xl" aria-label="Search bookings">
              <label className="flex items-center gap-3 rounded-xl border border-white/80 bg-white/60 px-3.5 py-3 shadow-inner backdrop-blur-xl">
                <Search size={18} className="shrink-0 text-[#758198]" />
                <input
                  type="search"
                  value={guestSearch}
                  onChange={(event) => setGuestSearch(event.target.value)}
                  placeholder="Search guest name"
                  className="min-w-0 flex-1 bg-transparent text-base text-[#172033] outline-none placeholder:text-[#758198]"
                />
              </label>
              <div className="grid grid-cols-2 gap-3">
                <label className="min-w-0">
                  <span className="mb-1.5 block text-xs font-medium text-[#536078]">Arrival date</span>
                  <input
                    type="date"
                    value={arrivalDate}
                    onChange={(event) => setArrivalDate(event.target.value)}
                    className="w-full min-w-0 rounded-xl border border-white/80 bg-white/60 px-3 py-3 text-sm text-[#172033] shadow-inner backdrop-blur-xl"
                  />
                </label>
                <label className="min-w-0">
                  <span className="mb-1.5 block text-xs font-medium text-[#536078]">Departure date</span>
                  <input
                    type="date"
                    value={departureDate}
                    onChange={(event) => setDepartureDate(event.target.value)}
                    className="w-full min-w-0 rounded-xl border border-white/80 bg-white/60 px-3 py-3 text-sm text-[#172033] shadow-inner backdrop-blur-xl"
                  />
                </label>
              </div>
              <div className="flex items-center justify-between text-sm">
                <span className="text-[#536078]">{visibleBookings.length} bookings</span>
                {(guestSearch || arrivalDate || departureDate) && (
                  <button onClick={clearSearch} className="font-medium text-[#4169E1]">Clear filters</button>
                )}
              </div>
            </section>

            {visibleBookings.length ? (
              <section className="space-y-3" aria-label="Bookings in selected file">
                {visibleBookings.map((booking) => (
                  <BookingCard key={booking.id} booking={booking} onShowQr={() => setQrBooking(booking)} />
                ))}
              </section>
            ) : (
              <div className="rounded-2xl border border-white/80 bg-white/65 px-5 py-12 text-center shadow-[0_12px_32px_rgba(47,64,108,0.08)] backdrop-blur-xl">
                <Search size={26} className="mx-auto text-[#758198]" />
                <h2 className="mt-3 font-semibold">{selectedFile.bookings.length ? "No matching bookings" : "No bookings in this file"}</h2>
                <p className="mt-1 text-sm text-[#758198]">
                  {selectedFile.bookings.length ? "Try another name or date, or clear your filters." : "There are no bookings assigned to you in this file."}
                </p>
              </div>
            )}
          </>
        ) : (
          <>
            <section>
              <div className="mb-3">
                <h2 className="text-lg font-semibold">Booking files</h2>
                <p className="mt-1 text-sm text-[#758198]">Choose a file to see its assigned bookings.</p>
              </div>
              {fileGroups.length ? (
                <div className="overflow-hidden rounded-2xl border border-white/80 bg-white/60 shadow-[0_12px_32px_rgba(47,64,108,0.08)] backdrop-blur-xl">
                  {fileGroups.map((group, index) => (
                    <button
                      key={group.id}
                      onClick={() => openFile(group.id)}
                      className={`flex w-full items-center gap-3 p-4 text-left transition-colors hover:bg-white/50 active:bg-white/70 ${index ? "border-t border-white/70" : ""}`}
                    >
                      <span className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-[#EAF0FF] text-[#4169E1]">
                        <FileSpreadsheet size={21} />
                      </span>
                      <span className="min-w-0 flex-1">
                        <span className="block truncate font-semibold text-[#172033]">{group.fileName}</span>
                        <span className="mt-1 block text-sm text-[#758198]">
                          {group.uploadedAt ? `Added ${formatDate(group.uploadedAt, true)}` : "No import date"}
                          {" · "}{group.bookings.length} {group.bookings.length === 1 ? "booking" : "bookings"}
                        </span>
                      </span>
                      <ChevronRight size={19} className="shrink-0 text-[#AAB7D0]" />
                    </button>
                  ))}
                </div>
              ) : (
                <div className="rounded-2xl border border-white/80 bg-white/65 px-5 py-12 text-center shadow-[0_12px_32px_rgba(47,64,108,0.08)] backdrop-blur-xl">
                  <FileSpreadsheet size={28} className="mx-auto text-[#758198]" />
                  <h3 className="mt-3 font-semibold">No bookings assigned yet</h3>
                  <p className="mt-1 text-sm text-[#758198]">Bookings assigned to you will appear here.</p>
                </div>
              )}
            </section>

            <section className="space-y-3">
              <div className="flex items-center justify-between">
                <div>
                  <h2 className="text-lg font-semibold">Excursions</h2>
                  <p className="text-sm text-[#758198]">Your reserved activities</p>
                </div>
                <span className="rounded-full border border-white/70 bg-white/60 px-3 py-1 text-sm font-semibold text-[#4169E1] shadow-sm backdrop-blur-xl">{excursionReservations.length}</span>
              </div>
              {excursionReservations.length ? excursionReservations.map((reservation) => (
                <ReservationCard
                  key={reservation.id}
                  title={reservation.excursion.title}
                  subtitle={`${reservation.excursion.location ?? "No location"} · ${formatDate(reservation.reservedDate, true)}`}
                  status={reservation.status}
                  guestName={reservation.guest.fullName}
                  contact={reservation.guest.phoneNumber ?? reservation.guest.email ?? "No contact details"}
                  notes={reservation.notes}
                />
              )) : (
                <p className="rounded-2xl border border-white/80 bg-white/60 p-4 text-sm text-[#758198] backdrop-blur-xl">No excursions assigned.</p>
              )}
            </section>

            <section className="space-y-3">
              <div className="flex items-center justify-between">
                <div>
                  <h2 className="text-lg font-semibold">Services</h2>
                  <p className="text-sm text-[#758198]">Your reserved services</p>
                </div>
                <span className="rounded-full border border-white/70 bg-white/60 px-3 py-1 text-sm font-semibold text-[#4169E1] shadow-sm backdrop-blur-xl">{serviceReservations.length}</span>
              </div>
              {serviceReservations.length ? serviceReservations.map((reservation) => (
                <ReservationCard
                  key={reservation.id}
                  title={reservation.service.title}
                  subtitle={`${reservation.service.category} · ${formatDate(reservation.reservedDate, true)}`}
                  status={reservation.status}
                  guestName={reservation.guest.fullName}
                  contact={reservation.guest.phoneNumber ?? reservation.guest.email ?? "No contact details"}
                  notes={reservation.notes}
                />
              )) : (
                <p className="rounded-2xl border border-white/80 bg-white/60 p-4 text-sm text-[#758198] backdrop-blur-xl">No services assigned.</p>
              )}
            </section>
          </>
        )}
      </main>
      {qrBooking && <GuestQrModal booking={qrBooking} onClose={() => setQrBooking(null)} />}
    </div>
  );
}
