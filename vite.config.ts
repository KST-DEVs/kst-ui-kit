import { defineConfig } from "vite";
import react from "@vitejs/plugin-react";
import tailwindcss from "@tailwindcss/vite";
import dts from "vite-plugin-dts";

export default defineConfig({
  plugins: [
    react(),
    tailwindcss(),
    dts({ include: ["src"], exclude: ["**/*.stories.tsx", "**/*.test.*", "src/test/**"] }),
  ],
  server: {
    // Dentro de Docker en Windows los cambios se detectan por polling
    watch: { usePolling: process.env.DOCKER === "true" },
  },
  build: {
    lib: {
      entry: "src/index.ts",
      formats: ["es"],
      fileName: "kst-ui-kit",
      cssFileName: "styles",
    },
    rollupOptions: {
      external: ["react", "react-dom", "react/jsx-runtime"],
    },
  },
});