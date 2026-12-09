# KST UI Kit

Kit de interfaz abierto de **KST-DEVs** en React + TypeScript + Tailwind: plantilla de administración, notificaciones, búsqueda rápida (Ctrl+K) y componentes, con tres temas (oscuro, claro-oscuro y claro). En camino: acceso, usuarios y tablas.

**Storybook en vivo:** [kst-devs.github.io/kst-ui-kit](https://kst-devs.github.io/kst-ui-kit/) · **Avance:** [tablero del proyecto](https://github.com/orgs/KST-DEVs/projects/4) y [`docs/`](docs/README.md)

## Empezar

**Necesitas:** Node.js 20 o superior.

```bash
git clone https://github.com/KST-DEVs/kst-ui-kit.git
cd kst-ui-kit
npm install
npm run dev
```

Storybook abre en [http://localhost:6006](http://localhost:6006). Cambia el tema con el selector **Tema** de la barra superior.

## Instalar

El paquete se publica en **GitHub Packages** como `@kst-devs/ui-kit`.

1. Crea un `.npmrc` en la raíz de tu proyecto (o en tu carpeta de usuario) con el registro de KST-DEVs:

```ini
@kst-devs:registry=https://npm.pkg.github.com
```

2. Instala el kit:

```bash
npm install @kst-devs/ui-kit
```

3. Importa los estilos y los componentes:

```tsx
import "@kst-devs/ui-kit/styles.css";
import { AppLayout, useToast } from "@kst-devs/ui-kit";
```

> Nota: GitHub Packages requiere autenticación para instalar paquetes. Configura un token con permiso `read:packages` en tu `.npmrc` (`//npm.pkg.github.com/:_authToken=TU_TOKEN`) o inicia sesión con `npm login --registry=https://npm.pkg.github.com`.

## Scripts

| Comando | Qué hace |
|---|---|
| `npm run dev` | Storybook en desarrollo |
| `npm run build` | Genera el paquete en `dist/` |
| `npm run lint` | Revisa el código con oxlint |
| `npm run typecheck` | Revisa los tipos (TypeScript) |
| `npm test` | Pruebas unitarias (Vitest) |
| `npm run test:stories` | Prueba cada historia con revisión de accesibilidad en Chromium, Firefox y WebKit |

## Temas

```tsx
import { useTheme, themeMenuItems } from "@kst-devs/ui-kit";

const { theme, setTheme } = useTheme(); // "dark" | "dim" | "light" | "system"
```

Los componentes usan la escala `neutral` de Tailwind y el fondo `bg-page`; cada tema solo cambia esas variables CSS. Para que la página no parpadee al cargar, copia `THEME_INIT_SCRIPT` en un `<script>` del `<head>`.

## Publicar una versión

Ver [`docs/03-EQUIPO/publicar-version.md`](docs/03-EQUIPO/publicar-version.md). Resumen: el Owner crea un tag `vX.Y.Z` (igual a la versión de `package.json`) y el workflow publica el paquete y el Release.

## Cómo trabajamos

Cada cambio es una historia de usuario (HU) con su Issue, su rama y su PR revisado por el owner y por la revisión automática. Detalle en [`docs/03-EQUIPO/flujo-de-trabajo.md`](docs/03-EQUIPO/flujo-de-trabajo.md).

## Equipo

| Integrante | GitHub |
|---|---|
| Keysi Bardales | [@bvasquezkeysije](https://github.com/bvasquezkeysije) |
| Maycol Agurto | [@maycolsalva](https://github.com/maycolsalva) |
| Richard Davis | [@richardpdavisj](https://github.com/richardpdavisj) |
| Thais Gomes | [@sagomesthais](https://github.com/sagomesthais) |

## Licencia

[MIT](LICENSE) © KST-DEVs
