import { Modal } from "@bold/components/ui/Modal";
import { useScope, MIN_AGE } from "@core/store/scope";

/**
 * Compliance gate — binary confirm. The user attests they meet the
 * legal age in their jurisdiction or they're routed off-site.
 */
export function AgeGate() {
  const ageVerified = useScope((s) => s.ageVerified);
  const acceptAge = useScope((s) => s.acceptAge);

  return (
    <Modal
      open={!ageVerified}
      onClose={() => {}}
      closeOnBackdrop={false}
      ariaLabel="Age verification"
      className="max-w-xl bg-ink-950 text-bone-50 border border-acid"
    >
      <div className="relative p-10 md:p-12">
        {(["tl", "tr", "bl", "br"] as const).map((pos) => (
          <span
            key={pos}
            aria-hidden
            className={
              "absolute h-3 w-3 border-acid pointer-events-none " +
              {
                tl: "top-3 left-3 border-t border-l",
                tr: "top-3 right-3 border-t border-r",
                bl: "bottom-3 left-3 border-b border-l",
                br: "bottom-3 right-3 border-b border-r",
              }[pos]
            }
          />
        ))}

        <p className="text-mono text-[12px] uppercase tracking-[0.3em] text-acid">
          ▶ ENTRY GATE / {MIN_AGE}+
        </p>
        <h2 className="font-display font-black uppercase italic tracking-[-0.025em] text-4xl md:text-6xl mt-4 leading-[0.92]">
          Are you of <span className="text-acid">legal age</span>
        </h2>
        <p className="mt-5 text-bone-50/75 leading-relaxed text-base max-w-md">
          You must&nbsp;be at&nbsp;least {MIN_AGE} years old to&nbsp;enter Sweed.
          By&nbsp;continuing you confirm you meet the&nbsp;requirement in&nbsp;your
          jurisdiction.
        </p>

        <div className="mt-10 flex flex-col sm:flex-row gap-3">
          <button
            type="button"
            onClick={() => acceptAge()}
            data-cursor="hover"
            className="group h-14 px-7 bg-acid text-ink-950 hover:bg-bone-50 transition-colors text-mono text-sm font-bold inline-flex items-center justify-between gap-4 flex-1"
          >
            <span className="kinetic-spaced">YES, I'M {MIN_AGE}+</span>
            <span aria-hidden className="text-lg">→</span>
          </button>
          <a
            href="https://www.google.com"
            className="h-14 px-7 border border-ink-700 hover:border-scarlet hover:text-scarlet transition-colors text-mono text-sm inline-flex items-center justify-center"
            data-cursor="hover"
          >
            I'M NOT
          </a>
        </div>

        <p className="mt-8 text-mono text-[12px] uppercase tracking-[0.2em] text-stone-500 leading-relaxed">
          Cannabis is for adult use only. Consume responsibly.
        </p>
      </div>
    </Modal>
  );
}
