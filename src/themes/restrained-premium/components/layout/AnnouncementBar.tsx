const messages = [
  "Complimentary delivery on orders over $80",
  "Curated by hand · Sourced for craft",
  "21+ only · Please consume responsibly",
];

export function AnnouncementBar() {
  return (
    <div className="bg-ink-950 text-bone-50 text-base uppercase tracking-[0.3em]">
      <div className="container-max h-9 flex items-center justify-center overflow-hidden">
        <div className="flex animate-[slide_28s_linear_infinite] gap-16 whitespace-nowrap">
          {[...messages, ...messages, ...messages].map((m, i) => (
            <span key={i} className="opacity-80">
              {m}
            </span>
          ))}
        </div>
      </div>
      <style>{`@keyframes slide { from {transform: translateX(0)} to {transform: translateX(-33.33%)} }`}</style>
    </div>
  );
}
