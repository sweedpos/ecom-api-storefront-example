import { useStore } from "@core/api/queries";
import { CropmarkFrame } from "@bold/components/ui/Cropmark";

/**
 * Map + contact info block. Pulls store coords/contacts from the live
 * `/v2/stores/{id}` payload with a Hartford fallback so the demo never
 * shows an empty frame. Map is an OpenStreetMap iframe (no API key)
 * tinted via CSS filter to fit the bold canvas.
 */
export function Coordinates() {
  const { data } = useStore();
  const s = data?.store;
  const lat = s?.location?.coordinates?.latitude ?? 41.7626;
  const lon = s?.location?.coordinates?.longitude ?? -72.668;
  const delta = 0.012;
  const bbox = [
    (lon - delta).toFixed(4),
    (lat - delta).toFixed(4),
    (lon + delta).toFixed(4),
    (lat + delta).toFixed(4),
  ].join(",");
  const src = `https://www.openstreetmap.org/export/embed.html?bbox=${bbox}&layer=mapnik&marker=${lat.toFixed(4)},${lon.toFixed(4)}`;

  return (
    <section className="bg-ink-950 text-bone-50 py-24 md:py-32 border-b border-ink-700">
      <div className="container-max grid grid-cols-1 md:grid-cols-12 gap-12">
        <div className="md:col-span-5 flex flex-col justify-between">
          <div>
            <p className="text-mono text-sm text-acid mb-3">▶ LOCATION</p>
            <h2 className="font-display font-black uppercase italic tracking-[-0.02em] text-5xl md:text-7xl leading-[0.9]">
              Walk in.<br />
              <span className="text-scarlet">No hours</span>
            </h2>
          </div>
          <dl className="mt-12 space-y-4 text-mono text-sm">
            <Row k="ADDR" v={s?.contacts?.address ?? "—"} />
            <Row k="LAT" v={`${lat.toFixed(4)}° N`} />
            <Row k="LON" v={`${Math.abs(lon).toFixed(4)}° W`} />
            {s?.contacts?.phone && <Row k="TEL" v={s.contacts.phone} />}
            <Row k="HOURS" v="MON-SAT 10:00-20:00" />
            <Row k="" v="SUN 11:00-18:00" />
          </dl>
        </div>
        <div className="md:col-span-7 relative aspect-[4/3] bg-ink-900 border border-ink-700 overflow-hidden">
          <iframe
            title="Studio"
            src={src}
            loading="lazy"
            className="absolute inset-0 w-full h-full border-0 [filter:invert(0.92)_grayscale(0.6)_contrast(0.95)_hue-rotate(180deg)]"
          />
          <span className="pointer-events-none absolute inset-0 mix-blend-multiply bg-acid/10" />
          <CropmarkFrame />
        </div>
      </div>
    </section>
  );
}

function Row({ k, v }: { k: string; v: string }) {
  return (
    <div className="flex gap-6 border-b border-ink-700 pb-2">
      <span className="w-16 text-acid">{k}</span>
      <span className="flex-1 text-bone-50/85">{v}</span>
    </div>
  );
}
