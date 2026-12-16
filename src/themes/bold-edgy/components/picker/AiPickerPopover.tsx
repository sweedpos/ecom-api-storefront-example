import { useEffect, useMemo, useState } from "react";
import { createPortal } from "react-dom";
import { AnimatePresence, motion } from "framer-motion";
import { ArrowLeft, RotateCcw, Sparkles, X } from "lucide-react";
import { useProducts } from "@core/api/queries";
import { useScope } from "@core/store/scope";
import { findRelation, prevalenceName } from "@core/api/models";
import { useAiPicker } from "@core/store/aiPicker";
import { useScrollLock } from "@core/lib/scrollLock";
import {
  STEPS,
  answersToQuery,
  answerToStrain,
  type PickerAnswers,
  type PickerStepId,
} from "@core/lib/aiPicker";
import { ProductCard } from "@bold/components/catalog/ProductCard";
import { cn } from "@core/lib/cn";

/**
 * Floating AI Picker popover for the bold theme. The launcher hugs the
 * bottom-left of the viewport on every page; tapping it slides a full-
 * height side-sheet in with the same step-by-step wizard as the
 * standalone page, returning real catalog matches at the end.
 */
export function AiPickerPopover() {
  const open = useAiPicker((s) => s.open);
  const openPicker = useAiPicker((s) => s.openPicker);
  const closePicker = useAiPicker((s) => s.closePicker);

  if (typeof document === "undefined") return null;

  return (
    <>
      <FloatingLauncher open={open} onClick={openPicker} />
      {createPortal(
        <AnimatePresence>
          {open && (
            <PickerSheet onClose={closePicker} />
          )}
        </AnimatePresence>,
        document.body,
      )}
    </>
  );
}

function FloatingLauncher({
  open,
  onClick,
}: {
  open: boolean;
  onClick: () => void;
}) {
  return (
    <button
      type="button"
      onClick={onClick}
      aria-label="Open AI Picker"
      data-cursor="hover"
      className={cn(
        // Aligns with every other bold primary CTA (Hero, AgeGate,
        // CartDrawer CHECK OUT, etc.): solid acid surface, no upward
        // jump on hover. The kinetic-spaced label below carries the
        // shared "expand on hover" gesture so the button reads as
        // part of the same family.
        "fixed bottom-6 left-6 z-40 group inline-flex items-center gap-2.5",
        "h-12 pl-4 pr-5 bg-acid text-ink-950 border border-ink-950",
        "shadow-[0_8px_24px_rgb(0_0_0/0.45)] hover:bg-bone-50 transition-colors",
        open && "pointer-events-none opacity-0",
      )}
    >
      <Sparkles className="h-4 w-4 shrink-0" strokeWidth={1.6} />
      <span className="kinetic-spaced text-mono text-[12px] font-bold">
        AI Picker
      </span>
    </button>
  );
}

