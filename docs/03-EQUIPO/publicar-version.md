# Publicar una versión del kit

El kit se publica en **GitHub Packages** como `@kst-devs/ui-kit`.
Publicar = subir un tag `vX.Y.Z`. El workflow `.github/workflows/publish.yml` hace el resto: revisa, compila, publica y crea el Release.

## Qué número poner (versionado semántico)

```
  1 . 4 . 2
  │   │   └─ PARCHE  → se arregló algo, nada cambia para quien lo usa
  │   └───── MENOR   → algo nuevo (componente, prop, tema) y lo de antes sigue igual
  └───────── MAYOR   → se rompe algo: hay que cambiar código en los proyectos que lo usan
```

| Cambio | Ejemplo | Versión |
|---|---|---|
| Arreglo | El Toast no se cerraba | 1.0.0 → 1.0.1 |
| Nuevo | Componente `Tabs` | 1.0.1 → 1.1.0 |
| Rompe | Una prop cambia de nombre | 1.4.2 → 2.0.0 |

## Paso 1 · Preparar la versión (por PR)

1. En `CHANGELOG.md`, pasar lo de `## [Sin publicar]` a una sección nueva `## [X.Y.Z] - AAAA-MM-DD` y actualizar los enlaces del final.
2. Cambiar la versión (actualiza `package.json` y `package-lock.json`):

Linux (bash):

```bash
cd ~/Escritorio/kst-ui-kit && \
git checkout main && \
git pull && \
git checkout -b release/v1.0.1 && \
npm version 1.0.1 --no-git-tag-version && \
git add package.json package-lock.json CHANGELOG.md && \
git commit -m "chore: release v1.0.1" && \
git push -u origin release/v1.0.1 && \
gh pr create --base main --title "Versión 1.0.1" --body "Cambios en CHANGELOG.md"
```

## Paso 2 · Publicar (después del merge)

Solo el Owner. El tag tiene que ser igual a la versión del `package.json` o el workflow se detiene.

Linux (bash):

```bash
cd ~/Escritorio/kst-ui-kit && \
git checkout main && \
git pull && \
git tag v1.0.0 && \
git push origin v1.0.0 && \
sleep 15 && \
gh run list --workflow publish.yml --limit 1
```

Al terminar aparecen el paquete en **Packages** y la versión en **Releases** del repo.

## Probar la instalación en un proyecto vacío

Después de que el workflow termine en verde:

```bash
mkdir /tmp/prueba-kst-ui-kit && cd /tmp/prueba-kst-ui-kit && \
npm init -y && \
printf "@kst-devs:registry=https://npm.pkg.github.com\n//npm.pkg.github.com/:_authToken=TU_TOKEN\n" > .npmrc && \
npm install @kst-devs/ui-kit@1.0.0 react react-dom
```

Verificar que instala y que el paquete existe:

```bash
node -e "require('fs').accessSync('node_modules/@kst-devs/ui-kit/dist/kst-ui-kit.js'); console.log('ok')"
```

> Requiere un token de GitHub con permiso `read:packages` (reemplaza `TU_TOKEN`). Borra `/tmp/prueba-kst-ui-kit` al terminar.

## Instalar el kit en otro proyecto

Ver la sección **Instalar** del `README.md`.
