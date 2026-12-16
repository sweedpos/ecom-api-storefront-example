import { Outlet } from "react-router";
import { Suspense, useLayoutEffect } from "react";
import { LenisProvider } from "@core/lib/lenis";
import { ScrollToTop } from "@core/lib/ScrollToTop";
import { useFavicon } from "@core/lib/useFavicon";
import { SoftCursor } from "@core/motion/SoftCursor";
import { useAuthGate } from "@core/api/useAuthGate";
import { useServerCartSync } from "@core/api/useServerCartSync";
import { AnnouncementBar } from "./AnnouncementBar";
import { Header } from "./Header";
import { Footer } from "./Footer";
import { AgeGate } from "./AgeGate";
import { CartDrawer } from "@bold/components/cart/CartDrawer";
import { PdpPreview } from "@bold/components/pdp/PdpPreview";
import { AiPickerPopover } from "@bold/components/picker/AiPickerPopover";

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
  useFavicon("favicon-bold.svg");

  // Restore the previous body theme when switching between /demo/light and /demo/bold.
  useLayoutEffect(() => {
    const previous = document.body.dataset.theme;
    document.body.dataset.theme = "bold-edgy";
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
      <div className="min-h-screen flex flex-col bg-ink-950 text-bone-50">
        <AnnouncementBar />
        <Header />
        <main className="flex-1">
          <Suspense fallback={<PageFallback />}>
            <Outlet />
          </Suspense>
        </main>
        <Footer />
        <CartDrawer />
        <PdpPreview />
        <AiPickerPopover />
        <AgeGate />
        <SoftCursor />
      </div>
    </LenisProvider>
  );
}
