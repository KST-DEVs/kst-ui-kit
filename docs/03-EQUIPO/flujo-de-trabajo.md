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
git checkout -b feat/hu-011-command-palette
```

| Tipo | Nombre de rama |
|------|----------------|
| Funcionalidad | `feat/hu-011-descripcion-corta` |
| Varias HU | `feat/hu-003-004-descripcion-corta` |
| Corrección | `fix/hu-011-descripcion-corta` |
| Documentación | `docs/descripcion-corta` |
| CI / scripts | `ci/descripcion-corta` |

Una rama = una HU (o varias HU pequeñas del mismo tema).

## 3. Commits

Mensaje corto, en inglés, con el tipo al inicio y las HU al final entre paréntesis:

| Caso | Mensaje |
|------|---------|
| Una HU | `feat: command palette with Ctrl+K (HU-011)` |
| Varias HU | `feat: base components, windows and messages (HU-003, HU-004)` |
| Corrección | `fix: menu closes when clicking inside (HU-009)` |
| Sin HU | `docs: team workflow` · `ci: run lint on PR` |

> 🚫 **Ninguna IA como autor ni contribuidor** (repos públicos y privados): nada de `Co-authored-by: <agente>` ni `Generated with …` en commits ni en el PR.
> El check **Autoría sin IA** lo bloquea. Regla completa: [`agentes-ia.md`](agentes-ia.md).


```cmd
cd /d "%USERPROFILE%\Desktop\KST-DEVs\kst-ui-kit" && ^
git add src && ^
git commit -m "feat: command palette with Ctrl+K (HU-011)" && ^
git push -u origin feat/hu-011-command-palette
```

## 4. Abre el PR con `Closes #N` ⚠️

### Título del PR (en español)

Formato: **`HU-XXX · Qué hace`**. Las HU van primero, separadas por coma.

| Caso | Título |
|------|--------|
| Una HU | `HU-009 · Menús desplegables y de clic derecho` |
| Varias HU | `HU-003, HU-004 · Componentes base, ventanas y mensajes` |
| Sin HU | `Docs · Flujo de trabajo` · `CI · Revisión automática` · `Fix · Cierre del Popover` |

| ❌ Evitar | Por qué |
|-----------|---------|
| `feat(menu): menús desplegables (HU-009)` | La HU queda al final y no se ve en la lista |
| `feat: HU-003,004,008,009,010 sprint 1` | No dice qué hace y los números se mezclan |


**Obligatorio:** en la descripción del PR, una línea `Closes #N` **por cada HU** que cumple.
Así GitHub **cierra la Issue sola** al fusionar el PR a `main`.

```cmd
cd /d "%USERPROFILE%\Desktop\KST-DEVs\kst-ui-kit" && ^
gh pr create --base main --title "HU-011 · Búsqueda rápida con Ctrl+K" --body "Closes #12"
```

> `#12` es el número de la **Issue**, no el de la HU (HU-011 → #12). Lo ves en `reparto.md`.

Si el PR cumple varias HU, **todas en una sola línea**, cada número con su `closes`:

```cmd
cd /d "%USERPROFILE%\Desktop\KST-DEVs\kst-ui-kit" && ^
gh pr create --base main --title "HU-003, HU-004 · Componentes base, ventanas y mensajes" --body "Closes #4, closes #5"
```

> ⚠️ En CMD (Windows) **no** escribas el texto en varias líneas dentro de las comillas:
> CMD corta el comando en el primer salto de línea y solo se guarda `Closes #4`.

| ✅ Correcto | ❌ Incorrecto |
|------------|--------------|
| `Closes #4` | `HU-003` (no cierra nada) |
| `Closes #4, closes #5` | `Closes #4, #5` (solo cierra la #4) |
| En la **descripción** del PR | Solo en el título o en el commit |

¿Se te olvidó? Edita la descripción **antes** del merge (una sola línea):

```cmd
cd /d "%USERPROFILE%\Desktop\KST-DEVs\kst-ui-kit" && ^
gh pr edit 31 --body "Closes #4, closes #5"
```

¿Ya se fusionó sin `closes`? Ciérralas a mano, **una por comando**:

```cmd
cd /d "%USERPROFILE%\Desktop\KST-DEVs\kst-ui-kit" && ^
gh issue close 4 && ^
gh issue close 5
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

## 6. Revisión del Owner

- Solo el **Owner** revisa y fusiona. Deja **Approve** o **Request changes**.
- Si piden cambios: corrige en la misma rama y haz `push`.
- El Dev nunca fusiona ni aprueba su propio PR.
- **No se fusiona** un PR con firma de IA o con el check *Autoría sin IA* en rojo ([`agentes-ia.md`](agentes-ia.md)).
- Los PR del Owner se fusionan sin aprobación (el ruleset pide 0).

### Cómo revisar (web)

1. En el PR: **Files changed** → **Submit review** (botón verde arriba a la derecha).
2. Elige **Approve** (todo bien) o **Request changes** (falta algo), escribe el comentario y pulsa **Submit review**.
   - Comando equivalente: `comandos.md`, paso 6.
3. **Request changes bloquea el merge** hasta que el Owner apruebe. GitHub **no** lo quita solo aunque el Dev corrija: hay que volver a revisar y dar **Approve**.

**El comentario** (corto, uno por punto):
- **Dónde:** archivo y línea (`src/…/X.tsx:59`).
- **Qué falla:** el error o el criterio de la HU que no se cumple.
- **Cómo arreglarlo:** la línea o el cambio propuesto.
- Termina con: *"Luego haz push y vuelve a pedir revisión."*

**El Dev**, al recibirlo: corrige en la misma rama (`comandos.md`, paso 4), `push` y **Re-request review** (🔄 junto al nombre del Owner en *Reviewers*).

### Antes de aprobar

- Checks en verde: CI, CodeQL y *Autoría sin IA*.
- Si el CI falla, abre el log (*Details*):
  - **Falla el código** (prueba, lint, tipos) → Request changes con el archivo y la línea.
  - **Falla GitHub** (no instala navegadores, *timeout*, red) → no es culpa del Dev: **Re-run failed jobs** o `gh run rerun <ID> --failed`.
- *This branch is out-of-date* → botón **Update branch** (abajo, junto al merge): trae `main` a la rama y el CI vuelve a correr.

> En repos **privados** (plan Free) GitHub no lo bloquea, pero **no se hace**: fusionar es tarea del Owner. Cuando las ganancias lo permitan pasaremos a un plan de pago que sí lo bloquea.

## 7. Merge

> ⚠️ Antes de **Confirm squash and merge**: **borra toda línea `Co-authored-by:`** del cuadro *Extended description*, y deja el título como viene (`HU-0XX · … (#N)`).
> Aparece cuando otra persona hizo commits en la rama (p. ej. el Owner pulsó **Update branch**). Si se queda, esa persona sale como coautora de la HU de otro, y si es una IA, sale en *Contributors*.
> Para evitarlo: que **cada Dev actualice su propia rama** (`comandos.md`, paso 5). El Owner solo usa **Update branch** si el Dev no puede, y entonces borra la línea al fusionar.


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
- [ ] Sin firma de IA en commits ni en el PR (check *Autoría sin IA* en verde)
