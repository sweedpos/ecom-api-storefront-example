const messages = [
  "★ NEW DROP / VOL. 07 — BRIGHT HOUR",
  "▶ FREE SHIPPING ON ORDERS OVER $80",
  "◼ SLOW GROWN, LOUD AS HELL",
  "★ 21+ ONLY",
];

export function AnnouncementBar() {
  return (
    <div className="bg-acid text-ink-950 border-b border-ink-950">
      <div className="h-9 flex items-center overflow-hidden">
        <div className="flex animate-[announce_22s_linear_infinite] gap-12 whitespace-nowrap will-change-transform text-mono text-[12px] font-medium">
          {[...messages, ...messages, ...messages, ...messages].map((m, i) => (
            <span key={i} className="shrink-0">
              {m}
            </span>
          ))}
        </div>
      </div>
      <style>{`@keyframes announce { from {transform: translateX(0)} to {transform: translateX(-50%)} }`}</style>
    </div>
  );
}
