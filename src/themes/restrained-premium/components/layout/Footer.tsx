import { Link } from "react-router";
import { useStore } from "@core/api/queries";

export function Footer() {
  const { data } = useStore();
  const store = data?.store;
  const year = new Date().getFullYear();

  return (
    <footer className="bg-ink-950 text-bone-100 mt-32">
      <div className="container-max py-24 grid grid-cols-1 md:grid-cols-12 gap-12">
        <div className="md:col-span-5">
          <p className="font-display italic text-5xl">Sweed</p>
          <p className="mt-6 max-w-md text-bone-100/70 leading-relaxed">
            Cannabis, considered. A small-batch, slow-grown house from the
            Pacific Northwest. Curated for clarity. Sourced for craft.
          </p>
          <form className="mt-10 flex items-center border-b border-bone-100/40 max-w-sm">
            <input
              type="email"
              placeholder="Email for our journal"
              className="flex-1 bg-transparent py-3 outline-none placeholder:text-bone-100/50 text-bone-50"
            />
            <button
              type="button"
              className="text-sm uppercase tracking-[0.3em] hover:text-emerald-soft"
              data-cursor="hover"
            >
              Subscribe
            </button>
          </form>
        </div>

        {/* Each footer link is wrapped in a 44px tap-target via inline-block
            + py-2 / leading-relaxed — comfortable on touch without bloating
            the desktop visual rhythm. All link labels are uppercase to
            match the unified CTA voice. */}
        <div className="md:col-span-2">
          <p className="text-sm uppercase tracking-[0.3em] text-bone-100/50 mb-5">
            Shop
          </p>
          <ul className="text-sm uppercase tracking-[0.18em]">
            <li><Link to="/demo/light/products" className="inline-block py-2 hover:text-bone-50 transition-colors" data-cursor="hover">All products</Link></li>
            <li><Link to="/demo/light/promotions" className="inline-block py-2 hover:text-bone-50 transition-colors" data-cursor="hover">Offers</Link></li>
            <li><Link to="/demo/light/blog" className="inline-block py-2 hover:text-bone-50 transition-colors" data-cursor="hover">Journal</Link></li>
          </ul>
        </div>

        <div className="md:col-span-2">
          <p className="text-sm uppercase tracking-[0.3em] text-bone-100/50 mb-5">
            Studio
          </p>
          <ul className="text-sm uppercase tracking-[0.18em]">
            <li><Link to="/demo/light/about" className="inline-block py-2 hover:text-bone-50 transition-colors" data-cursor="hover">Our story</Link></li>
            <li><Link to="/demo/light/stores" className="inline-block py-2 hover:text-bone-50 transition-colors" data-cursor="hover">Stores</Link></li>
            <li><Link to="/demo/light/contact" className="inline-block py-2 hover:text-bone-50 transition-colors" data-cursor="hover">Contact</Link></li>
            <li><Link to="/demo/light/faq" className="inline-block py-2 hover:text-bone-50 transition-colors" data-cursor="hover">FAQ</Link></li>
          </ul>
        </div>

        <div className="md:col-span-3">
          <p className="text-sm uppercase tracking-[0.3em] text-bone-100/50 mb-5">
            Visit
          </p>
          <address className="not-italic text-bone-100/80 leading-relaxed">
            {store?.contacts?.address ?? "—"}
            {store?.contacts?.phone && (
              <>
                <br />
                {store.contacts.phone}
              </>
            )}
            {store?.contacts?.email && (
              <>
                <br />
                <a className="hover:text-bone-50" href={`mailto:${store.contacts.email}`}>
                  {store.contacts.email}
                </a>
              </>
            )}
          </address>
        </div>
      </div>

      <div className="container-max py-8 border-t border-bone-100/15 flex flex-col md:flex-row items-start md:items-center justify-between gap-4 text-sm uppercase tracking-[0.3em] text-bone-100/55">
        <span>© {year} Sweed · A demo storefront for Sweed ecom-public-api</span>
        <span className="flex gap-6">
          <Link to="/demo/light/privacy" className="hover:text-bone-50">Privacy</Link>
          <Link to="/demo/light/terms" className="hover:text-bone-50">Terms</Link>
          <span>21+ only</span>
        </span>
      </div>
    </footer>
  );
}
