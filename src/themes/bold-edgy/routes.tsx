import { lazy } from "react";
import type { RouteObject } from "react-router";
import { RootLayout } from "@bold/components/layout/RootLayout";

const HomePage = lazy(() => import("./pages/HomePage"));
const CatalogPage = lazy(() => import("./pages/CatalogPage"));
const CategoryPage = lazy(() => import("./pages/CategoryPage"));
const ProductPage = lazy(() => import("./pages/ProductPage"));
const PromotionsPage = lazy(() => import("./pages/PromotionsPage"));
const PromotionPage = lazy(() => import("./pages/PromotionPage"));
const CarouselPage = lazy(() => import("./pages/CarouselPage"));
const CartPage = lazy(() => import("./pages/CartPage"));
const AboutPage = lazy(() => import("./pages/AboutPage"));
const ContactPage = lazy(() => import("./pages/ContactPage"));
const FaqPage = lazy(() => import("./pages/FaqPage"));
const PrivacyPage = lazy(() => import("./pages/PrivacyPage"));
const TermsPage = lazy(() => import("./pages/TermsPage"));
const BlogIndexPage = lazy(() => import("./pages/BlogIndexPage"));
const BlogPostPage = lazy(() => import("./pages/BlogPostPage"));
const NotFoundPage = lazy(() => import("./pages/NotFoundPage"));
const RouteErrorPage = lazy(() => import("./pages/RouteErrorPage"));
const StoresPage = lazy(() => import("./pages/StoresPage"));
const SignInPage = lazy(() => import("./pages/SignInPage"));
const AccountPage = lazy(() => import("./pages/AccountPage"));
const CheckoutPage = lazy(() => import("./pages/CheckoutPage"));
const OrdersPage = lazy(() => import("./pages/OrdersPage"));
const OrderPage = lazy(() => import("./pages/OrderPage"));

/**
 * Bold-edgy routes mounted under /demo/bold. Combined with the
 * restrained-premium routes (mounted under /demo/light) into a single browser
 * router by `src/router.tsx`. Children use relative paths so the /demo/bold
 * prefix is owned in one place.
 */
export const boldRoutes: RouteObject[] = [
  {
    path: "/demo/bold",
    element: <RootLayout />,
    children: [
      {
        // Nested wrapper so render errors land inside the layout shell,
        // keeping the header / footer / cart drawer visible.
        errorElement: <RouteErrorPage />,
        children: [
          { index: true, element: <HomePage /> },
          { path: "products", element: <CatalogPage /> },
          { path: "products/:productId", element: <ProductPage /> },
          { path: "categories/:categoryId", element: <CategoryPage /> },
          { path: "promotions", element: <PromotionsPage /> },
          { path: "promotions/:promotionId", element: <PromotionPage /> },
          { path: "carousels/:carouselId", element: <CarouselPage /> },
          { path: "cart", element: <CartPage /> },
          { path: "about", element: <AboutPage /> },
          { path: "contact", element: <ContactPage /> },
          { path: "faq", element: <FaqPage /> },
          { path: "privacy", element: <PrivacyPage /> },
          { path: "terms", element: <TermsPage /> },
          { path: "blog", element: <BlogIndexPage /> },
          { path: "blog/:slug", element: <BlogPostPage /> },
          { path: "stores", element: <StoresPage /> },
          { path: "signin", element: <SignInPage /> },
          { path: "account", element: <AccountPage /> },
          { path: "checkout", element: <CheckoutPage /> },
          { path: "orders", element: <OrdersPage /> },
          { path: "orders/:orderId", element: <OrderPage /> },
          { path: "*", element: <NotFoundPage /> },
        ],
      },
    ],
  },
];
