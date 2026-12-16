import { Outlet } from "react-router";
import { Suspense, useLayoutEffect } from "react";
import { LenisProvider } from "@core/lib/lenis";
import { ScrollToTop } from "@core/lib/ScrollToTop";
import { useFavicon } from "@core/lib/useFavicon";
import { SoftCursor } from "@core/motion/SoftCursor";
import { useAuthGate } from "@core/api/useAuthGate";
import { useServerCartSync } from "@core/api/useServerCartSync";
import { Header } from "./Header";
import { Footer } from "./Footer";
import { AgeGate } from "./AgeGate";
import { CartDrawer } from "@restrained/components/cart/CartDrawer";
import { AiPickerPopover } from "@restrained/components/picker/AiPickerPopover";

function PageFallback() {
  return (
    <div className="min-h-[60vh] container-max grid place-items-center text-stone-500">
      <span className="font-display italic text-2xl">Sweed</span>
    </div>
  );
}

export function RootLayout() {
  useAuthGate();
  useServerCartSync();
  useFavicon("favicon-light.svg");

  // Restore the previous body theme when switching between /demo/light and /demo/bold.
  useLayoutEffect(() => {
    const previous = document.body.dataset.theme;
    document.body.dataset.theme = "restrained-premium";
    return () => {
      if (previous) {
        document.body.dataset.theme = previous;
      } else {
        delete document.body.dataset.theme;
      }
    };
  }, []);

  return (
    <LenisProvider>
      <ScrollToTop />
      <div className="min-h-screen flex flex-col bg-bone-50">
        <Header />
        <main className="flex-1">
          <Suspense fallback={<PageFallback />}>
            <Outlet />
          </Suspense>
        </main>
        <Footer />
        <CartDrawer />
        <AiPickerPopover />
        <AgeGate />
        <SoftCursor />
      </div>
    </LenisProvider>
  );
}
