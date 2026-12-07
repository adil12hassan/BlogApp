import { defineConfig, loadEnv } from "vite";
import { fileURLToPath } from "node:url";
import react from "@vitejs/plugin-react";
import tailwindcss from "@tailwindcss/vite";

// https://vite.dev/config/
export default defineConfig(({ mode }) => {
  const root = fileURLToPath(new URL(".", import.meta.url));
  const env = loadEnv(mode, root, "VITE_");
  const configuredUrl = env.VITE_API_URL?.trim() || "http://localhost:5000/api";
  // A relative /api setting uses the default local backend, not Vite itself.
  const api = new URL(
    configuredUrl === "/api" ? "http://localhost:5000/api" : configuredUrl,
  );
  if (
    !["http:", "https:"].includes(api.protocol) ||
    api.username ||
    api.password ||
    api.search ||
    api.hash
  ) {
    throw new Error(
      "VITE_API_URL must be an HTTP(S) API URL without credentials, query parameters, or a fragment.",
    );
  }
  const apiPath = api.pathname.replace(/\/+$/, "") || "/api";
  const proxy = {
    "/api": {
      target: api.origin,
      changeOrigin: true,
      rewrite: (path) => path.replace(/^\/api(?=\/|\?|$)/, apiPath),
      configure: (server) => {
        server.on("proxyReq", (request) => {
          // The browser request is same-origin. Do not forward the dev UI's
          // origin to the backend's production CORS allowlist.
          request.removeHeader("origin");
        });
      },
    },
  };
  return {
    plugins: [react(), tailwindcss()],
    resolve: { dedupe: ["react", "react-dom", "three"] },
    optimizeDeps: {
      include: [
        "react",
        "react-dom/client",
        "@gsap/react",
        "@react-three/fiber",
        "motion/react",
      ],
    },
    server: { proxy },
    preview: { proxy },
  };
});
