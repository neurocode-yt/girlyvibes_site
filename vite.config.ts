// @lovable.dev/vite-tanstack-config already includes the following — do NOT add them manually
// or the app will break with duplicate plugins:
//   - tanstackStart, viteReact, tailwindcss, tsConfigPaths, cloudflare (build-only),
//     componentTagger (dev-only), VITE_* env injection, @ path alias, React/TanStack dedupe,
//     error logger plugins, and sandbox detection (port/host/strictPort).
// You can pass additional config via defineConfig({ vite: { ... } }) if needed.
import { defineConfig } from "@lovable.dev/vite-tanstack-config";
import guides from "./src/lib/guides.json";

// Redirect TanStack Start's bundled server entry to src/server.ts (our SSR error wrapper).
// @cloudflare/vite-plugin builds from this — wrangler.jsonc main alone is insufficient.
export default defineConfig({
  cloudflare: false,
  vite: {
    plugins: [
      {
        name: "local-game-urls",
        configureServer(server) {
          // Match the clean public game URLs served by Vercel.
          const files = new Map([
            ["/games/dress-up/studio", "/games/dress-up/studio.html"],
            ["/games/dressing-room", "/games/dressing-room.html"],
            ["/games/petal-lane", "/games/petal-lane/index.html"],
            ["/games/petal-lane/house", "/games/petal-lane/house/index.html"],
          ]);
          server.middlewares.use((req, _, next) => {
            const [path, ...query] = (req.url || "").split("?");
            const html = files.get(path);
            if (html) req.url = [html, ...query].join("?");
            next();
          });
        },
      },
    ],
  },
  tanstackStart: {
    server: { entry: "server" },
    pages: guides.map(({ slug }) => ({ path: "/guides/" + slug })),
    prerender: {
      enabled: true,
      crawlLinks: false,
    },
  },
});
