import { useStore } from "@core/api/queries";

export default function ContactPage() {
  const { data } = useStore();
  const s = data?.store;

  return (
    <section className="container-max py-20 md:py-28 grid grid-cols-1 md:grid-cols-12 gap-12">
      <div className="md:col-span-5">
        <p className="text-sm uppercase tracking-[0.3em] text-stone-500">
          Visit · Call · Write
        </p>
        <h1 className="font-display text-5xl md:text-7xl mt-4 leading-[0.95]">
          Say hello.
        </h1>

        <dl className="mt-12 space-y-8">
          <div>
            <dt className="text-sm uppercase tracking-[0.3em] text-stone-500">
              Address
            </dt>
            <dd className="mt-2 text-lg">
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
              <dt className="text-sm uppercase tracking-[0.3em] text-stone-500">
                Phone
              </dt>
              <dd className="mt-2 text-lg">
                <a className="hover:text-emerald-deep" href={`tel:${s.contacts.phone}`}>
                  {s.contacts.phone}
                </a>
              </dd>
            </div>
          )}
          {s?.contacts?.email && (
            <div>
              <dt className="text-sm uppercase tracking-[0.3em] text-stone-500">
                Email
              </dt>
              <dd className="mt-2 text-lg">
                <a className="hover:text-emerald-deep" href={`mailto:${s.contacts.email}`}>
                  {s.contacts.email}
                </a>
              </dd>
            </div>
          )}
        </dl>
      </div>

      <form className="md:col-span-7 space-y-6 bg-bone-100 p-10">
        <p className="text-sm uppercase tracking-[0.3em] text-stone-500">
          Message us
        </p>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <input
            placeholder="Name"
            className="bg-transparent border-b border-ink-950/20 py-3 outline-none focus:border-ink-950"
          />
          <input
            placeholder="Email"
            type="email"
            className="bg-transparent border-b border-ink-950/20 py-3 outline-none focus:border-ink-950"
          />
        </div>
        <input
          placeholder="Subject"
          className="w-full bg-transparent border-b border-ink-950/20 py-3 outline-none focus:border-ink-950"
        />
        <textarea
          placeholder="Tell us a little"
          rows={5}
          className="w-full bg-transparent border-b border-ink-950/20 py-3 outline-none focus:border-ink-950 resize-none"
        />
        <button
          type="button"
          className="h-12 px-8 bg-ink-950 text-bone-50 text-base uppercase tracking-[0.25em] hover:bg-emerald-deep transition-colors"
          data-cursor="hover"
        >
          Send
        </button>
      </form>
    </section>
  );
}
