import type { Preview } from "@storybook/react-vite";
import "../src/styles/index.css";
import { resolveTheme, type Theme } from "../src/theme";

const preview: Preview = {
  tags: ["autodocs"],
  // Selector de tema en la barra de Storybook (HU-067)
  globalTypes: {
    theme: {
      description: "Tema",
      toolbar: {
        title: "Tema",
        icon: "mirror",
        items: [
          { value: "dark", title: "Oscuro" },
          { value: "dim", title: "Claro-oscuro" },
          { value: "light", title: "Claro" },
          { value: "system", title: "Según el sistema" },
        ],
        dynamicTitle: true,
      },
    },
  },
  initialGlobals: { theme: "dark" },
  decorators: [
    (Story, context) => {
      document.documentElement.dataset.theme = resolveTheme((context.globals.theme as Theme) ?? "dark");
      return Story();
    },
  ],
  parameters: {
    // Accesibilidad (HU-056): las violaciones hacen fallar la prueba
    // en el panel "Accessibility" de Storybook y en `npm run test:stories` (también en la revisión de los PR).
    // Para desactivarlo en una historia puntual: parameters: { a11y: { test: "off" } }
    a11y: { test: "error" },
  },
};

export default preview;
