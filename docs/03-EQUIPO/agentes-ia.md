# Ninguna IA como autor ni contribuidor (regla estricta)

> 🚫 **Ninguna IA aparece en nuestros repos**: ni como autor, ni como coautor, ni en **Contributors**.
> Vale para **todos** los repos de KST-DEVs (**públicos y privados**) y para **todos** los agentes (Claude, opencode, Copilot, ChatGPT, Gemini, Cursor…).

**Por qué:** los repos son la vitrina del equipo para el CV, y **hoy los reclutadores ven mal** que una IA figure como contribuidor (piensan que "lo hizo la IA").
Usar IA como herramienta está permitido; **que aparezca, no**. Si una IA llega a `main`, sale en *Contributors* y quitarla obliga a reescribir `main`.

## Prohibido

| En | Prohibido |
|---|---|
| Mensaje de commit | `Co-authored-by: <agente>` (Claude, opencode, Copilot…) |
| Mensaje de commit | `Generated with …`, `🤖 …` o cualquier mención al agente como autor |
| Descripción del PR | `Generated with …` / `🤖 Generated with …` |
| Autor del commit (`git config user.name/email`) | Un agente. El autor es **siempre** el dev |

GitHub copia los `Co-authored-by` al hacer el squash: por eso basta **una** línea para que el agente salga en *Contributors*.

## 1. Configurar el agente (una vez por máquina)

**Claude Code:** en `~/.claude/settings.json` (Windows: `%USERPROFILE%\.claude\settings.json`):
```json
{
  "attribution": { "commit": "", "pr": "" },
  "includeCoAuthoredBy": false
}
```

**Cualquier agente:** al pedirle un commit o PR, recordarle: *"sin Co-authored-by ni Generated with"*.

## 2. Comprobar antes de subir (obligatorio)

Debe responder **0**. Si sale otro número, **no hagas `push`**: corrige con el paso 3.

**Windows**
```cmd
cd /d "%USERPROFILE%\Desktop\KST-DEVs\NOMBRE-DEL-REPO" && ^
git log origin/main..HEAD --format=%B | find /c /i "co-authored-by"
```
**Linux**
```bash
cd "$(xdg-user-dir DESKTOP)/KST-DEVs/NOMBRE-DEL-REPO" && \
git log origin/main..HEAD --format=%B | grep -ci "co-authored-by\|generated with"
```

Antes de crear el PR, revisa también que la descripción no lleve `Generated with`.

## 3. Si se coló

| Dónde | Qué hacer |
|---|---|
| Último commit, **sin subir** | `git commit --amend` y borra la línea |
| Varios commits, **sin subir** | `git reset --soft origin/main` y un solo `git commit -m "…"` limpio |
| Ya **subido a tu rama** (PR abierto) | Lo de arriba y `git push --force-with-lease` **a tu rama** (nunca a `main`) |
| En la **descripción del PR** | Edítala en GitHub y borra la línea **antes** de fusionar |
| Ya en **`main`** | Avisar al Owner. No intentes arreglarlo tú |

## 4. Check automático «Autoría sin IA»

Este repo lo lleva en `.github/workflows/autoria.yml`.
En cada PR revisa **todos los commits** y **la descripción**: si encuentra firma de IA, el check sale en **rojo** y dice qué línea quitar.

## 5. Revisión del Owner

El Owner **no fusiona** un PR con el check *Autoría sin IA* en rojo ni con firma de IA en commits o descripción: pide cambios con el enlace a este archivo.
