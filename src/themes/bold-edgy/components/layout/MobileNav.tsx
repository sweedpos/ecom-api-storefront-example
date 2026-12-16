import { Link } from "react-router";
import { X } from "lucide-react";
import { Drawer } from "@bold/components/ui/Drawer";
import { useScope } from "@core/store/scope";
import { useCategories } from "@core/api/queries";
import { Skeleton } from "@bold/components/ui/Skeleton";
import { cn } from "@core/lib/cn";

const primary = [
  { to: "/demo/bold/products", label: "Shop" },
  { to: "/demo/bold/promotions", label: "Offers" },
  { to: "/demo/bold/stores", label: "Stores" },
  { to: "/demo/bold/about", label: "Our story" },
  { to: "/demo/bold/blog", label: "Journal" },
  { to: "/demo/bold/contact", label: "Visit" },
];

export function MobileNav({
  open,
  onClose,
}: {
  open: boolean;
  onClose: () => void;
}) {
  const { saleType, setSaleType } = useScope();
  const { data, isPending } = useCategories(saleType);
  const categories = data?.items ?? [];

  return (
    <Drawer open={open} onClose={onClose} side="right" width="92vw" ariaLabel="Menu">
      <header className="flex items-center justify-between px-6 pt-6 pb-4 border-b border-ink-700">
        <span className="font-display italic text-2xl text-bone-50">Sweed</span>
        <button
          type="button"
          onClick={onClose}
          aria-label="Close menu"
          className="h-10 w-10 grid place-items-center border border-ink-700 hover:border-acid hover:text-acid text-bone-50 transition-colors"
          data-cursor="hover"
        >
          <X className="h-5 w-5" strokeWidth={1.4} />
        </button>
      </header>

      <div className="px-6 py-6 border-b border-ink-700">
        <p className="text-mono text-[12px] uppercase tracking-[0.3em] text-acid mb-3">
          ▶ Sale type
        </p>
        <div className="inline-flex items-center bg-ink-900 border border-ink-700 p-1 w-full">
          {(["Recreational", "Medical"] as const).map((opt) => (
            <button
              key={opt}
              type="button"
              onClick={() => setSaleType(opt)}
              className={cn(
                "flex-1 h-10 text-mono text-[12px] uppercase tracking-[0.2em] transition-colors duration-300",
                saleType === opt
                  ? "bg-acid text-ink-950 font-bold"
                  : "text-bone-50/70 hover:text-acid",
              )}
            >
              {opt === "Recreational" ? "Rec" : "Med"}
            </button>
          ))}
        </div>
      </div>

      <nav className="flex-1 overflow-y-auto">
        <ul className="px-6 py-6 space-y-1">
          {primary.map((p) => (
            <li key={p.to}>
              <Link
                to={p.to}
                onClick={onClose}
                className="block py-2 font-display font-black uppercase italic text-4xl text-bone-50 hover:text-acid transition-colors"
                data-cursor="hover"
              >
                {p.label}
              </Link>
            </li>
          ))}
        </ul>

        <div className="px-6 py-6 border-t border-ink-700">
          <p className="text-mono text-[12px] uppercase tracking-[0.3em] text-acid mb-4">
            ▼ Browse
          </p>
          {isPending ? (
            <div className="space-y-2">
              <Skeleton className="h-5 w-3/4" />
              <Skeleton className="h-5 w-2/3" />
              <Skeleton className="h-5 w-1/2" />
            </div>
          ) : (
            <ul className="space-y-2 columns-2">
              {categories.slice(0, 14).map((c) => (
                <li key={c.id} className="break-inside-avoid">
                  <Link
                    to={`/demo/bold/categories/${c.id}`}
                    onClick={onClose}
                    className="block py-1 text-bone-50/75 hover:text-acid transition-colors"
                    data-cursor="hover"
                  >
                    {c.name}
                  </Link>
                </li>
              ))}
            </ul>
          )}
        </div>

        <div className="px-6 py-6 border-t border-ink-700 space-y-3 text-stone-400 text-mono text-[12px]">
          <Link to="/demo/bold/cart" onClick={onClose} className="block hover:text-acid transition-colors">
            Your bag →
          </Link>
          <Link to="/demo/bold/faq" onClick={onClose} className="block hover:text-acid transition-colors">
            FAQ
          </Link>
          <Link to="/demo/bold/privacy" onClick={onClose} className="block hover:text-acid transition-colors">
            Privacy
          </Link>
          <Link to="/demo/bold/terms" onClick={onClose} className="block hover:text-acid transition-colors">
            Terms
          </Link>
          <p className="pt-4 text-mono text-[12px] uppercase tracking-[0.3em] text-stone-500">
            21+ only · Please consume responsibly
          </p>
        </div>
      </nav>
    </Drawer>
  );
}
