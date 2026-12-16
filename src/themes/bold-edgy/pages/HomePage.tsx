import { usePageMeta } from "@core/lib/usePageMeta";
import { Hero } from "@bold/components/sections/Hero";
import { PromoSpotlight } from "@bold/components/sections/PromoSpotlight";
import { DrumBlock } from "@bold/components/sections/DrumBlock";
import { Ticker } from "@bold/components/sections/Ticker";
import { OnTheMenuRail } from "@bold/components/sections/OnTheMenuRail";
import { ProductCarousel } from "@bold/components/sections/ProductCarousel";
import { Manifesto } from "@bold/components/sections/Manifesto";
import { LabSpec } from "@bold/components/sections/LabSpec";
import { Journal } from "@bold/components/sections/Journal";
import { Coordinates } from "@bold/components/sections/Coordinates";
import { Enroll } from "@bold/components/sections/Enroll";

export default function HomePage() {
  usePageMeta(
    "Bold Theme Cannabis Demo Storefront | Sweed eCommerce API",
    "Explore the Bold theme demo storefront, a sample cannabis shop built on the Sweed eCommerce API. See how a custom dispensary front end can look and work in practice.",
  );

  return (
    <>
      <Hero />
      <PromoSpotlight />
      <DrumBlock />
      <Ticker />
      <OnTheMenuRail />
      <ProductCarousel
        rule="newArrivals"
        title="Fresh on the shelf"
        eyebrow="▶ NEW ARRIVALS"
        viewAllHref="/demo/bold/products?sort=createdDesc"
      />
      <Manifesto />
      <LabSpec />
      <Journal />
      <Coordinates />
      <Enroll />
    </>
  );
}
