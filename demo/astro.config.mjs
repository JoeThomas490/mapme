import { defineConfig } from "astro/config";

export default defineConfig({
  vite: {
    server: {
      watch: {
        // Linked mapme resolves to ../dist — pick up library rebuilds
        ignored: ["**/node_modules/**", "!**/node_modules/mapme/dist/**"],
      },
    },
  },
});
