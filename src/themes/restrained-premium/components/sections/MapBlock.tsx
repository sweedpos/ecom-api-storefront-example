import { useStore } from "@core/api/queries";
import { RevealOnScroll } from "@core/motion/RevealOnScroll";

export function MapBlock() {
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
  const directionsHref = `https://www.openstreetmap.org/?mlat=${lat}&mlon=${lon}#map=16/${lat}/${lon}`;

  return (
    <section className="container-max py-24 border-t border-ink-950/10">
      <div className="grid grid-cols-1 md:grid-cols-12 gap-12">
        <RevealOnScroll className="md:col-span-5" delay={0.05}>
          <h2 className="font-display text-4xl md:text-5xl">
            By appointment, or walk in
          </h2>
          <dl className="mt-10 space-y-6 text-stone-700">
            <div>
              <dt className="text-base text-stone-500">Studio</dt>
              <dd className="mt-1">
                {s?.contacts?.address ?? "—"}
                {(s?.location?.city || s?.location?.region) && (
                  <>
                    <br />
                    {s.location?.city?.name}
                    {s.location?.region ? `, ${s.location.region.name}` : ""}
                  </>
                )}
              </dd>
            </div>
            {s?.contacts?.phone && (
              <div>
                <dt className="text-base text-stone-500">
                  Phone
                </dt>
                <dd className="mt-1">{s.contacts.phone}</dd>
              </div>
            )}
            <div>
              <dt className="text-sm uppercase tracking-[0.3em] text-stone-500">
                Hours
              </dt>
              <dd className="mt-1">
                Mon — Sat · 10:00 — 20:00
                <br />
                Sun · 11:00 — 18:00
              </dd>
            </div>
            <div>
              <a
                href={directionsHref}
                target="_blank"
                rel="noreferrer"
                className="inline-block underline underline-offset-[6px] decoration-stone-400 hover:decoration-emerald-deep text-sm"
                data-cursor="hover"
              >
                Get directions →
              </a>
            </div>
          </dl>
        </RevealOnScroll>

        <RevealOnScroll
          className="md:col-span-7 relative aspect-[4/3] overflow-hidden bg-bone-100"
          variant="fade-up"
        >
          <iframe
            title="Sweed studio location"
            src={src}
            loading="lazy"
            className="absolute inset-0 w-full h-full border-0 [filter:grayscale(0.7)_contrast(1.05)_saturate(0.85)]"
          />
          <div className="pointer-events-none absolute inset-0 bg-bone-50/10 mix-blend-multiply" />
          <div className="absolute left-0 right-0 bottom-0 px-6 py-3 flex items-end justify-between text-sm uppercase tracking-[0.3em] text-stone-500 bg-gradient-to-t from-bone-50/90 to-transparent">
            <span>{s?.name ?? "Sweed"}</span>
            <span>
              {lat.toFixed(4)}° N · {Math.abs(lon).toFixed(4)}° W
            </span>
          </div>
        </RevealOnScroll>
      </div>
    </section>
  );
}
