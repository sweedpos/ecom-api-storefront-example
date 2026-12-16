import { Link } from "react-router";
import { X } from "lucide-react";
import { Drawer } from "@restrained/components/ui/Drawer";
import { useScope } from "@core/store/scope";
import { useCategories } from "@core/api/queries";
import { Skeleton } from "@restrained/components/ui/Skeleton";
import { cn } from "@core/lib/cn";

const primary = [
  { to: "/demo/light/products", label: "Shop" },
  { to: "/demo/light/promotions", label: "Offers" },
  { to: "/demo/light/stores", label: "Stores" },
  { to: "/demo/light/about", label: "Our story" },
  { to: "/demo/light/blog", label: "Journal" },
  { to: "/demo/light/contact", label: "Visit" },
] as const;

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
      <header className="flex items-center justify-between px-6 pt-6 pb-4 border-b border-ink-950/10">
        <span className="font-display italic text-2xl">Sweed</span>
        <button
          type="button"
          onClick={onClose}
          aria-label="Close menu"
          className="h-10 w-10 grid place-items-center rounded-full hover:bg-ink-950/5"
        >
          <X className="h-5 w-5" strokeWidth={1.4} />
        </button>
      </header>

      <div className="px-6 py-6 border-b border-ink-950/10">
        <p className="text-sm uppercase tracking-[0.3em] text-stone-500 mb-3">
          Sale type
        </p>
        <div className="inline-flex items-center bg-ink-950/5 rounded-full p-1 w-full">
          {(["Recreational", "Medical"] as const).map((opt) => (
            <button
              key={opt}
              type="button"
              onClick={() => setSaleType(opt)}
              className={cn(
                "flex-1 h-9 rounded-full text-base uppercase tracking-[0.2em] transition-colors duration-300",
                saleType === opt
                  ? "bg-ink-950 text-bone-50"
                  : "text-ink-950/70 hover:text-ink-950",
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
                data-cursor="hover"
                className="group flex items-baseline justify-between py-2 font-display text-4xl text-ink-950 hover:text-emerald-deep transition-colors"
              >
                <span className="relative inline-block">
                  {p.label}
                  <span
                    aria-hidden
                    className="absolute -bottom-1 left-0 h-[2px] w-0 bg-emerald-deep transition-[width] duration-300 ease-[cubic-bezier(0.16,1,0.3,1)] group-hover:w-full"
                  />
                </span>
                <span aria-hidden className="opacity-0 -translate-x-3 group-hover:opacity-100 group-hover:translate-x-0 transition-[opacity,transform] duration-300 text-emerald-deep text-2xl">
                  →
                </span>
              </Link>
            </li>
          ))}
        </ul>

        <div className="px-6 py-6 border-t border-ink-950/10">
          <p className="text-sm uppercase tracking-[0.3em] text-stone-500 mb-4">
            Browse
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
                    to={`/demo/light/categories/${c.id}`}
                    onClick={onClose}
                    data-cursor="hover"
                    className="inline-block py-1 text-stone-700 hover:text-emerald-deep border-b border-transparent hover:border-emerald-deep transition-colors"
                  >
                    {c.name}
                  </Link>
                </li>
              ))}
            </ul>
          )}
        </div>

        <div className="px-6 py-6 border-t border-ink-950/10 space-y-3 text-stone-500 text-sm">
          <Link to="/demo/light/cart" onClick={onClose} data-cursor="hover" className="block hover:text-emerald-deep transition-colors">
            Your bag →
          </Link>
          <Link to="/demo/light/faq" onClick={onClose} data-cursor="hover" className="block hover:text-emerald-deep transition-colors">
            FAQ
          </Link>
          <Link to="/demo/light/privacy" onClick={onClose} data-cursor="hover" className="block hover:text-emerald-deep transition-colors">
            Privacy
          </Link>
          <Link to="/demo/light/terms" onClick={onClose} data-cursor="hover" className="block hover:text-emerald-deep transition-colors">
            Terms
          </Link>
          <p className="pt-4 text-sm uppercase tracking-[0.3em]">
            21+ only · Please consume responsibly
          </p>
        </div>
      </nav>
    </Drawer>
  );
}
