import { defineConfig, searchForWorkspaceRoot } from "vite";
import react from "@vitejs/plugin-react";
import tailwindcss from "@tailwindcss/vite";
import { fileURLToPath } from "node:url";

export default defineConfig({
  base: "/ui-vault/",
  plugins: [react(), tailwindcss()],
  resolve: {
    alias: {
      "@": fileURLToPath(new URL("./src", import.meta.url)),
      "@vault": fileURLToPath(new URL("../library", import.meta.url)),
    },
  },
  build: {
    rolldownOptions: {
      output: {
        codeSplitting: {
          groups: [
            {
              name: "three-core",
              test: /[/\\]node_modules[/\\]three[/\\]build[/\\]three\.core/,
              priority: 20,
              includeDependenciesRecursively: false,
            },
            {
              name: "three",
              test: /[/\\]node_modules[/\\]three[/\\]/,
              priority: 10,
              includeDependenciesRecursively: false,
            },
            {
              name: "vendor-react",
              test: /[/\\]node_modules[/\\](react|react-dom|scheduler)[/\\]/,
              priority: 10,
            },
            {
              name: "vendor-motion",
              test: /[/\\]node_modules[/\\](motion|framer-motion)[/\\]/,
              priority: 10,
            },
            {
              name: "vendor-gsap",
              test: /[/\\]node_modules[/\\]gsap[/\\]/,
              priority: 10,
            },
            {
              name: "vendor-icons",
              test: /[/\\]node_modules[/\\]lucide-react[/\\]/,
              priority: 10,
            },
          ],
        },
      },
    },
  },
  server: {
    fs: {
      allow: [searchForWorkspaceRoot(process.cwd()), ".."],
    },
  },
});