function PickerSheet({ onClose }: { onClose: () => void }) {
  const saleType = useScope((s) => s.saleType);
  const [stepIndex, setStepIndex] = useState(0);
  const [answers, setAnswers] = useState<PickerAnswers>({});

  // Lock host scroll (including Lenis) while the sheet is mounted so
  // wheel events stay inside the picker.
  useScrollLock(true);
  useEffect(() => {
    function onKey(e: KeyboardEvent) {
      if (e.key === "Escape") onClose();
    }
    document.addEventListener("keydown", onKey);
    return () => document.removeEventListener("keydown", onKey);
  }, [onClose]);
  const finished = stepIndex >= STEPS.length;
  const currentStep = !finished ? STEPS[stepIndex] : STEPS[STEPS.length - 1];

  const productsQuery = useMemo(
    () => answersToQuery(answers, saleType),
    [answers, saleType],
  );
  const { data, isPending } = useProducts(productsQuery);
  const recommended = useMemo(() => {
    const list = data?.items ?? [];
    const strain = answerToStrain(answers);
    // Without strainId or relations.strains, a strict strain filter
    // would remove every recommendation.
    if (strain && (data?.relations?.strains?.length ?? 0) > 0) {
      const filtered = list.filter((p) => {
        const s = findRelation(
          data?.relations?.strains,
          p.attributeIds?.strainId,
        );
        return prevalenceName(s?.prevalence) === strain;
      });
      if (filtered.length > 0) return filtered.slice(0, 3);
    }
    return list.slice(0, 3);
  }, [data, answers]);

  function pick(stepId: PickerStepId, optionId: string) {
    setAnswers((a) => ({ ...a, [stepId]: optionId }));
    setTimeout(() => setStepIndex((i) => i + 1), 180);
  }
  function back() {
    setStepIndex((i) => Math.max(0, i - 1));
  }
  function reset() {
    setAnswers({});
    setStepIndex(0);
  }

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-label="AI Picker"
      className="fixed inset-0 z-50 flex"
    >
      <motion.div
        className="absolute inset-0 bg-ink-950/70 backdrop-blur-[3px]"
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        exit={{ opacity: 0 }}
        transition={{ duration: 0.3 }}
        onClick={onClose}
      />
      <motion.aside
        className="relative ml-auto h-full w-[calc(100%-16px)] md:w-full md:max-w-2xl bg-ink-950 text-bone-50 border-l border-acid shadow-[0_-16px_60px_rgb(0_0_0/0.7)] flex flex-col"
        initial={{ x: "100%" }}
        animate={{ x: 0 }}
        exit={{ x: "100%" }}
        transition={{ duration: 0.45, ease: [0.16, 1, 0.3, 1] }}
      >
        <header className="flex items-center justify-between px-6 py-5 border-b border-ink-700">
          <div>
            <p className="text-mono text-[12px] uppercase tracking-[0.3em] text-acid inline-flex items-center gap-2">
              <Sparkles className="h-3.5 w-3.5" strokeWidth={1.6} />
              AI PICKER
            </p>
            <p className="font-display font-black uppercase italic text-2xl mt-1 leading-none">
              Find your match
            </p>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close picker"
            data-cursor="hover"
            className="h-10 w-10 grid place-items-center border border-ink-700 hover:border-acid hover:text-acid transition-colors"
          >
            <X className="h-4 w-4" strokeWidth={1.6} />
          </button>
        </header>

        <div className="grid grid-cols-4 gap-2 px-6 py-4 border-b border-ink-700">
          {STEPS.map((s, i) => (
            <span
              key={s.id}
              className={cn(
                "h-1 transition-colors duration-300",
                i < stepIndex
                  ? "bg-acid"
                  : i === stepIndex && !finished
                    ? "bg-bone-50"
                    : "bg-ink-700",
              )}
            />
          ))}
        </div>

        <div className="flex-1 overflow-y-auto overscroll-contain px-6 py-6" data-lenis-prevent>
          {!finished ? (
            <>
              <p className="text-mono text-[12px] uppercase tracking-[0.3em] text-acid mb-3">
                STEP {String(stepIndex + 1).padStart(2, "0")} /{" "}
                {String(STEPS.length).padStart(2, "0")} ·{" "}
                {currentStep.id.toUpperCase()}
              </p>
              <h3 className="font-display font-black uppercase italic tracking-[-0.02em] text-3xl md:text-4xl leading-[0.95]">
                {currentStep.question}
              </h3>
              <p className="mt-4 text-bone-50/70 text-base max-w-md">
                {currentStep.helper}
              </p>
              <div className="mt-8 grid grid-cols-1 sm:grid-cols-2 gap-3">
                {currentStep.options.map((o) => {
                  const selected = answers[currentStep.id] === o.id;
                  return (
                    <button
                      key={o.id}
                      type="button"
                      onClick={() => pick(currentStep.id, o.id)}
                      data-cursor="hover"
                      className={cn(
                        "group relative text-left p-5 bg-ink-900 transition-colors duration-300 border",
                        selected
                          ? "border-acid bg-ink-800"
                          : "border-ink-700",
                      )}
                    >
                      {/*
                        Diagonal corner outline — same 4-segment sweep
                        as the catalog ProductCard. Replaces the single
                        left-bar accent so the hover language is one
                        thing across the bold theme.
                      */}
                      <span aria-hidden className="pointer-events-none absolute inset-0 z-10">
                        <span className={cn("absolute top-0 left-0 h-px w-full bg-acid origin-left transition-transform duration-150 ease-out", selected ? "scale-x-100" : "scale-x-0 group-hover:scale-x-100")} />
                        <span className={cn("absolute top-0 left-0 w-px h-full bg-acid origin-top transition-transform duration-150 ease-out", selected ? "scale-y-100" : "scale-y-0 group-hover:scale-y-100")} />
                        <span className={cn("absolute top-0 right-0 w-px h-full bg-acid origin-top transition-transform duration-150 ease-out delay-150", selected ? "scale-y-100" : "scale-y-0 group-hover:scale-y-100")} />
                        <span className={cn("absolute bottom-0 left-0 h-px w-full bg-acid origin-left transition-transform duration-150 ease-out delay-150", selected ? "scale-x-100" : "scale-x-0 group-hover:scale-x-100")} />
                      </span>
                      <p className="font-display font-black uppercase italic tracking-[-0.02em] text-xl md:text-2xl text-bone-50 group-hover:text-acid transition-colors">
                        {o.label}
                      </p>
                      {o.hint && (
                        <p className="mt-2 text-mono text-[12px] text-stone-400 uppercase tracking-[0.15em]">
                          {o.hint}
                        </p>
                      )}
                    </button>
                  );
                })}
              </div>
            </>
          ) : (
            <>
              <p className="text-mono text-[12px] uppercase tracking-[0.3em] text-acid mb-3">
                ▶ BEST MATCHES
              </p>
              <h3 className="font-display font-black uppercase italic tracking-[-0.02em] text-3xl md:text-4xl leading-[0.95] mb-8">
                Here's what we'd<br />
                <span className="text-acid">pour you</span>
              </h3>

              {isPending ? (
                <div className="space-y-4">
                  {Array.from({ length: 3 }).map((_, i) => (
                    <div key={i} className="skeleton-outline h-32 w-full" />
                  ))}
                </div>
              ) : recommended.length === 0 ? (
                <div className="border border-ink-700 p-6 text-bone-50/80">
                  <p className="text-mono text-[12px] uppercase tracking-[0.25em] text-scarlet mb-3">
                    ◼ NO MATCHES
                  </p>
                  <p>
                    Nothing on the current shelf matches all of those
                    choices. Loosen one filter and re-run.
                  </p>
                </div>
              ) : (
                <ul className="grid grid-cols-2 gap-3 sm:gap-4">
                  {recommended.map((p) => {
                    const brand = findRelation(
                      data?.relations?.brands,
                      p.attributeIds?.brandId,
                    );
                    const strain = findRelation(
                      data?.relations?.strains,
                      p.attributeIds?.strainId,
                    );
                    const category = findRelation(
                      data?.relations?.categories,
                      p.attributeIds?.categoryId,
                    );
                    return (
                      <li key={p.id} className="flex">
                        <ProductCard
                          product={p}
                          brandName={brand?.name}
                          categoryName={category?.name}
                          strainType={prevalenceName(strain?.prevalence)}
                          size="sm"
                        />
                      </li>
                    );
                  })}
                </ul>
              )}
            </>
          )}
        </div>

        <footer className="px-6 py-4 border-t border-ink-700 flex items-center gap-3">
          {!finished && stepIndex > 0 && (
            <button
              type="button"
              onClick={back}
              data-cursor="hover"
              className="group h-11 px-4 border border-ink-700 hover:border-acid hover:text-acid transition-colors text-mono text-[12px] uppercase tracking-[0.25em] inline-flex items-center gap-2"
            >
              <ArrowLeft
                className="h-3.5 w-3.5 transition-transform duration-300 group-hover:-translate-x-1"
                strokeWidth={1.6}
              />
              BACK
            </button>
          )}
          {finished && (
            <button
              type="button"
              onClick={reset}
              data-cursor="hover"
              className="group h-11 px-4 border border-ink-700 hover:border-acid hover:text-acid transition-colors text-mono text-[12px] uppercase tracking-[0.25em] inline-flex items-center gap-2"
            >
              <RotateCcw
                className="h-3.5 w-3.5 transition-transform duration-500 group-hover:-rotate-180"
                strokeWidth={1.6}
              />
              START OVER
            </button>
          )}
          <button
            type="button"
            onClick={onClose}
            data-cursor="hover"
            className="ml-auto h-11 px-5 bg-acid text-ink-950 hover:bg-bone-50 transition-colors text-mono text-[12px] uppercase tracking-[0.25em] font-bold inline-flex items-center gap-2"
          >
            <X className="h-3.5 w-3.5" strokeWidth={2} />
            {finished ? "DONE" : "CLOSE"}
          </button>
        </footer>
      </motion.aside>
    </div>
  );
}

