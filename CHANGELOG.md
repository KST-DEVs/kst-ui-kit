# Cambios

Todas las versiones del kit y lo que cambió en cada una.
Formato basado en [Keep a Changelog](https://keepachangelog.com/es-ES/1.1.0/) y [versionado semántico](https://semver.org/lang/es/).

## [Sin publicar]

## [1.0.0] - 2026-12-09

Primera versión estable. Cierra los sprints 1, 2 y 3 (HU-001 a HU-026).

### Agregado

- **Publicación** (HU-020): workflow para publicar en GitHub Packages al crear un tag `vX.Y.Z`, validando que coincida con `package.json` y que exista la sección en el CHANGELOG.

#### Sprint 1 (HU-001 a HU-010)
- **Base del kit** (HU-001, HU-002): proyecto con React, TypeScript, Tailwind y Storybook; CI con lint, tipos, pruebas y build.
- **Estructura base** (HU-003): `AppLayout` con menú lateral, barra superior, menú de usuario y notificaciones.
- **Bienvenida** (HU-004): `SplashScreen`.
- **Inicio de sesión** (HU-005): `LoginPage`.
- **Portal** (HU-006): `PortalPage` con tarjetas para abrir otros sistemas.
- **Tabla de datos** (HU-007): `DataTablePage` con búsqueda, filtros y páginas.
- **Notificaciones** (HU-008): `NotificationsPage` y menú de notificaciones.
- **Mensajes emergentes** (HU-009): `Toast`.
- **Aviso de carga** (HU-010): `Spinner`, `Skeleton` y estados de carga.

#### Sprint 2 (HU-011 a HU-018)
- **Mensaje importante** (HU-011): `Alert`.
- **Más opciones al pasar el mouse** (HU-012): `Tooltip` y `Popover`.
- **Menú de opciones** (HU-013): `DropdownMenu` y `ContextMenu`.
- **Gestionar usuarios** (HU-014): `UsersPage`.
- **Roles y permisos** (HU-015): roles con permisos y acciones especiales.
- **Nuevo registro** (HU-016): `RecordModal` y formularios.
- **Recuperar contraseña** (HU-017): `RecoverPasswordPage`.
- **Configuración de notificaciones** (HU-018): `SoundSettings` y preferencias de sonido.

#### Sprint 3 (HU-019 a HU-026)
- **Imprimir un comprobante** (HU-019): `Receipt` (A4 / ticket 80mm) y `PrintPreview` para imprimir.
- **Sacar la tabla en archivo** (HU-023): exportación de la tabla a Excel o PDF.
- **Íconos de redes sociales** (HU-021): `SocialIcon` con marcas de Simple Icons.
- **Carga diferida** (HU-022): `LazyImage` y `LazySection`.
- **Tablas con muchos datos** (HU-024): rendimiento de búsqueda/orden en tablas grandes.
- **Barra de carga** (HU-025): `ProgressBar`.
- **Quitar carga diferida** (HU-026): control de carga diferida en `LazyImage`/`LazySection`.

### Cambiado

- El paquete se publica como `@kst-devs/ui-kit` en GitHub Packages.

[Sin publicar]: https://github.com/KST-DEVs/kst-ui-kit/compare/v1.0.0...HEAD
[1.0.0]: https://github.com/KST-DEVs/kst-ui-kit/releases/tag/v1.0.0
