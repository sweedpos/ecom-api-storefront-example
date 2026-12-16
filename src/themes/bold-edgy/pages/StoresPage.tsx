import { useMemo, useState } from "react";
import { Search, MapPin, Clock, Truck } from "lucide-react";
import { useStore } from "@core/api/queries";
import { useScope } from "@core/store/scope";
import type { StoreModel } from "@core/api/models";

/**
 * This demo shows the configured store on an OpenStreetMap embed. ZIP code
 * and location searches show the same store rather than ranking stores by distance.
 */
export default function StoresPage() {
  const saleType = useScope((s) => s.saleType);
  const { data, isPending } = useStore();
  const store = data?.store;
  const [zip, setZip] = useState("");
  const [submitted, setSubmitted] = useState(false);
  const zipValid = /^\d{5}$/.test(zip.trim());

  const lat = store?.location?.coordinates?.latitude ?? 41.7626;
  const lon = store?.location?.coordinates?.longitude ?? -72.668;
  const delta = 0.012;
  const bbox = useMemo(
    () =>
      [
        (lon - delta).toFixed(4),
        (lat - delta).toFixed(4),
        (lon + delta).toFixed(4),
        (lat + delta).toFixed(4),
      ].join(","),
    [lat, lon],
  );
  const mapSrc = `https://www.openstreetmap.org/export/embed.html?bbox=${bbox}&layer=mapnik&marker=${lat.toFixed(4)},${lon.toFixed(4)}`;

  function geolocate() {
    if (!navigator.geolocation) return;
    navigator.geolocation.getCurrentPosition(
      () => {
        setSubmitted(true);
      },
      () => setSubmitted(true),
      { timeout: 4000 },
    );
  }

  return (
    <section className="bg-ink-950 text-bone-50 min-h-screen">
      <div className="container-max py-16 md:py-24">
        <header className="mb-12">
          <p className="text-mono text-[12px] uppercase tracking-[0.3em] text-acid mb-3">
            ▶ STORE LOCATOR / FIND SWEED
          </p>
          <h1 className="font-display font-black uppercase italic tracking-[-0.025em] text-5xl md:text-8xl leading-[0.92]">
            Find a<br />
            <span className="text-acid">shop</span>
          </h1>
          <p className="mt-6 text-bone-50/80 text-base max-w-md">
            Drop a zip or share your location and we'll surface the
            closest brick-and-mortar — hours, fulfillment options,
            address.
          </p>
        </header>

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
          {/* Search column */}
          <aside className="lg:col-span-4 space-y-6">
            <form
              onSubmit={(e) => {
                e.preventDefault();
                setSubmitted(true);
              }}
              className="bg-ink-900 border border-ink-700 p-5"
            >
              <p className="text-mono text-[12px] uppercase tracking-[0.3em] text-acid mb-3">
                ▼ Search by zip
              </p>
              <label className="flex items-center gap-3 border border-ink-700 focus-within:border-acid px-3 h-12 transition-colors">
                <Search className="h-4 w-4 text-stone-400" strokeWidth={1.6} />
                <input
                  type="text"
                  inputMode="numeric"
                  pattern="\d{5}"
                  maxLength={5}
                  placeholder="ZIP CODE"
                  value={zip}
                  onChange={(e) => setZip(e.target.value.replace(/\D/g, ""))}
                  className="flex-1 bg-transparent outline-none text-bone-50 text-mono text-base tracking-[0.15em] placeholder:text-stone-500"
                />
              </label>
              <button
                type="submit"
                disabled={!zipValid}
                data-cursor="hover"
                className="mt-3 w-full h-12 bg-acid text-ink-950 hover:bg-bone-50 disabled:opacity-30 disabled:hover:bg-acid transition-colors text-mono text-sm font-bold"
              >
                FIND NEAREST →
              </button>
              <button
                type="button"
                onClick={geolocate}
                data-cursor="hover"
                className="mt-2 w-full h-12 border border-ink-700 hover:border-acid hover:text-acid transition-colors text-mono text-sm inline-flex items-center justify-center gap-2"
              >
                <MapPin className="h-3.5 w-3.5" strokeWidth={1.6} />
                USE MY LOCATION
              </button>
            </form>

            {submitted && (
              <p className="text-mono text-[12px] uppercase tracking-[0.25em] text-acid">
                ◼ ONE LOCATION FOUND ·{" "}
                {saleType === "Medical" ? "MED" : "REC"} INVENTORY
              </p>
            )}
          </aside>

          {/* Map + result column */}
          <div className="lg:col-span-8 space-y-6">
            <div className="relative aspect-[16/9] bg-ink-900 border border-ink-700 overflow-hidden">
              <iframe
                title="Store map"
                src={mapSrc}
                loading="lazy"
                className="absolute inset-0 w-full h-full border-0 [filter:invert(0.92)_grayscale(0.6)_contrast(0.95)_hue-rotate(180deg)]"
              />
              <span className="pointer-events-none absolute inset-0 mix-blend-multiply bg-acid/10" />
              {(["tl", "tr", "bl", "br"] as const).map((p) => (
                <span
                  key={p}
                  aria-hidden
                  className={
                    "absolute h-3 w-3 border-acid pointer-events-none " +
                    {
                      tl: "top-2 left-2 border-t border-l",
                      tr: "top-2 right-2 border-t border-r",
                      bl: "bottom-2 left-2 border-b border-l",
                      br: "bottom-2 right-2 border-b border-r",
                    }[p]
                  }
                />
              ))}
            </div>

            <StoreCard store={store} pending={isPending} />
          </div>
        </div>
      </div>
    </section>
  );
}

