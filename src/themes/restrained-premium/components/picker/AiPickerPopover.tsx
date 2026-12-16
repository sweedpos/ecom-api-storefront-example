import { useEffect, useMemo, useState } from "react";
import { createPortal } from "react-dom";
import { AnimatePresence, motion } from "framer-motion";
import { ArrowLeft, ArrowRight, RotateCcw, Sparkles, X } from "lucide-react";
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
import { ProductCard } from "@restrained/components/catalog/ProductCard";
import { Button } from "@restrained/components/ui/Button";
import { Skeleton } from "@restrained/components/ui/Skeleton";
import { cn } from "@core/lib/cn";

/**
 * Floating AI Picker popover for the restrained theme — bone surface,
 * emerald accent, rounded edges. Same launcher pattern as the bold
 * variant: bottom-left FAB that opens a right-aligned sheet with the
 * step-by-step wizard inside.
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
          {open && <PickerSheet onClose={closePicker} />}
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
        // Background + shadow swap, no upward translate — matches the
        // restrained theme's primary Button hover language so the
        // floating CTA doesn't read as a different family of control.
        "fixed bottom-6 left-6 z-40 group inline-flex items-center gap-2.5",
        "h-12 pl-4 pr-5 rounded-full bg-emerald-deep text-bone-50",
        "shadow-[0_8px_24px_rgb(15_59_46/0.18)] hover:shadow-[0_12px_32px_rgb(10_10_10/0.22)]",
        "hover:bg-ink-950 transition-[background-color,box-shadow,letter-spacing] duration-300",
        open && "pointer-events-none opacity-0",
      )}
    >
      <Sparkles className="h-4 w-4 shrink-0" strokeWidth={1.4} />
      <span className="text-sm uppercase tracking-[0.2em] group-hover:tracking-[0.32em] transition-[letter-spacing] duration-500">
        AI Picker
      </span>
    </button>
  );
}

function PickerSheet({ onClose }: { onClose: () => void }) {
  const saleType = useScope((s) => s.saleType);
  const [stepIndex, setStepIndex] = useState(0);
  const [answers, setAnswers] = useState<PickerAnswers>({});
  const finished = stepIndex >= STEPS.length;
  const currentStep = !finished ? STEPS[stepIndex] : STEPS[STEPS.length - 1];

  useScrollLock(true);
  useEffect(() => {
    function onKey(e: KeyboardEvent) {
      if (e.key === "Escape") onClose();
    }
    document.addEventListener("keydown", onKey);
    return () => document.removeEventListener("keydown", onKey);
  }, [onClose]);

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
        className="absolute inset-0 bg-ink-950/40 backdrop-blur-[2px]"
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        exit={{ opacity: 0 }}
        transition={{ duration: 0.3 }}
        onClick={onClose}
      />
      <motion.aside
        className="relative ml-auto h-full w-[calc(100%-16px)] md:w-full md:max-w-2xl bg-bone-50 text-ink-950 rounded-l-3xl shadow-elevated flex flex-col"
        initial={{ x: "100%" }}
        animate={{ x: 0 }}
        exit={{ x: "100%" }}
        transition={{ duration: 0.45, ease: [0.16, 1, 0.3, 1] }}
      >
        <header className="flex items-center justify-between px-6 py-5 border-b border-ink-950/10">
          <div>
            <p className="text-sm uppercase tracking-[0.3em] text-stone-500 inline-flex items-center gap-2">
              <Sparkles className="h-3.5 w-3.5" strokeWidth={1.4} />
              AI Picker
            </p>
            <p className="font-display text-2xl mt-1 leading-none">
              Find your <span className="italic text-emerald-deep">match</span>
            </p>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close picker"
            data-cursor="hover"
            className="h-10 w-10 grid place-items-center rounded-full hover:bg-ink-950 hover:text-bone-50 transition-colors"
          >
            <X className="h-4 w-4" strokeWidth={1.4} />
          </button>
        </header>

        <div className="grid grid-cols-4 gap-2 px-6 py-4 border-b border-ink-950/10">
          {STEPS.map((s, i) => (
            <span
              key={s.id}
              className={cn(
                "h-1 rounded-full transition-colors duration-300",
                i < stepIndex
                  ? "bg-emerald-deep"
                  : i === stepIndex && !finished
                    ? "bg-ink-950"
                    : "bg-stone-300/60",
              )}
            />
          ))}
        </div>

        <div className="flex-1 overflow-y-auto overscroll-contain px-6 py-6" data-lenis-prevent>
          {!finished ? (
            <>
              <p className="text-sm uppercase tracking-[0.3em] text-stone-500 mb-3">
                Step {String(stepIndex + 1).padStart(2, "0")} /{" "}
                {String(STEPS.length).padStart(2, "0")} · {currentStep.id}
              </p>
              <h3 className="font-display text-3xl md:text-4xl leading-[1.05]">
                {currentStep.question}
              </h3>
              <p className="mt-4 text-stone-600 max-w-md text-base">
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
                        "group relative text-left p-5 rounded-2xl border transition-colors duration-300",
                        selected
                          ? "border-emerald-deep bg-bone-100"
                          : "border-ink-950/12 hover:border-emerald-deep bg-bone-50",
                      )}
                    >
                      <p className="font-display text-2xl md:text-3xl leading-[1.05]">
                        {o.label}
                      </p>
                      {o.hint && (
                        <p className="mt-2 text-sm uppercase tracking-[0.2em] text-stone-500">
                          {o.hint}
                        </p>
                      )}
                      <span
                        aria-hidden
                        className={cn(
                          // Vertically centred against the chip body (top-1/2 +
                          // -translate-y-1/2) instead of pinned to the bottom-
                          // right corner where it read as misaligned with the
                          // label text. Lucide ArrowRight is glyph-centered
                          // unlike the bare "→" char.
                          "absolute right-4 top-1/2 -translate-y-1/2 h-8 w-8 grid place-items-center rounded-full border transition-colors",
                          selected
                            ? "border-emerald-deep bg-emerald-deep text-bone-50"
                            : "border-ink-950/15 group-hover:border-emerald-deep group-hover:text-emerald-deep",
                        )}
                      >
                        <ArrowRight className="h-3.5 w-3.5" strokeWidth={1.6} />
                      </span>
                    </button>
                  );
                })}
              </div>
            </>
          ) : (
            <>
              <p className="text-sm uppercase tracking-[0.3em] text-stone-500 mb-3">
                Best matches
              </p>
              <h3 className="font-display text-3xl md:text-4xl leading-[1.05] mb-8">
                Here's what we'd
                <br />
                <span className="italic text-emerald-deep">pour you</span>
              </h3>

              {isPending ? (
                <div className="space-y-4">
                  {Array.from({ length: 3 }).map((_, i) => (
                    <Skeleton key={i} className="h-32 w-full rounded-2xl" />
                  ))}
                </div>
              ) : recommended.length === 0 ? (
                <div className="border border-ink-950/12 rounded-2xl p-6 max-w-md">
                  <p className="text-sm uppercase tracking-[0.3em] text-accent-rose mb-3">
                    Nothing matched
                  </p>
                  <p className="text-stone-600">
                    Loosen one filter and re-run the picker.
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
                      <li key={p.id}>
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

        <footer className="px-6 py-4 border-t border-ink-950/10 flex items-center gap-3">
          {!finished && stepIndex > 0 && (
            <button
              type="button"
              onClick={back}
              data-cursor="hover"
              className="group h-11 px-4 rounded-full border border-ink-950/15 hover:bg-ink-950 hover:text-bone-50 transition-colors text-sm uppercase tracking-[0.25em] inline-flex items-center gap-2"
            >
              <ArrowLeft
                className="h-3.5 w-3.5 transition-transform duration-300 group-hover:-translate-x-1"
                strokeWidth={1.4}
              />
              Back
            </button>
          )}
          {finished && (
            <button
              type="button"
              onClick={reset}
              data-cursor="hover"
              className="group h-11 px-4 rounded-full border border-ink-950/15 hover:bg-ink-950 hover:text-bone-50 transition-colors text-sm uppercase tracking-[0.25em] inline-flex items-center gap-2"
            >
              <RotateCcw
                className="h-3.5 w-3.5 transition-transform duration-500 group-hover:-rotate-180"
                strokeWidth={1.4}
              />
              Start over
            </button>
          )}
          <Button
            variant="primary"
            size="md"
            onClick={onClose}
            className="ml-auto"
          >
            {finished ? "Done" : "Close"}
          </Button>
        </footer>
      </motion.aside>
    </div>
  );
}
