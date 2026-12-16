import { Modal } from "@restrained/components/ui/Modal";
import { Button } from "@restrained/components/ui/Button";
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
      className="max-w-xl bg-bone-50 rounded-3xl"
    >
      <div className="p-10 md:p-12 text-center">
        <p className="text-sm uppercase tracking-[0.3em] text-stone-500">
          Welcome to Sweed
        </p>
        <p className="font-display text-5xl mt-6 leading-[0.95]">
          Are you of
          <br />
          <span className="italic text-emerald-deep">legal age</span>
        </p>
        <p className="mt-6 max-w-sm mx-auto text-stone-600 leading-relaxed">
          You must&nbsp;be {MIN_AGE} years or&nbsp;older to&nbsp;enter. By&nbsp;continuing
          you confirm you meet the&nbsp;age requirement in&nbsp;your jurisdiction.
        </p>
        <div className="mt-10 flex flex-col sm:flex-row items-center justify-center gap-3">
          <Button variant="primary" size="md" onClick={() => acceptAge()}>
            Yes, I'm {MIN_AGE}+
          </Button>
          <Button
            as="link"
            to="https://www.google.com"
            reloadDocument
            variant="secondary"
            size="md"
          >
            I'm not
          </Button>
        </div>
      </div>
    </Modal>
  );
}
