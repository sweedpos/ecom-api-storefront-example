import { Link } from "react-router";
import { useStore } from "@core/api/queries";

export function Footer() {
  const { data } = useStore();
  const store = data?.store;
  const year = new Date().getFullYear();

  return (
    <footer className="bg-ink-950 text-bone-50 border-t border-ink-700">
      <div className="container-max py-20 grid grid-cols-2 md:grid-cols-12 gap-y-10 gap-x-8">
        <div className="col-span-2 md:col-span-4">
          <p className="font-display font-black italic uppercase tracking-[-0.03em] text-5xl md:text-6xl lg:text-7xl leading-[0.9]">
            Sweed
            <span
              aria-hidden
              className="inline-block align-baseline bg-acid h-[0.32em] w-[0.32em] ml-[0.08em] translate-y-[0.04em]"
            />
            <span className="sr-only">.</span>
          </p>
          <p className="text-mono text-sm mt-5 text-acid">▶ END / TRANSMISSION</p>
        </div>

        <FooterCol title="SHOP" items={[
          ["All products", "/demo/bold/products"],
          ["Offers", "/demo/bold/promotions"],
          ["Cart", "/demo/bold/cart"],
        ]} />
        <FooterCol title="HOUSE" items={[
          ["Story", "/demo/bold/about"],
          ["Journal", "/demo/bold/blog"],
          ["Stores", "/demo/bold/stores"],
          ["Visit", "/demo/bold/contact"],
          ["FAQ", "/demo/bold/faq"],
        ]} />
        <FooterCol title="LEGAL" items={[
          ["Privacy", "/demo/bold/privacy"],
          ["Terms", "/demo/bold/terms"],
        ]} />
        <div className="col-span-2 md:col-span-3 text-mono text-[12px] text-stone-400 leading-relaxed">
          <p className="text-acid mb-3">▶ COORDINATES</p>
          {store?.contacts?.address && <p>{store.contacts.address}</p>}
          {store?.contacts?.phone && <p className="mt-2">{store.contacts.phone}</p>}
          {store?.contacts?.email && (
            <a className="mt-2 inline-block hover:text-acid" href={`mailto:${store.contacts.email}`}>
              {store.contacts.email}
            </a>
          )}
        </div>
      </div>

      <div className="container-max py-6 border-t border-ink-700 flex flex-col md:flex-row items-start md:items-center justify-between gap-4 text-mono text-[12px] text-stone-400">
        <span>© {year} SWEED — A DEMO STOREFRONT FOR SWEED ECOM-PUBLIC-API</span>
        <span className="flex items-center gap-3">
          <span className="text-scarlet">★</span>
          <span>21+ ONLY · CONSUME RESPONSIBLY</span>
        </span>
      </div>
    </footer>
  );
}

function FooterCol({
  title,
  items,
}: {
  title: string;
  items: [string, string][];
}) {
  return (
    <div className="md:col-span-1 lg:col-span-2">
      <p className="text-mono text-[12px] text-acid mb-4">{title}</p>
      {/* py-2 on each Link expands the hit area to ~32–36px without
          ballooning the visual density of the column. */}
      <ul className="text-mono text-sm text-bone-50/85">
        {items.map(([label, to]) => (
          <li key={to}>
            <Link
              to={to}
              data-cursor="hover"
              className="inline-block py-2 hover:text-acid transition-colors"
            >
              {label}
            </Link>
          </li>
        ))}
      </ul>
    </div>
  );
}
