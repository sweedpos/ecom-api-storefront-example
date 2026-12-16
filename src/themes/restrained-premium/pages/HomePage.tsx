import { usePageMeta } from "@core/lib/usePageMeta";
import { Hero } from "@restrained/components/sections/Hero";
import { FeaturedDuo } from "@restrained/components/sections/FeaturedDuo";
import { ActiveOffers } from "@restrained/components/sections/ActiveOffers";
import { CategoriesBlock } from "@restrained/components/sections/CategoriesBlock";
import { CarouselsBlock } from "@restrained/components/sections/CarouselsBlock";
import { ProductCarousel } from "@restrained/components/sections/ProductCarousel";
import { ImageTextCTA } from "@restrained/components/sections/ImageTextCTA";
import { LookbookCarousel } from "@restrained/components/sections/LookbookCarousel";
import { BentoMosaic } from "@restrained/components/sections/BentoMosaic";
import { StoryTimeline } from "@restrained/components/sections/StoryTimeline";
import { ValuesGrid } from "@restrained/components/sections/ValuesGrid";
import { TestimonialsCarousel } from "@restrained/components/sections/TestimonialsCarousel";
import { StatsRow } from "@restrained/components/sections/StatsRow";
import { MapBlock } from "@restrained/components/sections/MapBlock";
import { Newsletter } from "@restrained/components/sections/Newsletter";

export default function HomePage() {
  usePageMeta(
    "Light Theme Cannabis Demo Storefront | Sweed eCommerce API",
    "Browse the Light theme demo storefront, a reference cannabis shop running on the Sweed eCommerce API. Use it as a starting point for your own dispensary storefront.",
  );

  return (
    <>
      <Hero />
      <FeaturedDuo />
      <ActiveOffers />
      <CategoriesBlock />
      <ProductCarousel
        rule="bestSellers"
        title="Best sellers, week 18"
        viewAllHref="/demo/light/products?sort=popularityDesc"
      />
      {/* Separate the product carousels with an editorial section. */}
      <ImageTextCTA />
      <CarouselsBlock />
      <ProductCarousel
        rule="newArrivals"
        title="Just arrived"
        viewAllHref="/demo/light/products?sort=createdDesc"
      />
      <LookbookCarousel />
      <BentoMosaic />
      <StoryTimeline />
      <ValuesGrid />
      <TestimonialsCarousel />
      <StatsRow />
      <MapBlock />
      <Newsletter />
    </>
  );
}
