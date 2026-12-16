import { lazy } from "react";
import type { RouteObject } from "react-router";
import { RootLayout } from "@restrained/components/layout/RootLayout";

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
 * Restrained-premium routes mounted under /demo/light. Combined with the
 * bold-edgy routes (mounted under /demo/bold) into a single browser router
 * by `src/router.tsx`.
 */
export const restrainedRoutes: RouteObject[] = [
  {
    element: <RootLayout />,
    children: [
      {
        // Nested wrapper keeps render errors inside the layout shell.
        errorElement: <RouteErrorPage />,
        children: [
          { path: "/demo/light", element: <HomePage /> },
          { path: "/demo/light/products", element: <CatalogPage /> },
          { path: "/demo/light/products/:productId", element: <ProductPage /> },
          { path: "/demo/light/categories/:categoryId", element: <CategoryPage /> },
          { path: "/demo/light/promotions", element: <PromotionsPage /> },
          { path: "/demo/light/promotions/:promotionId", element: <PromotionPage /> },
          { path: "/demo/light/carousels/:carouselId", element: <CarouselPage /> },
          { path: "/demo/light/cart", element: <CartPage /> },
          { path: "/demo/light/about", element: <AboutPage /> },
          { path: "/demo/light/contact", element: <ContactPage /> },
          { path: "/demo/light/faq", element: <FaqPage /> },
          { path: "/demo/light/privacy", element: <PrivacyPage /> },
          { path: "/demo/light/terms", element: <TermsPage /> },
          { path: "/demo/light/blog", element: <BlogIndexPage /> },
          { path: "/demo/light/blog/:slug", element: <BlogPostPage /> },
          { path: "/demo/light/stores", element: <StoresPage /> },
          { path: "/demo/light/signin", element: <SignInPage /> },
          { path: "/demo/light/account", element: <AccountPage /> },
          { path: "/demo/light/checkout", element: <CheckoutPage /> },
          { path: "/demo/light/orders", element: <OrdersPage /> },
          { path: "/demo/light/orders/:orderId", element: <OrderPage /> },
          { path: "*", element: <NotFoundPage /> },
        ],
      },
    ],
  },
];