// Hours and fulfillment options are sample content, not live store data.
const FALLBACK_FULFILLMENT = ["IN-STORE", "PICKUP", "DELIVERY"] as const;
const FALLBACK_HOURS: Array<[string, string]> = [
  ["MON", "10:00 — 20:00"],
  ["TUE", "10:00 — 20:00"],
  ["WED", "10:00 — 20:00"],
  ["THU", "10:00 — 20:00"],
  ["FRI", "10:00 — 21:00"],
  ["SAT", "10:00 — 21:00"],
  ["SUN", "11:00 — 18:00"],
];

function StoreCard({
  store,
  pending,
}: {
  store?: StoreModel;
  pending: boolean;
}) {
  if (pending) {
    return (
      <div className="skeleton-outline h-48 w-full" />
    );
  }
  if (!store) return null;

  return (
    <article className="bg-ink-900 border border-ink-700 p-5 md:p-8 grid grid-cols-1 md:grid-cols-12 gap-6">
      <div className="md:col-span-7">
        <p className="text-mono text-[12px] uppercase tracking-[0.3em] text-acid">
          ▶ NEAREST / {store.name?.toUpperCase()}
        </p>
        <p className="font-display font-black uppercase italic tracking-[-0.02em] text-3xl md:text-4xl mt-3 leading-[0.95]">
          {store.name}
        </p>
        {store.contacts?.address && (
          <p className="mt-3 text-bone-50/80 leading-relaxed">
            {store.contacts.address}
          </p>
        )}
        <div className="mt-4 flex flex-wrap gap-x-5 gap-y-2 text-mono text-[12px] text-stone-400">
          {store.contacts?.phone && (
            <span>TEL · {store.contacts.phone}</span>
          )}
          {store.contacts?.email && (
            <a
              href={`mailto:${store.contacts.email}`}
              className="hover:text-acid"
              data-cursor="hover"
            >
              {store.contacts.email}
            </a>
          )}
        </div>

        <div className="mt-6 flex flex-wrap gap-2">
          {FALLBACK_FULFILLMENT.map((f) => (
            <span
              key={f}
              className="inline-flex items-center gap-2 h-8 px-3 border border-acid text-acid text-mono text-[12px] uppercase tracking-[0.15em]"
            >
              <Truck className="h-3.5 w-3.5" strokeWidth={1.6} />
              {f}
            </span>
          ))}
        </div>
      </div>

      <div className="md:col-span-5 md:border-l md:border-ink-700 md:pl-6">
        <p className="text-mono text-[12px] uppercase tracking-[0.3em] text-acid mb-3 inline-flex items-center gap-2">
          <Clock className="h-3.5 w-3.5" strokeWidth={1.6} />
          HOURS
        </p>
        <ul className="space-y-1.5 text-mono text-[12px]">
          {FALLBACK_HOURS.map(([day, range]) => (
            <Row key={day} k={day} v={range} />
          ))}
        </ul>
      </div>
    </article>
  );
}

function Row({ k, v }: { k: string; v: string }) {
  return (
    <li className="flex justify-between">
      <span className="text-bone-50/85">{k}</span>
      <span className="text-stone-400">{v}</span>
    </li>
  );
}
