# Sprint 01 · Base del kit público ✅

- **Cierre:** 07/12/2026
- **Resultado:** 10 de 10 HU terminadas.
- **Objetivo:** Dejar listo el proyecto, la revisión automática, los componentes base, la plantilla y la forma de trabajo.

## HU del sprint

| HU | Título | Responsable |
|---|---|---|
| HU-001 | Tener la base del proyecto lista | @bvasquezkeysije |
| HU-002 | Que cada PR se revise solo | @bvasquezkeysije |
| HU-003 | Usar los componentes base | @bvasquezkeysije |
| HU-004 | Ver ventanas, mensajes y ayudas consistentes | @bvasquezkeysije |
| HU-005 | Usar la plantilla de la aplicación | @bvasquezkeysije |
| HU-006 | Ver el Storybook publicado | @bvasquezkeysije |
| HU-007 | Tener la forma de trabajo documentada | @bvasquezkeysije |
| HU-008 | Ver avisos y llenar formularios | @bvasquezkeysije |
| HU-009 | Usar menús desplegables y de clic derecho | @bvasquezkeysije |
| HU-010 | Configurar sonidos y volumen | @bvasquezkeysije |

## PR del sprint

| PR | HU |
|---|---|
| #29 | 001 · Base del proyecto con temas |
| #30 | 002 · Revisión automática en cada PR |
| #31 | 003, 004 · Componentes base, ventanas y mensajes |
| #32 | 009 · Menús desplegable y de clic derecho |
| #33 | 010 · Sonidos y volumen |
| #34 | 005 · Plantilla de la aplicación |
| #35 | 008 · Avisos y formularios |
| #36, #37 | 006, 007 · Storybook en Pages y forma de trabajo |

## Cierre del sprint

- **Qué salió bien:**
  - Storybook publicado en [kst-devs.github.io/kst-ui-kit](https://kst-devs.github.io/kst-ui-kit/) desde el primer sprint.
  - Cada PR pasó la revisión automática: lint, tipos, pruebas y accesibilidad (contraste incluido) en Chromium, Firefox y WebKit.
  - `main` protegida: solo entra por PR y con la revisión en verde.
- **Qué mejorar:**
  - Algunas HU dependen de otras (Toast ↔ íconos, AppLayout ↔ menús y sonidos): ordenar el sprint por dependencias desde el inicio.
  - La publicación en Pages falló la primera vez (subir y publicar en el mismo job). → Corregido en el PR #37.
  - Quedan avisos de lint heredados. → Se limpian en la HU-022.
- **Sprint 02:** pantallas de acceso, usuarios, notificaciones, tablas y registros, con todo el equipo.
