# Comandos del día a día (Windows y Linux)

Guía para copiar y pegar, pensada también para **agentes de IA** que ejecutan comandos por el equipo.
Reglas y explicación del flujo: [`flujo-de-trabajo.md`](flujo-de-trabajo.md).

> Reemplaza solo lo que está entre `< >`: `<N>` es el número del PR, `<HU>` el número de la HU, `<rama>` el nombre de la rama.

## Carpeta del repo (siempre la misma)

Todos usamos la misma estructura, así los comandos sirven para cualquiera:

| | Windows (CMD) | Linux / macOS (bash) |
|---|---|---|
| Carpeta | `%USERPROFILE%\Desktop\KST-DEVs\kst-ui-kit` | `~/Desktop/KST-DEVs/kst-ui-kit` |
| Primera línea de **todo** bloque | `cd /d "%USERPROFILE%\Desktop\KST-DEVs\kst-ui-kit" && ^` | `cd ~/Desktop/KST-DEVs/kst-ui-kit && \` |

> `%USERPROFILE%` (Windows) y `~` (Linux) apuntan a la carpeta de cada usuario, por ejemplo `C:\Users\KST`.
> Para otro repo, cambia solo el final: `...\KST-DEVs\kst-docs-kit`, `...\KST-DEVs\.github`.

## Reglas para ejecutar comandos

| Regla | Por qué |
|-------|---------|
| **Todo bloque empieza con `cd` a la carpeta del repo** | El agente (o la consola) puede estar en otra carpeta; sin el `cd`, `git` y `gh` trabajan sobre el repo equivocado |
| Encadenar con `&&` | Si un paso falla, **no** se ejecutan los siguientes (no se fusiona nada roto) |
| Una sola línea en `--body "…"` | En CMD (Windows) las comillas en varias líneas cortan el comando |
| `gh pr checks <N>` siempre **con número** | Sin número busca el PR de la rama actual; en `main` no encuentra ninguno |
| Esperar unos segundos tras `push` antes de `gh pr checks` | Si no, responde *no checks reported* y no espera |
| Nunca `git push` a `main` | Todo entra por PR |
| Nunca `git add -A` en el repo del proyecto | Agrega archivos generados; nombra las carpetas o archivos |
| **Ninguna IA como autor ni coautor**: sin `Co-authored-by` del agente ni `Generated with …` en commits y PR | El squash lo copia a `main` y la IA sale en *Contributors*; ver `agentes-ia.md` |

| | Windows (CMD) | Linux / macOS (bash) |
|---|---|---|
| Encadenar | `&&` | `&&` |
| Seguir en la línea de abajo | `^` al final | `\` al final |
| Ir a la carpeta | `cd /d "C:\ruta\al\repo"` | `cd ~/ruta/al/repo` |
| Borrar archivo | `del archivo` | `rm archivo` |
| Borrar carpeta | `rmdir /s /q carpeta` | `rm -rf carpeta` |

---

## 1. Antes de empezar: traer lo último

**Windows**
```cmd
cd /d "%USERPROFILE%\Desktop\KST-DEVs\kst-ui-kit" && ^
git checkout main && ^
git pull
```

**Linux**
```bash
cd ~/Desktop/KST-DEVs/kst-ui-kit && \
git checkout main && \
git pull
```

## 2. Trabajar una HU y abrir el PR

**Windows**
```cmd
cd /d "%USERPROFILE%\Desktop\KST-DEVs\kst-ui-kit" && ^
git checkout main && ^
git pull && ^
git checkout -b feat/hu-<HU>-descripcion-corta
```
```cmd
cd /d "%USERPROFILE%\Desktop\KST-DEVs\kst-ui-kit" && ^
git add src docs/01-BACKLOG/HU && ^
git commit -m "feat: what it does (HU-<HU>)" && ^
git push -u origin feat/hu-<HU>-descripcion-corta && ^
gh pr create --base main --title "HU-<HU> · Qué hace" --body "Closes #<issue>" && ^
git checkout main
```

**Linux**
```bash
cd ~/Desktop/KST-DEVs/kst-ui-kit && \
git checkout main && \
git pull && \
git checkout -b feat/hu-<HU>-descripcion-corta
```
```bash
cd ~/Desktop/KST-DEVs/kst-ui-kit && \
git add src docs/01-BACKLOG/HU && \
git commit -m "feat: what it does (HU-<HU>)" && \
git push -u origin feat/hu-<HU>-descripcion-corta && \
gh pr create --base main --title "HU-<HU> · Qué hace" --body "Closes #<issue>" && \
git checkout main
```

> Varias HU en un PR: `--body "Closes #4, closes #5, closes #6"` (todo en una línea).
> El número de `#<issue>` es el de la Issue en GitHub, no el de la HU (ej. HU-011 → #12). Lo ves en el tablero o en `03-EQUIPO/reparto.md`.

## 3. Antes de subir: revisar en tu máquina

Lo mismo que corre la revisión automática.

**Windows**
```cmd
cd /d "%USERPROFILE%\Desktop\KST-DEVs\kst-ui-kit" && ^
npm run lint && npm run typecheck && npm test && npm run test:stories && npm run build
```

**Linux**
```bash
cd ~/Desktop/KST-DEVs/kst-ui-kit && \
npm run lint && npm run typecheck && npm test && npm run test:stories && npm run build
```

