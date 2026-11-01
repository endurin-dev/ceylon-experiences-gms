"use client";

import { useState } from "react";
import { Loader2 } from "lucide-react";

const SITE_URL = "https://www.ceyloncompasstravels.ru";

/* Full-bleed website view for the Транспорт tab:
   pinned to the top of the screen and sitting directly on the tab bar,
   with no header, margins or rounded corners. */
export default function GuestTransportPage() {
  const [loaded, setLoaded] = useState(false);

  return (
    <div
      className="fixed left-0 right-0 mx-auto max-w-md overflow-hidden bg-white"
      style={{
        top: "env(safe-area-inset-top)",
        bottom: "calc(env(safe-area-inset-bottom) + 50px)",
      }}
    >
      {!loaded && (
        <div className="absolute inset-0 flex items-center justify-center bg-[#0A1030]">
          <Loader2 size={24} className="animate-spin text-[#5AA6FF]" />
        </div>
      )}
      <iframe
        src={SITE_URL}
        title="Ceylon Compass Travels — Транспорт"
        onLoad={() => setLoaded(true)}
        allow="geolocation; payment"
        className="h-full w-full border-0"
      />
    </div>
  );
}