# Estado del proyecto Aguafy (Reactafy + aguafy-core)

Última actualización: 2026-12-18

Este documento resume dónde está el proyecto: qué está hecho, qué hay en cada
entorno, qué falta para el lanzamiento y qué se ha descartado. El detalle de
cada tema está en los documentos enlazados al final.

## 1. Las piezas y los entornos

| Pieza | Repo | Pruebas | Producción |
|---|---|---|---|
| Tienda (Next.js) | `reactafy` (`nextjs/`) | `aguafy.mx`, con contraseña (Basic Auth) | Todavía no. El día del lanzamiento ocupará `aguafy.com` |
| Portal de cotizaciones (Next.js, mismo repo, `NEXT_PUBLIC_STOREFRONT_MODE=quotes`) | `reactafy` | `cotizaciones.aguafy.com`, conectado a `shop.aguafy.mx` | Pendiente de conectar al WP de producción |
| WordPress + plugin propio | `aguafy-core` | `shop.aguafy.mx` | `aguafy.com` (pasará a `shop.aguafy.com` el día del lanzamiento) |

- Un push a `main` de `reactafy` publica `aguafy.mx` solo (Hostinger construye la rama `main`).
- El plugin se despliega con `deploy.sh` (ver [`docs/despliegue.md`](despliegue.md)).
- `staging.aguafy.com` se conserva para el futuro, pero hoy no tiene base de datos: habría que recrearla desde la copia antes de usarla.

## 2. Rediseño: hecho

Se hizo pantalla por pantalla, de lo general a lo particular, primero en móvil y después en escritorio.

| Bloque | Estado |
|---|---|
| 1. Base visual (tokens, botones, campos, tarjetas, página `/muestra`) | Hecho |
| 2. Cabecera, pie, menú, panel de marcas, contacto flotante | Hecho |
| 3. Home (banner, carruseles, "Hola, …", Repetir pedido, Tus habituales) | Hecho |
| 4. Tienda (rejilla, filtros, Cargar más, orden por precio) | Hecho |
| 5. Ficha de producto (como el Figma D3 en escritorio) | Hecho |
| 6. Carrito (panel lateral, no página) | Hecho |
| 7. Login y registro | Hecho. 7b (acceso con Google) programado |
| 8. Zona de usuario (Mi cuenta, 4 secciones como el Figma) | Hecho |
| 9. Estados y secundarias (404, errores, vacíos, Pedido recibido) | Hecho |
| Versión escritorio (≥ 992 px, contenido a 1200 px) | Hecho |
| Buscador de texto | Hecho |

Mejoras transversales ya hechas y publicadas en pruebas (diciembre):

- **Accesibilidad WCAG 2.2 AA**: acento `#0068c4`, paneles modales con el resto de la página inerte, bordes de 3:1, "Saltar al contenido", `lang="es-MX"`.
- **Navegación**: ruta (breadcrumb) sin "Inicio", "Volver a…" solo desde listados, atrás cierra paneles, "Cargar más" se conserva al volver.
- **Carruseles** de la home ajustados a 1200 px en escritorio.
- **Rendimiento**: medido en `aguafy.mx`, 99-100 en Lighthouse móvil, LCP móvil 1,6-2,0 s. Páginas fijas (404, FAQ, Contacto…) ya son estáticas; fotos principales con prioridad alta.
- **Seguridad**: cookies `__Host-`, guardia del token JWT en producción, límites de intentos en login y registro, e2e que nunca apunta a la tienda real.

## 3. Pendiente ahora mismo

- **Subir `8f7cd72`** a `aguafy.mx`: prioridad alta en las fotos de las dos primeras tarjetas de la tienda. Commit hecho, a la espera del OK.
- **Portal de cotizaciones**: decidir si se quita la contraseña de demo (Basic Auth) solo en la app del portal, que ya exige Google + WordPress.
- **Acceso con Google en la tienda**: falta crear el client en Google Cloud, poner las variables en Hostinger y probar.
- **Plugin**: `1b90c8c` (lista de cotizaciones en wp-admin) está en `main` y sin desplegar.
- **Factura**: confirmar con un pedido de prueba desde Reactafy que "Necesito factura" llega al pedido, y que el IVA del precio pagado y el de las tarjetas usan el mismo criterio.

## 4. Lanzamiento (día D)

Plan completo en el documento "Salida a producción de Reactafy". Resumen:

1. WordPress pasa de `aguafy.com` a `shop.aguafy.com` (URLs del sitio, search-replace, Nextend).
2. La app de Next de producción ocupa `aguafy.com`, **sin** las variables `DEMO_*` (sin contraseña).
3. En `wp-config` de producción: `REACTAFY_SERVER_SECRET` y, solo ese día, `REACTAFY_FRONTEND_URL=https://aguafy.com`.
4. El frontend viejo de `shop.aguafy.com` redirige a `aguafy.com`, salvo checkout, wp-admin, wp-json y Mi cuenta.
5. Redirect URI de Google para `aguafy.com`.
6. Migración de datos fiscales ACF → campos del checkout, justo antes del cambio.
7. Redirecciones SEO de las URLs antiguas.
8. Compra real de prueba con Openpay.

Ya hecho en producción: plugin con la API (dormida hasta que tenga el secreto), guardia JWT, depuración apagada, datos de Woo (nombres, envase, Top ventas, cross-sells), subdominio `shop.aguafy.com` con SSL.

Después del lanzamiento: quitar Bricks y activar ACF como plugin independiente (ACF viene dentro de Bricks y la API lo usa).

## 5. Descartado o aplazado

- **Brotli**: en Hostinger el HTML con brotli pesa el doble que con gzip (108 KB frente a 56 KB), pero Hostinger no deja cambiarlo. Descartado (2026-12-18).
- **Caché de páginas completas** (precio de cliente en el navegador o `cacheComponents`): aplazado a después del lanzamiento. Next genera cada página en 30-70 ms; el tiempo restante es de red.
- **CDN en `BYPASS`** en pruebas: lo causa la cabecera de la contraseña de demo. Sin ella sale `HIT`; en producción no hay que tocar nada.
- "Avisarme cuando vuelva a haber stock": no se hace.
- Página de Ofertas y su carrusel: ocultos hasta que exista la página.

## 6. Más detalle

- [`docs/despliegue.md`](despliegue.md): cómo se despliega cada pieza.
- [`docs/Aguafy móvil · Especificación para implementar.md`](./): especificación del diseño (manda sobre el Figma).
- Figma "Aguafy v3 UX": wireframes móvil y escritorio, y páginas "Diseño actual".
- Documentos de trabajo en Claude (privados de Pablo): salida a producción, rendimiento, accesibilidad, portal de cotizaciones.
