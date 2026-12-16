import { defineConfig, loadEnv } from "vite";
import react from "@vitejs/plugin-react";
import tailwindcss from "@tailwindcss/vite";
import path from "node:path";

export default defineConfig(({ mode, command }) => {
  const env = loadEnv(mode, process.cwd(), "");
  const apiTarget =
    env.VITE_API_TARGET ||
    "https://api-demo.sweedpos.com/ecom";
  if (command === "serve" && !env.VITE_API_KEY) {
    console.warn("VITE_API_KEY is missing. Set it in .env.local and restart the server.");
  }

  return {
    // Deploy prefix, e.g. VITE_BASE=/ecom/ when served under a subpath.
    // Router basename and the /api prefix both derive from it at runtime.
    base: env.VITE_BASE || "/",
    plugins: [react(), tailwindcss()],
    resolve: {
      alias: {
        "@": path.resolve(__dirname, "src"),
        "@core": path.resolve(__dirname, "src/core"),
        // The router selects the theme at runtime: /demo/light or /demo/bold.
        "@restrained": path.resolve(__dirname, "src/themes/restrained-premium"),
        "@bold": path.resolve(__dirname, "src/themes/bold-edgy"),
        "@content": path.resolve(__dirname, "content"),
      },
    },
    server: {
      port: 5173,
      // The API accepts cross-origin requests only from https origins, so dev and
      // preview on http://localhost forward /api instead of calling it directly.
      proxy: {
        "/api/": {
          target: apiTarget,
          changeOrigin: true,
          rewrite: (p) => p.replace(/^\/api/, ""),
        },
      },
    },
  };
});
