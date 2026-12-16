import { useMemo, useState } from "react";
import { Search, MapPin, Clock, Phone } from "lucide-react";
import { useStore } from "@core/api/queries";
import { useScope } from "@core/store/scope";
import { Tag } from "@restrained/components/ui/Tag";
import { Button } from "@restrained/components/ui/Button";
import type { StoreModel } from "@core/api/models";

const FALLBACK_FULFILLMENT = ["In-store", "Pickup", "Delivery"] as const;
const FALLBACK_HOURS: Array<[string, string]> = [
  ["Monday", "10:00 — 20:00"],
  ["Tuesday", "10:00 — 20:00"],
  ["Wednesday", "10:00 — 20:00"],
  ["Thursday", "10:00 — 20:00"],
  ["Friday", "10:00 — 21:00"],
  ["Saturday", "10:00 — 21:00"],
  ["Sunday", "11:00 — 18:00"],
];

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
      () => setSubmitted(true),
      () => setSubmitted(true),
      { timeout: 4000 },
    );
  }

  return (
    <section className="container-max py-20 md:py-28">
      <header className="mb-12 max-w-2xl">
        <p className="text-sm uppercase tracking-[0.3em] text-stone-500">
          Store locator
        </p>
        <h1 className="font-display text-5xl md:text-7xl mt-4 leading-[0.98]">
          Find a
          <span className="italic text-emerald-deep"> Sweed</span> shop
        </h1>
        <p className="mt-6 text-stone-600 leading-relaxed text-lg max-w-md">
          Drop a zip or share your location and we'll pull the closest
          brick-and-mortar — hours, fulfillment options, address.
        </p>
      </header>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
        <aside className="lg:col-span-4 space-y-6">
          <form
            onSubmit={(e) => {
              e.preventDefault();
              setSubmitted(true);
            }}
            className="bg-bone-100 p-6 rounded-2xl"
          >
            <p className="text-sm uppercase tracking-[0.3em] text-stone-500 mb-3">
              Search by zip
            </p>
            <label className="flex items-center gap-3 bg-bone-50 border border-ink-950/12 rounded-full px-4 h-12 focus-within:border-emerald-deep transition-colors">
              <Search className="h-4 w-4 text-stone-500" strokeWidth={1.4} />
              <input
                type="text"
                inputMode="numeric"
                pattern="\d{5}"
                maxLength={5}
                placeholder="ZIP code"
                value={zip}
                onChange={(e) => setZip(e.target.value.replace(/\D/g, ""))}
                className="flex-1 bg-transparent outline-none text-ink-950 text-base placeholder:text-stone-500"
              />
            </label>
            <Button
              type="submit"
              variant="primary"
              size="md"
              className="mt-3 w-full"
              disabled={!zipValid}
            >
              Find nearest →
            </Button>
            <button
              type="button"
              onClick={geolocate}
              data-cursor="hover"
              className="mt-2 w-full h-12 border border-ink-950/15 rounded-full hover:bg-ink-950 hover:text-bone-50 transition-colors text-sm uppercase tracking-[0.25em] inline-flex items-center justify-center gap-2"
            >
              <MapPin className="h-3.5 w-3.5" strokeWidth={1.4} />
              Use my location
            </button>
          </form>

          {submitted && (
            <p className="text-sm uppercase tracking-[0.25em] text-emerald-deep">
              One location found ·{" "}
              {saleType === "Medical" ? "Med" : "Rec"} inventory
            </p>
          )}
        </aside>

        <div className="lg:col-span-8 space-y-6">
          <div className="relative aspect-[16/9] rounded-2xl overflow-hidden border border-ink-950/12 bg-bone-100">
            <iframe
              title="Store map"
              src={mapSrc}
              loading="lazy"
              className="absolute inset-0 w-full h-full border-0"
            />
          </div>

          <StoreCard store={store} pending={isPending} />
        </div>
      </div>
    </section>
  );
}

function StoreCard({
  store,
  pending,
}: {
  store?: StoreModel;
  pending: boolean;
}) {
  if (pending) {
    return <div className="h-48 bg-bone-100 animate-pulse rounded-2xl" />;
  }
  if (!store) return null;

  return (
    <article className="rounded-2xl border border-ink-950/12 p-5 md:p-8 grid grid-cols-1 md:grid-cols-12 gap-6 bg-bone-50">
      <div className="md:col-span-7">
        <p className="text-sm uppercase tracking-[0.3em] text-stone-500">
          Nearest location
        </p>
        <p className="font-display text-3xl md:text-4xl mt-2 leading-[1.05]">
          {store.name}
        </p>
        {store.contacts?.address && (
          <p className="mt-3 text-stone-600 leading-relaxed">
            {store.contacts.address}
          </p>
        )}
        <div className="mt-4 flex flex-wrap gap-x-6 gap-y-2 text-sm text-stone-500">
          {store.contacts?.phone && (
            <span className="inline-flex items-center gap-2">
              <Phone className="h-3.5 w-3.5" strokeWidth={1.4} />
              {store.contacts.phone}
            </span>
          )}
          {store.contacts?.email && (
            <a
              href={`mailto:${store.contacts.email}`}
              className="hover:text-emerald-deep transition-colors"
              data-cursor="hover"
            >
              {store.contacts.email}
            </a>
          )}
        </div>

        <div className="mt-6 flex flex-wrap gap-2">
          {FALLBACK_FULFILLMENT.map((f) => (
            <Tag key={f} tone="emerald">{f}</Tag>
          ))}
        </div>
      </div>

      <div className="md:col-span-5 md:border-l md:border-ink-950/10 md:pl-6">
        <p className="text-sm uppercase tracking-[0.3em] text-stone-500 mb-3 inline-flex items-center gap-2">
          <Clock className="h-3.5 w-3.5" strokeWidth={1.4} />
          Hours
        </p>
        <ul className="space-y-1.5 text-base">
          {FALLBACK_HOURS.map(([day, range]) => (
            <li key={day} className="flex justify-between">
              <span className="text-ink-950">{day}</span>
              <span className="text-stone-500">{range}</span>
            </li>
          ))}
        </ul>
      </div>
    </article>
  );
}
