/**
 * Full-bleed marquee strip between the category drum and the product
 * rail. Pure presentation — copy lives inline; tweak here when the
 * editorial line changes.
 */
export function Ticker() {
  return (
    <div className="bg-acid text-ink-950 overflow-hidden border-y border-ink-950">
      <div className="flex animate-[ticker_18s_linear_infinite] gap-12 whitespace-nowrap text-mono text-sm md:text-base font-medium py-3 will-change-transform">
        {Array.from({ length: 6 }).map((_, i) => (
          <span key={i} className="flex gap-12 shrink-0">
            <span>NEW DROP / VOL. 07</span>
            <span aria-hidden>★</span>
            <span>SLOW GROWN, LOUD AS HELL</span>
            <span aria-hidden>★</span>
            <span>SHIPPING TO 14 STATES</span>
            <span aria-hidden>★</span>
            <span>21+ ONLY</span>
            <span aria-hidden>★</span>
          </span>
        ))}
      </div>
      <style>{`@keyframes ticker { from { transform: translateX(0); } to { transform: translateX(-50%); } }`}</style>
    </div>
  );
}
