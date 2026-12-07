# Flujo de trabajo con GitHub

> Comandos listos para copiar en Windows y Linux: [`comandos.md`](comandos.md).

Cómo pasa una HU de **Pendiente** a **Terminada**.

```
Issue HU-XXX ──► rama ──► commits ──► PR (Closes #N) ──► revisión automática ──► revisión ──► merge ──► Issue cerrada sola
```

## 1. Toma tu HU

- En GitHub, la HU es un **Issue** asignado a ti (ver `reparto.md`).
- En el tablero, muévela a **En desarrollo**.

## 2. Crea una rama por HU

```cmd
cd /d "%USERPROFILE%\Desktop\KST-DEVs\kst-ui-kit" && ^
git checkout main && ^
git pull && ^
git checkout -b feat/hu-036-command-palette
```

| Tipo | Nombre de rama |
|------|----------------|
| Funcionalidad | `feat/hu-036-descripcion-corta` |
| Varias HU | `feat/hu-032-033-037-descripcion-corta` |
| Corrección | `fix/hu-036-descripcion-corta` |
| Documentación | `docs/descripcion-corta` |
| CI / scripts | `ci/descripcion-corta` |

Una rama = una HU (o varias HU pequeñas del mismo tema).

## 3. Commits

Mensaje corto, en inglés, con el tipo al inicio y las HU al final entre paréntesis:

| Caso | Mensaje |
|------|---------|
| Una HU | `feat: command palette with Ctrl+K (HU-036)` |
| Varias HU | `feat: alert, popover and create user modal (HU-032, HU-033, HU-037)` |
| Corrección | `fix: popover closes when clicking inside (HU-033)` |
| Sin HU | `docs: team workflow` · `ci: run lint on PR` |


```cmd
cd /d "%USERPROFILE%\Desktop\KST-DEVs\kst-ui-kit" && ^
git add src && ^
git commit -m "feat: command palette with Ctrl+K (HU-036)" && ^
git push -u origin feat/hu-036-command-palette
```

## 4. Abre el PR con `Closes #N` ⚠️

### Título del PR (en español)

Formato: **`HU-XXX · Qué hace`**. Las HU van primero, separadas por coma.

| Caso | Título |
|------|--------|
| Una HU | `HU-034 · Menús desplegables y contextuales` |
| Varias HU | `HU-032, HU-033, HU-037 · Alert, Popover y Crear usuario` |
| Sin HU | `Docs · Flujo de trabajo` · `CI · Revisión automática` · `Fix · Cierre del Popover` |

| ❌ Evitar | Por qué |
|-----------|---------|
| `feat(menu): menús desplegables (HU-034)` | La HU queda al final y no se ve en la lista |
| `feat: HU-032,033,037,042,046 sprint 2` | No dice qué hace y los números se mezclan |


**Obligatorio:** en la descripción del PR, una línea `Closes #N` **por cada HU** que cumple.
Así GitHub **cierra la Issue sola** al fusionar el PR a `main`.

```cmd
cd /d "%USERPROFILE%\Desktop\KST-DEVs\kst-ui-kit" && ^
gh pr create --base main --title "HU-036 · Búsqueda rápida con Ctrl+K" --body "Closes #36"
```

Si el PR cumple varias HU, **todas en una sola línea**, cada número con su `closes`:

```cmd
cd /d "%USERPROFILE%\Desktop\KST-DEVs\kst-ui-kit" && ^
gh pr create --base main --title "HU-032, HU-033, HU-037 · Alert, Popover y Crear usuario" --body "Closes #32, closes #33, closes #37"
```

> ⚠️ En CMD (Windows) **no** escribas el texto en varias líneas dentro de las comillas:
> CMD corta el comando en el primer salto de línea y solo se guarda `Closes #32`.

| ✅ Correcto | ❌ Incorrecto |
|------------|--------------|
| `Closes #32` | `HU-032` (no cierra nada) |
| `Closes #32, closes #33` | `Closes #32, #33` (solo cierra la #32) |
| En la **descripción** del PR | Solo en el título o en el commit |

¿Se te olvidó? Edita la descripción **antes** del merge (una sola línea):

```cmd
cd /d "%USERPROFILE%\Desktop\KST-DEVs\kst-ui-kit" && ^
gh pr edit 52 --body "Closes #32, closes #33"
```

¿Ya se fusionó sin `closes`? Ciérralas a mano, **una por comando**:

```cmd
cd /d "%USERPROFILE%\Desktop\KST-DEVs\kst-ui-kit" && ^
gh issue close 33 && ^
gh issue close 37
```

En el tablero, mueve la HU a **En revisión**.

## 5. Revisión automática

Cada PR corre solo (GitHub Actions): `lint` + `typecheck` + pruebas + historias con revisión de accesibilidad + `build` + Storybook.
Si sale ❌, corrígelo en la **misma rama** y haz `push`: el PR se actualiza solo.

Para esperar el resultado desde la consola (dale unos segundos después del `push`, si no dirá *no checks reported*):

```cmd
cd /d "%USERPROFILE%\Desktop\KST-DEVs\kst-ui-kit" && ^
gh pr checks 54 --watch
```
El Storybook del PR se descarga como `.zip` en la pestaña **Checks → Summary**.

## 6. Revisión de un compañero

- El revisor deja **Approve** o **Request changes**.
- Si piden cambios: corrige en la misma rama y haz `push`.
- Nadie fusiona su propio PR sin revisión.

## 7. Merge

- Al fusionar, la Issue se cierra sola (por el `Closes #N`) y la HU pasa a **Terminada**.
- Borra la rama y vuelve a `main`:

```cmd
cd /d "%USERPROFILE%\Desktop\KST-DEVs\kst-ui-kit" && ^
git checkout main && ^
git pull
```

## Checklist rápido antes de pedir revisión

- [ ] Rama propia, no `main`
- [ ] `Closes #N` por cada HU en la descripción
- [ ] Cumple los criterios de aceptación de la HU
- [ ] `npm run lint`, `npm run typecheck`, `npm test`, `npm run test:stories` y `npm run build` sin errores
- [ ] Captura si cambia algo visual
- [ ] Sin `.env`, claves ni archivos generados (`dist`, `storybook-static`, `node_modules`)
