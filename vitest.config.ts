import { defineConfig } from "vitest/config";
import react from "@vitejs/plugin-react";
import path from "node:path";
import { storybookTest } from "@storybook/addon-vitest/vitest-plugin";
import { playwright } from "@vitest/browser-playwright";
import tailwindcss from "@tailwindcss/vite";

export default defineConfig({
  plugins: [react()],
  test: {
    coverage: {
      provider: "v8",
      reporter: ["text", "html", "lcov"],
      reportsDirectory: "./coverage",
      include: ["src/**/*.{ts,tsx}"],
      exclude: [
        "src/**/*.stories.{ts,tsx}",
        "src/**/*.test.{ts,tsx}",
        "src/test/**",
        "src/**/*.d.ts",
        "src/**/index.ts",
      ],
      // Porcentaje mínimo (acordado por el equipo). Ajustar cuando suba la cobertura.
      // Línea base actual (~8%); se sube a medida que se agreguen pruebas.
      thresholds: {
        lines: 5,
        functions: 5,
        branches: 3,
        statements: 5,
      },
    },
    projects: [
      {
        extends: true,
        test: {
          // Pruebas unitarias (npm test)
          name: "unit",
          environment: "jsdom",
          setupFiles: ["./src/test/setup.ts"],
          include: ["src/**/*.test.{ts,tsx}"],
          css: false,
        },
      },
      {
        extends: true,
        plugins: [
          // Cada historia de Storybook es una prueba: debe renderizar y pasar la revisión de accesibilidad (HU-056)
          storybookTest({ configDir: path.join(import.meta.dirname, ".storybook") }),
          tailwindcss(),
        ],
        test: {
          name: 'storybook',
          browser: {
            enabled: true,
            headless: true,
            provider: playwright({}),
            // HU-061: la misma historia se ejecuta en los 3 motores (WebKit es el de Safari)
            instances: [
              { browser: "chromium", name: "chromium" },
              { browser: "firefox", name: "firefox" },
              { browser: "webkit", name: "webkit" },
            ],
          },
        },
      },
    ],
  },
});
