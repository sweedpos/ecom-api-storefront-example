import { isRouteErrorResponse, Link, useRouteError } from "react-router";
import { Button } from "@restrained/components/ui/Button";
import { ApiError } from "@core/api/client";

export default function RouteErrorPage() {
  const error = useRouteError();
  const { eyebrow, headline, detail } = describe(error);

  return (
    <main className="min-h-[80vh] container-max py-32 grid grid-cols-1 md:grid-cols-12 gap-12 items-end">
      <div className="md:col-span-8">
        <p className="text-sm uppercase tracking-[0.3em] text-stone-500">
          {eyebrow}
        </p>
        <h1 className="font-display text-[clamp(3rem,9vw,9rem)] leading-[0.95] mt-4 max-w-[14ch]">
          {headline}
        </h1>
        <p className="mt-8 max-w-xl text-stone-700 leading-relaxed">
          {detail}
        </p>
        <div className="mt-10 flex flex-wrap items-center gap-4">
          <Button
            variant="primary"
            size="md"
            onClick={() => window.location.reload()}
          >
            Reload
          </Button>
          <Link
            to="/demo/light"
            className="text-sm uppercase tracking-[0.3em] text-stone-500 hover:text-ink-950"
          >
            Back to home →
          </Link>
        </div>
      </div>

      <aside className="md:col-span-4 md:border-l md:border-ink-950/15 md:pl-10 text-stone-500 text-sm leading-relaxed">
        <p className="text-sm uppercase tracking-[0.3em] text-stone-500 mb-3">
          What you can try
        </p>
        <ul className="space-y-2 list-none">
          <li>· Verify you can reach <code className="font-mono">api-demo.sweedpos.com</code>.</li>
          <li>· Confirm <code className="font-mono">VITE_API_KEY</code> in <code className="font-mono">.env.local</code>.</li>
          <li>· Reload the page to try again.</li>
        </ul>
      </aside>
    </main>
  );
}

function describe(error: unknown): {
  eyebrow: string;
  headline: string;
  detail: string;
} {
  if (isRouteErrorResponse(error)) {
    return {
      eyebrow: `Error · ${error.status}`,
      headline:
        error.status === 404 ? "Page not found." : "Something didn't load.",
      detail:
        typeof error.data === "string"
          ? error.data
          : error.statusText || "The route handler returned an error.",
    };
  }
  if (error instanceof ApiError) {
    if (error.status === 401) {
      return {
        eyebrow: `API · 401`,
        headline: "API key missing or rejected.",
        detail:
          "api-demo rejected the request. For local development, check VITE_API_KEY in .env.local and restart the server.",
      };
    }
    return {
      eyebrow: `API · ${error.status}`,
      headline: "The catalog can't talk right now.",
      detail: `${error.message}. api-demo.sweedpos.com may be unreachable from this network — check your connection and try again.`,
    };
  }
  if (error instanceof Error) {
    return {
      eyebrow: "Unexpected error",
      headline: "Something tipped over.",
      detail: error.message,
    };
  }
  return {
    eyebrow: "Unexpected error",
    headline: "Something tipped over.",
    detail:
      "An unknown error occurred while rendering this view. Try reloading or going back home.",
  };
}
