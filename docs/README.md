# Documentación del proyecto

## Pasos

1. **Producto:** llena en `04-PRODUCTO/` la visión, el alcance y los requerimientos funcionales y no funcionales.
2. **Épicas:** escribe los grupos grandes en `01-BACKLOG/epicas.md`.
3. **Historias:** crea un archivo por HU en `01-BACKLOG/HU/` copiando `01-BACKLOG/plantilla-hu.md`.
4. **Equipo:** revisa `03-EQUIPO/integrantes.md`.
5. **GitHub:** cada HU se vuelve una Issue con su milestone (uno por sprint) y aparece en el tablero público del proyecto. Las HU **se asignan en GitHub** (Issue → Assignees).

## Cómo trabajar una HU

Rama → commits → PR con **`Closes #N`** → revisión → merge. Paso a paso en [`03-EQUIPO/flujo-de-trabajo.md`](03-EQUIPO/flujo-de-trabajo.md).

Comandos listos para copiar (Windows y Linux, también para agentes de IA): [`03-EQUIPO/comandos.md`](03-EQUIPO/comandos.md).
🚫 Ninguna IA como autor ni contribuidor: [`03-EQUIPO/agentes-ia.md`](03-EQUIPO/agentes-ia.md).

> ⚠️ Todo PR lleva una línea `Closes #N` por cada HU que cumple: así la Issue se cierra sola al fusionar.

## Carpetas

| Carpeta | Qué va |
|---|---|
| `01-BACKLOG/` | Épicas, leyenda, plantilla y una HU por archivo en `HU/` |
| `02-SPRINTS/` | Opcional: objetivo y HU de cada sprint |
| `03-EQUIPO/` | Integrantes, reparto, flujo de trabajo y comandos |
| `04-PRODUCTO/` | Visión, alcance, requerimientos funcionales y no funcionales |
| `05-DISENO/` | Reglas de diseño |
| `06-SCRIPTS/` | Vacía a propósito: los scripts de gestión no se suben en repos públicos |
