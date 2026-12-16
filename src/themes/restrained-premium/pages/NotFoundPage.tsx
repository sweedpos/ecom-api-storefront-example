import { Link } from "react-router";

export default function NotFoundPage() {
  return (
    <main className="min-h-screen container-max grid place-items-center text-center py-32">
      <div className="space-y-6">
        <p className="text-base uppercase tracking-[0.3em] text-stone-500">
          Page not found
        </p>
        <h1 className="font-display text-[12rem] leading-none italic">404</h1>
        <Link
          to="/demo/light"
          className="inline-block underline underline-offset-8 decoration-stone-400 hover:decoration-emerald-deep"
        >
          Back to home
        </Link>
      </div>
    </main>
  );
}
