# Reglas de diseño — KST UI Kit

Reglas que se cumplen en todos los componentes y proyectos de KST-DEVs.

## 1. Logos

- **El logo va solo, como imagen.** Nunca se escribe el nombre de la marca en texto al lado, arriba o debajo del logo.
- Si la marca necesita el nombre visible, ese nombre **ya debe venir dentro del archivo del logo** (PNG/SVG).
- El nombre en texto solo se usa donde no hay logo: `alt` de la imagen, copyright del footer, títulos de página.

```tsx
// ✅ Bien
<img src={logo} alt="KST-DEVs" />

// ❌ Mal
<img src={logo} alt="" /> <span>KST-DEVs</span>
```

## 2. Nunca dos logos visibles a la vez

- Si el contenido ya muestra el logo (por ejemplo, el logo grande del hero), **la barra superior no lo muestra**.
- El logo de la barra aparece **solo cuando el logo del contenido ya salió de la vista** al hacer scroll, y desaparece cuando vuelve a verse.
- Si la página no tiene logo en el contenido, el logo de la barra se muestra normal.

## 3. Cada sección calza exacta en la pantalla

- Al navegar a una sección desde el menú, **debe verse completa y sola**: sin pedazos de la sección siguiente ni espacios en blanco abajo.
- Cada sección ocupa como mínimo **el alto de la pantalla menos la barra superior** (`min-h-[calc(100vh-5rem)]`) y su contenido va **centrado verticalmente**.
- Si el contenido es más alto que la pantalla, la sección crece; nunca se corta.

## 4. Pantallas vacías (EmptyState)

- Nunca mostrar solo "Vacío" o "No hay datos". Siempre: **título claro + motivo + una acción**.
- El mensaje cambia según la causa: **primera vez** (crear), **sin resultados** (limpiar búsqueda), **sin conexión** (reintentar), **error** (volver a intentar), **sin permiso** (volver).
- Nunca un callejón sin salida: siempre hay un botón para seguir.

## 5. Carga con Skeleton

- Mientras llegan los datos se muestran **cajas grises con la forma del contenido** (Skeleton), no una pantalla en blanco.
- Cada caja **imita un elemento real y tiene su mismo tamaño** (círculo = avatar, línea = texto, píldora = etiqueta), así la página **no salta** cuando llegan los datos.
- Animación por defecto: **brillo** (shimmer). Si el usuario pidió reducir movimiento, sin animación.

## 6. Tooltips

- **Todo botón que es solo un ícono lleva Tooltip** (nunca el `title` del navegador): dice qué hace y, si existe, su atajo.
- Texto corto, una línea. **Nada esencial dentro**: en el celular no hay "pasar el mouse".
- Debe aparecer también con teclado (Tab), cerrarse con Esc y estar enlazado con `aria-describedby` (el componente `Tooltip` ya lo hace).
- En botones deshabilitados, el tooltip va en un contenedor y explica **por qué** no se puede pulsar.

## 7. Carga diferida (lazy loading)

- Las imágenes y secciones pesadas **se cargan solo cuando están por verse** (`LazyImage`, `LazySection`, `useInView`).
- Siempre **se reserva el espacio** (proporción o alto mínimo) para que la página no salte cuando llega la imagen.
- Mientras carga, se muestra el **skeleton** (regla 5).

## 8. Mensajes de resultado siempre como toast (abajo a la derecha)

- Las confirmaciones y resultados ("✓ Cambios guardados", "Registro eliminado", "Subida completa", errores) **siempre se muestran como toast en la esquina inferior derecha**, igual que después de un modal.
- **Nunca** como texto suelto al lado del botón o debajo del formulario.
- Se usa `useToast()`: `toast({ type: "success", title: "Cambios guardados" })`.

## 9. "Eliminar" es el estándar (aunque por dentro se desactive)

- En pantalla **siempre se dice "Eliminar"** (botón, tooltip, modal y toast), para no confundir a los usuarios.
- **Internamente no se borra**: se hace **borrado lógico** (`eliminado: true` / `activo: false`) y el registro deja de mostrarse.
- Siempre con **confirmación** (modal) y **Deshacer** en el toast.

## 10. Desplegables propios, nunca los del navegador

- **Prohibido el `<select>` nativo**: el navegador lo pinta con su propio estilo (azul/blanco) y rompe el tema oscuro.
- Siempre se usa `Select` / `SelectField` del kit: panel oscuro, opción resaltada en gris, la elegida en **rojo con ✓**.
- Debe funcionar con teclado: ↑ ↓, Enter, Esc y letras para saltar.
