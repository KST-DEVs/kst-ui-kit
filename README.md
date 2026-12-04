# KST UI Kit

> Plantilla de UI de **KST-DEVs**: estilos y componentes reutilizables para arrancar proyectos rápido.

![Estado](https://img.shields.io/badge/estado-en%20desarrollo-yellow)
![Licencia](https://img.shields.io/badge/licencia-MIT-blue)
![React](https://img.shields.io/badge/React-TypeScript-61DAFB)
![Tailwind](https://img.shields.io/badge/Tailwind-CSS-38BDF8)

🔗 **Demo:** _próximamente_ (Storybook en GitHub Pages)

---

## ✨ Qué incluye

- Componentes base listos para usar (botones, inputs, tarjetas, modales…)
- Estilos uniformes con **Tailwind CSS**
- Tipado completo con **TypeScript**
- Documentación visual de cada componente en **Storybook**

## 🧰 Stack

| Herramienta | Para qué |
|---|---|
| React + TypeScript | Componentes tipados |
| Vite (library mode) | Empaquetar el kit |
| Tailwind CSS | Estilos |
| oxlint | Revisión de código (linter) |
| Docker + nginx | Entorno de desarrollo y servir la demo |
| Storybook | Demo y documentación |

## 🚀 Empezar

**Requisitos:** Node.js 20 o superior.

```bash
git clone https://github.com/KST-DEVs/kst-ui-kit.git
cd kst-ui-kit
npm install
npm run storybook
```

### 🐳 Con Docker

```bash
# Desarrollo (recarga en vivo) → http://localhost:6006
docker compose up dev

# Demo compilada con nginx → http://localhost:8080
docker compose up demo --build
```

### Scripts

| Comando | Qué hace |
|---|---|
| `npm run dev` | Entorno de desarrollo |
| `npm run storybook` | Abre la demo de componentes |
| `npm run build` | Genera el paquete en `dist/` |
| `npm run lint` | Revisa el código con oxlint |

## 📦 Uso

```tsx
import { Button } from "kst-ui-kit";

export default function App() {
  return <Button variant="primary">Guardar</Button>;
}
```

## 📁 Estructura

```
kst-ui-kit/
├── src/
│   ├── components/   # Componentes (Button, Input, Card…)
│   ├── styles/       # Configuración de Tailwind y estilos base
│   └── index.ts      # Exporta todos los componentes
├── .storybook/       # Configuración de la demo
└── package.json
```

## 🤝 Cómo contribuir

1. Nadie sube directo a `main`: todo va por **rama + Pull Request**.
2. Nombres de rama: `feat/boton-primario`, `fix/error-input`.
3. Quien abre el PR **no** lo integra; lo revisa otra persona del equipo.
4. Nunca subir `.env`, claves ni secretos.

Más detalles en [`CONTRIBUTING.md`](CONTRIBUTING.md) _(próximamente)_.

## 👥 Equipo

| Integrante | GitHub |
|---|---|
| Keysi Bardales | [@bvasquezkeysije](https://github.com/bvasquezkeysije) |
| Maycol Agurto | [@maycolsalva](https://github.com/maycolsalva) |
| Richard Davis | [@richardpdavisj](https://github.com/richardpdavisj) |
| Thais | [@sagomesthais](https://github.com/sagomesthais) |

## 📄 Licencia

[MIT](LICENSE) © KST-DEVs
