"use client";

import { useEffect, useState } from "react";
import { Printer } from "lucide-react";
import { QRCodeSVG } from "qrcode.react";

interface QrBooking {
  id: string;
  bookingReference: string;
  guestName: string | null;
  clientsNameRaw: string | null;
}

export function QrSheetClient({
  fileName,
  bookings,
}: {
  fileName: string;
  bookings: QrBooking[];
}) {
  const [origin, setOrigin] = useState("");

  useEffect(() => {
    setOrigin(window.location.origin);
  }, []);

  const cards = bookings.flatMap((booking) => {
    const names = (booking.clientsNameRaw ?? "")
      .split(/[;,\n]+/)
      .map((name) => name.trim())
      .filter(Boolean);
    const people = names.length > 0 ? names : [booking.guestName ?? "Guest"];

    return people.map((name) => ({ ...booking, name }));
  });

  return (
    <>
      <div className="print-toolbar">
        <div>
          <strong>QR print sheet</strong>
          <span>{fileName} · {cards.length} label{cards.length === 1 ? "" : "s"}</span>
        </div>
        <button type="button" onClick={() => window.print()}>
          <Printer size={16} /> Print A4 sheet
        </button>
      </div>

      <main className="sheet">
        {cards.map((card, index) => (
          <section className="qr-card" key={`${card.id}-${index}`}>
            {origin ? (
              <QRCodeSVG value={`${origin}/guest/verify/${card.id}`} size={112} marginSize={1} />
            ) : (
              <div className="qr-placeholder" />
            )}
            <strong>{card.name}</strong>
            <span>{card.bookingReference}</span>
          </section>
        ))}
      </main>

      <style jsx global>{`
        @page {
          size: A4 portrait;
          margin: 10mm;
        }

        html,
        body {
          margin: 0;
          background: #fff;
          color: #111;
          font-family: Arial, sans-serif;
        }

        .print-toolbar {
          display: flex;
          align-items: center;
          justify-content: space-between;
          gap: 16px;
          padding: 16px 24px;
          border-bottom: 1px solid #ddd;
        }

        .print-toolbar div {
          display: flex;
          flex-direction: column;
          gap: 2px;
        }

        .print-toolbar span {
          color: #666;
          font-size: 13px;
        }

        .print-toolbar button {
          display: inline-flex;
          align-items: center;
          gap: 8px;
          border: 0;
          border-radius: 6px;
          background: #087f5b;
          color: white;
          padding: 9px 14px;
          cursor: pointer;
        }

        .sheet {
          display: grid;
          grid-template-columns: repeat(3, 1fr);
          gap: 6mm 5mm;
          padding: 10mm 8mm;
        }

        .qr-card {
          height: 74mm;
          min-width: 0;
          display: flex;
          flex-direction: column;
          align-items: center;
          justify-content: center;
          gap: 3mm;
          border: 1px dashed #777;
          border-radius: 2mm;
          padding: 4mm 2mm;
          break-inside: avoid;
          page-break-inside: avoid;
          text-align: center;
        }

        .qr-card strong {
          max-width: 100%;
          overflow-wrap: anywhere;
          font-size: 12pt;
          line-height: 1.15;
        }

        .qr-card span {
          color: #555;
          font-size: 9pt;
        }

        .qr-placeholder {
          width: 112px;
          height: 112px;
        }

        @media print {
          .print-toolbar {
            display: none;
          }

          .sheet {
            padding: 0;
            gap: 5mm 4mm;
          }
        }
      `}</style>
    </>
  );
}
