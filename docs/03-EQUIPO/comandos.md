# Comandos del día a día (Windows y Linux)

Guía para copiar y pegar los comandos del día a día.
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
| **Todo bloque empieza con `cd` a la carpeta del repo** | La consola puede estar en otra carpeta; sin el `cd`, `git` y `gh` trabajan sobre el repo equivocado |
| Encadenar con `&&` | Si un paso falla, **no** se ejecutan los siguientes (no se fusiona nada roto) |
| Una sola línea en `--body "…"` | En CMD (Windows) las comillas en varias líneas cortan el comando |
| `gh pr checks <N>` siempre **con número** | Sin número busca el PR de la rama actual; en `main` no encuentra ninguno |
| Esperar unos segundos tras `push` antes de `gh pr checks` | Si no, responde *no checks reported* y no espera |
| Nunca `git push` a `main` | Todo entra por PR |
| Nunca `git add -A` en el repo del proyecto | Agrega archivos generados; nombra las carpetas o archivos |
| **Coautores solo del equipo** y sin líneas automáticas (`Generated with …`) en commits y PR | El squash los copia a `main`; el check *Autoría* lo revisa |