> `npm run test:stories` necesita los navegadores de pruebas una sola vez: `npx playwright install chromium firefox webkit` (o `npx playwright install --with-deps chromium firefox webkit` en Linux si faltan librerías del sistema)

## 4. Corregir un PR (te pidieron cambios)

Se corrige en la **misma rama**; el PR se actualiza solo.

**Windows**
```cmd
cd /d "%USERPROFILE%\Desktop\KST-DEVs\kst-ui-kit" && ^
git checkout <rama> && ^
git pull && ^
git add src docs/01-BACKLOG/HU && ^
git commit -m "fix: what was fixed (HU-<HU>)" && ^
git push && ^
git checkout main
```

**Linux**
```bash
cd ~/Desktop/KST-DEVs/kst-ui-kit && \
git checkout <rama> && \
git pull && \
git add src docs/01-BACKLOG/HU && \
git commit -m "fix: what was fixed (HU-<HU>)" && \
git push && \
git checkout main
```

## 5. Traer los cambios de `main` a tu rama (conflictos)

**Windows**
```cmd
cd /d "%USERPROFILE%\Desktop\KST-DEVs\kst-ui-kit" && ^
git checkout <rama> && ^
git pull && ^
git merge origin/main
```

**Linux**
```bash
cd ~/Desktop/KST-DEVs/kst-ui-kit && \
git checkout <rama> && \
git pull && \
git merge origin/main
```

Si dice `CONFLICT`, arregla los archivos marcados con `<<<<<<<` y luego:

**Windows**
```cmd
cd /d "%USERPROFILE%\Desktop\KST-DEVs\kst-ui-kit" && ^
git add <archivo> && ^
git commit -m "merge: main into <rama>" && ^
git push
```

**Linux**
```bash
cd ~/Desktop/KST-DEVs/kst-ui-kit && \
git add <archivo> && \
git commit -m "merge: main into <rama>" && \
git push
```

## 6. Revisar un PR (Owner)

Trae el PR a una rama local `pr-<N>` **sin tocar tus archivos**.

**Windows**
```cmd
cd /d "%USERPROFILE%\Desktop\KST-DEVs\kst-ui-kit" && ^
git fetch origin pull/<N>/head:pr-<N> --force && ^
gh pr view <N> --json title,body,author && ^
git diff --stat main...pr-<N>
```

**Linux**
```bash
cd ~/Desktop/KST-DEVs/kst-ui-kit && \
git fetch origin pull/<N>/head:pr-<N> --force && \
gh pr view <N> --json title,body,author && \
git diff --stat main...pr-<N>
```

Pedir cambios o aprobar (una sola línea en `--body`):

**Windows**
```cmd
cd /d "%USERPROFILE%\Desktop\KST-DEVs\kst-ui-kit" && ^
gh pr review <N> --request-changes --body "Falta: 1) ... 2) ..."
```
```cmd
cd /d "%USERPROFILE%\Desktop\KST-DEVs\kst-ui-kit" && ^
gh pr review <N> --approve --body "Criterios, tipos, pruebas, lint y build OK."
```

**Linux**
```bash
cd ~/Desktop/KST-DEVs/kst-ui-kit && \
gh pr review <N> --request-changes --body "Falta: 1) ... 2) ..."
```
```bash
cd ~/Desktop/KST-DEVs/kst-ui-kit && \
gh pr review <N> --approve --body "Criterios, tipos, pruebas, lint y build OK."
```

## 7. Fusionar un PR aprobado

Solo fusiona si la revisión automática sale ✓ (`&&` lo garantiza).

> ⚠️ Un check **cancelado** cuenta como “no fallido” y el merge sigue. Si cancelaste el CI, relánzalo antes (ver `configurar-repo.md` §6).

**Windows**
```cmd
cd /d "%USERPROFILE%\Desktop\KST-DEVs\kst-ui-kit" && ^
gh pr checks <N> --watch && ^
gh pr merge <N> --squash --delete-branch && ^
git checkout main && ^
git pull
```

**Linux**
```bash
cd ~/Desktop/KST-DEVs/kst-ui-kit && \
gh pr checks <N> --watch && \
gh pr merge <N> --squash --delete-branch && \
git checkout main && \
git pull
```

## 8. Limpieza

Borrar las ramas locales de revisión (`pr-<N>`) y las ramas ya fusionadas:

**Windows**
```cmd
cd /d "%USERPROFILE%\Desktop\KST-DEVs\kst-ui-kit" && ^
git checkout main && ^
git branch -D pr-<N> && ^
git fetch --prune
```

**Linux**
```bash
cd ~/Desktop/KST-DEVs/kst-ui-kit && \
git checkout main && \
git branch -D pr-<N> && \
git fetch --prune
```

## 9. Ver el estado

**Windows**
```cmd
cd /d "%USERPROFILE%\Desktop\KST-DEVs\kst-ui-kit" && ^
gh pr list && ^
gh issue list --assignee @me && ^
gh run list --limit 3
```

**Linux**
```bash
cd ~/Desktop/KST-DEVs/kst-ui-kit && \
gh pr list && \
gh issue list --assignee @me && \
gh run list --limit 3
```

| Comando | Muestra |
|---------|---------|
| `gh pr list` | PR abiertos |
| `gh issue list --assignee @me` | Mis HU abiertas |
| `gh run list --limit 3` | Últimas revisiones automáticas |

> Sin el `cd`, `gh` busca en el repo de la carpeta actual (o en ninguno). Alternativa: agregar `--repo KST-DEVs/<repo>`.
