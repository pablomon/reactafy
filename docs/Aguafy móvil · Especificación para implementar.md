# Aguafy móvil · Especificación para implementar

Dec 4, 2026 · @pablo

## Cómo usar este documento

Este documento describe el estado **actual y definitivo** del diseño móvil de aguafy.com. Si algo contradice al informe de decisiones o a una versión antigua del prototipo, manda este documento y, después, el prototipo de Figma.

Fuentes:

- **Prototipo de Figma:** archivo "Aguafy v3 UX" (`At4RIPp08uJZf9Ktdyc55R`), página "Wireframe móvil". Cada pantalla está numerada (1 · Home, 2 · Listado…). Los estados extra están en los flujos "Estado · …". Es un wireframe en gris: no copies colores ni imágenes, solo estructura, orden, textos y comportamiento.
- **Informe de decisiones** ([enlace](https://claude.ai/artifact/EjgTrQfXZU6XodnwRLmjmv)): el porqué de cada decisión, numerada (nº 1 a 94). Es un registro histórico: hay decisiones sustituidas por otras posteriores. Consúltalo solo para entender un porqué, nunca como especificación.

Reglas para quien implemente:

1. El código va a producción. Antes de cambiar un archivo, explica el cambio completo y pide confirmación, una vez por archivo.
2. Nada de listas o configuración mantenidas a mano: los datos (marcas, categorías, tramos de precio, volúmenes) se deducen del catálogo de WooCommerce.
3. Prioriza soluciones existentes (WooCommerce, plugins ya instalados, ajustes nativos) antes que código nuevo.
4. El checkout de WooCommerce se toca lo mínimo.
5. Colores, tipografía final, imágenes e iconos los ponen los diseñadores. Respeta los tokens del apartado Sistema.

## Stack, alcance y principios

- **Negocio:** venta B2B de agua, bebidas y alimentos Heinz a hoteles, restaurantes y negocios en CDMX y Zona Metropolitana. Moneda MXN, español de México.
- **Stack actual:** WordPress + WooCommerce, plantillas con Bricks, precios por tramos y promociones con Advanced Dynamic Pricing (Algol+), caché LiteSpeed, plugin propio aguafy-core. Productos con variaciones (presentación y unidades por caja).
- **Futuro:** front en React sobre la API de WooCommerce, inicio de sesión con JWT (Google o correo y contraseña). El checkout sigue siendo el de WooCommerce.
- **Alcance de este documento:** móvil, 375 px de ancho de referencia. El escritorio se especifica aparte.

Principios que se repiten en todo el diseño:

- El precio que se muestra en grande es siempre el que se paga con la cantidad actual. Los descuentos por cantidad se explican con una frase corta.
- Comprar no exige cuenta: la cuenta se crea con el primer pedido.
- Las acciones principales siempre a mano: cabecera fija arriba; en ficha y carrito, barra fija abajo.
- Lo que se ve en una tarjeta se puede filtrar, y lo que no está en el catálogo no aparece.

## Sistema: tokens, tipografía y componentes

Todo el prototipo usa estas variables y estilos de Figma. En código deben ser variables CSS (o tokens) con los mismos nombres, para que los diseñadores cambien colores y fuentes en un solo sitio.

| Grupo | Tokens |
| --- | --- |
| Color | texto/principal · texto/secundario · texto/sobre-acento · borde · fondo/base · fondo/suave · acento |
| Espacio (px) | 4 · 8 · 12 · 16 · 20 · 24 · 32 · 48 (no usar otros valores) |
| Radio (px) | 8 · 12 · 22 · 24 |
| Márgenes | 16 px a izquierda y derecha en todas las pantallas |
| Zona táctil | mínimo 44 × 44 px en botones e iconos que se tocan |
| Zona segura | todo lo fijo abajo suma `env(safe-area-inset-bottom)` (34 px en iPhone) |

| Estilo de texto | Tamaño | Peso | Uso |
| --- | --- | --- | --- |
| Display | 28 | Bold | logo, cifras muy grandes |
| Título | 20 | Bold | título de página, precio en la barra fija |
| Subtítulo | 16 | Bold | títulos de sección, de paneles |
| Destacado | 14 | Bold | precios en tarjetas |
| Texto fuerte | 14 | Semi Bold | nombres, cabeceras de tabla |
| Texto | 14 | Regular | texto corriente |
| Etiqueta | 12 | Semi Bold | badges, enlaces pequeños |
| Pequeño | 12 | Regular | textos secundarios, rutas |
| Mínimo | 10 | Regular | "desde" y notas mínimas |

Componentes (en Figma, sección "6 · Componentes"):

- **Cabecera:** ≡ menú · logo · Cuenta · carrito (icono con el número de cajas como badge + importe).
- **Buscador:** campo redondeado "Buscar producto o marca". Al tocarlo abre la pantalla de búsqueda.
- **Chip:** estados Normal y Activo. Para departamentos, tipos y filtros rápidos.
- **Botón** principal y **Stepper** (− n +).
- **Mini tarjeta** (carruseles, 150 px de ancho) y **Tarjeta lista** (listados, a lo ancho). Ambas con estado Sin añadir ("+ Añadir") y En carrito (stepper). Anatomía de arriba abajo: imagen con badges arriba a la izquierda (máx. 2: uno relleno de promoción y otro con borde), nombre + formato, bloque de precio, un aviso resaltado opcional, botón o stepper abajo. Todas las tarjetas de una fila tienen la misma altura y el botón alineado.
- **Desplegable** (Características, Sobre la marca), **Filtros y ordenar** (dos botones a lo ancho), **Footer** (hueco reservado).
- **Icono caja:** sustituye a la foto cuando no hay imagen.

## Navegación global

- **Marquesina** (solo home): franja de 32 px con texto que se desplaza en horizontal: "CDMX y Zona Metropolitana con envío sin costo · Pedido mínimo $1,200 · WhatsApp 55 4240 6506". Debe poder pararse al tocarla (WCAG 2.2.2).
- **Cabecera fija:** siempre visible arriba al hacer scroll. En la home, la marquesina va fija junto con la cabecera.
- **Buscador y fila de departamentos:** debajo de la cabecera. Al bajar se esconden y al subir reaparecen (patrón Back Market). Debajo de ellos, en los listados, queda fija la franja "Filtros y ordenar".
- **Fila de departamentos:** Bebidas · Alimentos | Ofertas · Marcas ▾. El departamento actual va resaltado. Si no cabe, se desliza en horizontal.
  - Bebidas y Alimentos llevan a su listado.
  - **Ofertas:** desde la home, la ficha y las páginas generales lleva a la página Ofertas (todo junto). Dentro de un departamento o de una marca, **filtra** lo que estás viendo (por ejemplo, Bebidas en oferta), sin cambiar de página. Al volver a tocarlo se quita el filtro.
  - **Marcas ▾:** abre un panel desde arriba con las 23 marcas de la A a la Z, con scroll dentro del panel. Se cierra con ✕, tocando fuera o deslizando hacia arriba.
- **Menú ≡:** Cuenta (Iniciar sesión, o Hola, negocio · Mis pedidos · Repetir último pedido) · Departamentos (Bebidas ▾: Ver todas, Agua natural, Agua gasificada, Agua saborizada, Cerveza, Vino, Destilados; Alimentos; Ofertas; Marcas; Todos los productos) · Información (Preguntas frecuentes, Somos, Blog, Contacto) · WhatsApp y Llamar · Cerrar sesión.
- **Rutas (breadcrumb):** sin "Inicio". Solo se muestran si tienen dos niveles o más (por ejemplo, "Bebidas › Agua natural"). En las páginas de primer nivel no hay ruta. En la ficha, la ruta es la categoría del producto, nunca la marca, y delante va "‹ Volver", que lleva a la página anterior conservando filtros y orden. Estilo: niveles anteriores en Pequeño gris, la página actual en Etiqueta oscura.
- **Botones flotantes (solo home):** WhatsApp (abre wa.me) y Llamar (tel:), redondos de 56 px, abajo a la derecha, a 16 px del borde y por encima de la zona segura. Nombres accesibles: "Escribir por WhatsApp" y "Llamar a Aguafy".
- **Barras fijas abajo:** en la ficha (precio y compra), en el carrito (progreso, total y continuar) y en el panel de filtros (Borrar todo / Ver N productos). Siempre visibles, con hueco al final de la página para no tapar nada.

## Pantallas

El número entre paréntesis es el de la pantalla en Figma.

### Home sin sesión (1)

1. Marquesina y cabecera fijas, buscador, fila de departamentos.
2. Banner de campañas: carrusel de 3 diapositivas que se desliza con el dedo, no rota solo, con puntos debajo. Cada diapositiva lleva a su destino (Ofertas, Alimentos, página de marca).
3. "¿Ya eres cliente? Entrar →" en una línea.
4. "¿Qué necesitas?": dos accesos grandes, Bebidas y Alimentos.
5. Carruseles de mini tarjetas, cada uno con "Ver todas … →": Ofertas, Bebidas más pedidas, Alimentos más pedidos.
6. "Por qué Aguafy": hueco de 240 px para contenido de marketing.
7. Footer.
8. Botones flotantes de WhatsApp y Llamar.

### Home con sesión (22)

Igual que la anterior, pero en lugar de "¿Ya eres cliente?": "Hola, \<negocio>" · Tu último pedido (fecha · N productos · total) con \[Repetir pedido\] y Ver detalle · "Tus habituales": carrusel con los productos que más pide, cuyo botón añade su cantidad habitual ("+ Añadir 10").

### Listados (2, 15, 17, 13, 18)

- Título con recuento: "Bebidas · 19 productos".
- Chips de tipo, de selección única. Bebidas: Todo · Agua natural · Agua gasificada · Agua saborizada · Cerveza · Vino · Destilados. Alimentos: Todo · Salsas · Botanas.
- "Filtros y ordenar": dos botones a lo ancho, "⚙ Filtros (n)" y el orden activo ("Más vendidos ▾").
- Filtros aplicados como chips con ✕ y "Borrar todo".
- Tarjetas lista en una columna.
- **Ofertas (13):** todas las ofertas juntas, ordenadas por "Mayor descuento". Sus filtros: Departamento, Tipo de promoción (Descuento %, Paga 4 llévate 5), Marca, Envase, Unidades por caja.
- **Marca (18):** cabecera con nombre, número de productos y departamento. Ordenada por tamaño, de menor a mayor ("Tamaño ▾"), según el volumen de cada variación. Si la marca está en varios departamentos, chips "Todo · Bebidas · Alimentos".

**Bloque de precio de las tarjetas:**

- Con precios por tramos: "desde" pequeño + precio mínimo grande; debajo "1 caja $131 · $5.46/botella"; aviso resaltado "$120 añadiendo 15 más".
- Sin tramos: precio grande y precio por unidad ("$16.21/botella").
- Con descuento: precio anterior tachado al lado del actual.
- Badges (máx. 2): promoción (3×2, −15%, Paga 4 llévate 5) > descuento > Nuevo precio > Top ventas. Si la promoción está en marcha: aviso "Falta 1 para llevarte otra gratis".
- Sin departamento en la tarjeta.

### Panel de filtros (12, 16, 14, 18b)

Pantalla completa. Cabecera "Filtros · \<página>" con ✕ fija arriba; pie fijo abajo con "Borrar todo" y "Ver N productos" (N actualizado al marcar). Solo aparecen los filtros y valores que tienen los productos de esa página, con su recuento.

- Bebidas: Marca (las 3 primeras + "Ver las N marcas ▾"), Envase, Volumen (chips), Unidades por caja.
- Alimentos: Tipo, Envase (Jumbo, Individual, Delivery), Gramaje, Unidades por caja.
- Sin filtro "En oferta": las ofertas se filtran con el chip Ofertas.

### Búsqueda (7, 8, 9)

- **Al tocar (7):** barra fija con el campo y una ✕ de 44 px para cerrar (el buscador baja desde arriba). Debajo: Departamentos (chips) y Marcas agrupadas por tipo en cuadrícula de 3 columnas: Agua, Cervezas, Refrescos, Vinos, Alimentos. Cada marca aparece en los tipos donde tiene productos, ordenada por ventas.
- **Escribiendo (8):** sugerencias de marca con su logo (40 × 40) y "Marca · ver todos sus productos"; de categoría ("Agua natural · en Bebidas"); tarjetas de producto; "Ver los N resultados →".
- **Sin resultados (9):** mensaje, departamentos, contacto por WhatsApp y productos más pedidos.

### Ficha de producto (4)

1. Cabecera, buscador, departamentos.
2. "‹ Volver | Bebidas › Agua natural".
3. Foto cuadrada a todo el ancho (fotos de 900 × 900) con badges arriba a la izquierda: uno relleno (Top ventas o promoción) y debajo uno con borde "Caja de 24 botellas".
4. Marca enlazada ("Sta. María ›"), nombre y formato ("24 botellas PET de 355 ml"). Aquí no va el precio.
5. **Presentación** (chips de ml, en una fila; si no caben, en dos) y **Unidades por caja** (chips). Las unidades disponibles dependen de la presentación.
6. **Precio por cantidad**, en una sección con fondo suave, esquinas redondeadas y 16 px de margen interior: tabla "Cantidad de cajas | Precio por caja" sin resaltar ninguna fila, con "ahorras 8%" / "ahorras 15%" en pequeño junto al rango. Debajo: "Añade 13 para bajar a $120".
7. Desplegables cerrados: Características y Sobre la marca (imagen + texto de la marca).
8. Carruseles "Suelen pedirse juntos" y "Otros formatos y marcas".
9. Footer.
10. **Barra fija abajo, siempre visible:** a la izquierda "$131" grande con "por caja" pequeño al lado y debajo "$5.46 por botella"; a la derecha "+ Añadir" o el stepper (160 px de ancho). Es el único sitio de la ficha para añadir al carrito. El precio cambia al llegar a un tramo; si cambias presentación o unidades, la barra pasa a esa variación.

### Carrito (5, 25)

Pantalla completa "Carrito ✕".

1. Líneas como tarjetas con stepper y aviso de tramo.
2. Promociones: aplicada, o lo que falta ("Paga 4, llévate 5: añade 2 cajas más y te llevas 1 gratis").
3. "Suelen pedirse juntos".
4. **Resumen de pedido**, con 32 px de separación: Subtotal (sin IVA) · Envío ("CDMX y Zona Metropolitana con envío sin costo." y debajo "Otras zonas: se calcula en el pago") · IVA (16%) · Total.
5. **Barra fija abajo:** mientras no se llega al mínimo, arriba "Te faltan $X para el pedido mínimo de $1,200" y una línea de progreso; debajo, "Total · IVA incluido" con el importe y el botón "Continuar a envío y pago" desactivado. Al llegar al mínimo desaparecen el texto y la línea y el botón se activa.

**Carrito tras repetir pedido (25):** arriba, "✓ Hemos añadido 5 de los 6 productos de tu pedido del 12 nov. Revisa las cantidades antes de pagar."; productos no disponibles con alternativa \[Añadir\]; precios cambiados ("$369 → $389").

### Pago (6), checkout de WooCommerce con cambios mínimos

"‹ Seguir comprando" · resumen plegable ("▸ Ver resumen · Editar pedido · $1,310") · "¿Ya eres cliente? Accede" · formulario en este orden: Correo (con "Crearemos tu cuenta con este correo para que puedas repetir pedidos"), Nombre, Apellidos, Nombre del negocio (opcional), Calle, Colonia, Ciudad, Estado (CDMX · Estado de México), Código postal, **Teléfono (obligatorio)**, casilla "Necesito factura", Indicaciones para la entrega ("Horario de recepción, quién recibe, teléfono de contacto") · Subtotal (sin IVA), Envío, IVA (16%) y Total (el desglose del IVA es un ajuste nativo de WooCommerce) · Medio de pago: Tarjeta, Contra reembolso, Transferencia · casilla "Acepto los términos y condiciones" · botón "Realizar el pedido". Las casillas tienen zona táctil de 44 px. El teléfono obligatorio es un ajuste nativo de WooCommerce.

### Después del pedido (27, 28)

Pantalla "Pedido recibido" para cliente nuevo y correo de confirmación con el detalle del pedido (productos, envío, total). Ver Figma para el contenido exacto.

### Cuenta y recompra (20, 21, 23, 24, 26)

- **Acceso (20):** \[Continuar con Google\] · o correo y contraseña · ¿Olvidaste tu contraseña? · \[Entrar\]. La sesión dura semanas. Se entra desde "Cuenta" en la cabecera, el menú y "¿Ya eres cliente?" en el pago.
- **Recuperar contraseña (21):** correo → enlace para crear una nueva (sirve también si nunca se creó).
- **Mis pedidos (23):** tarjeta por pedido con fecha, número de productos, total y estado · \[Repetir\] · Ver detalle.
- **Detalle de pedido (24):** estado y dirección · líneas · totales · Descargar factura (PDF / XML) · \[Repetir este pedido\].
- **Mi cuenta (26):** Mis pedidos · Direcciones de entrega · Datos de facturación (CFDI) · Datos de contacto · Cerrar sesión.

### Páginas informativas (19)

Plantilla para "Preguntas frecuentes" (pedido mínimo, entrega, zonas y demás dudas en una sola página), Somos y Contacto. El blog ya está maquetado y solo se enlaza.

## Estados

En Figma, cada uno tiene su flujo "Estado · …".

- **Carrito vacío (5b):** icono de carrito, "Tu carrito está vacío", "Pedido mínimo $1,200. CDMX y Zona Metropolitana con envío sin costo.", chips a Bebidas, Alimentos y Ofertas, carrusel "Lo más pedido". Con sesión, primero "Repetir tu último pedido" y tus habituales.
- **Carrito sin llegar al mínimo (5):** barra fija con texto y línea de progreso, botón desactivado (ver Carrito).
- **Producto agotado (4b):** badge "Agotado"; bajo el nombre, un aviso "Agotado por ahora en esta presentación. Te avisamos por correo cuando vuelva. Mientras, tienes alternativas justo debajo."; el carrusel de alternativas sube justo debajo del aviso; en la barra fija, "Avisarme cuando vuelva" en lugar del stepper. En las tarjetas, el producto agotado muestra el badge y no tiene botón de añadir.
- **Pago con errores (6b):** aviso arriba si el banco rechaza la tarjeta: "No se pudo completar el pago. Tu banco rechazó la tarjeta. Prueba con otra tarjeta o elige transferencia. Tus datos y tu carrito siguen guardados." Cada campo con error lleva borde marcado y debajo cómo arreglarlo: "Falta la @. Ejemplo: compras@hotel.com" · "Aún no llegamos a este código postal. Escríbenos por WhatsApp y lo vemos." Lo escrito nunca se borra.
- **Añadido al carrito (2c):** hoja desde abajo sobre la pantalla oscurecida: "✓ Añadido al carrito" con ✕, producto y cantidad ("Perrier · 24 botellas de 330 ml · 1 caja · $674"), \[Ver carrito\], "Seguir comprando" y carrusel "Suelen pedirse juntos". Se cierra tocando fuera.
- **Búsqueda sin resultados (9):** ver Búsqueda.

Los colores de error, aviso y éxito los definen los diseñadores; en el wireframe van con borde grueso y ⚠.

## Textos fijados y reglas de datos

| Contexto | Texto exacto |
| --- | --- |
| Botón del carrito | Continuar a envío y pago |
| Botón final del pago | Realizar el pedido |
| Nombre del carrito | Carrito (no "cesta") |
| Ahorro en tramos | ahorras 8% (estilo directo) |
| Aviso de tramo en tarjetas | $120 añadiendo 15 más |
| Aviso de tramo en la ficha | Añade 13 para bajar a $120 |
| Promoción en curso | Falta 1 para llevarte otra gratis |
| Envío | CDMX y Zona Metropolitana con envío sin costo. |
| Pedido mínimo | Te faltan $X para el pedido mínimo de $1,200 |
| Total | Subtotal (sin IVA) · IVA (16%) · Total; en la barra fija, "Total · IVA incluido" |
| Tipo de licor | Destilados (no "Espirituosas") |
| Selector de ml | Presentación (no "Tamaño") |

Reglas:

- **Moneda:** siempre el signo de pesos con separador de miles con coma ($1,200). Nunca "MXN" en pantalla; los datos estructurados sí llevan `priceCurrency: MXN`.
- **$1,200** es a la vez el pedido mínimo y el importe con envío sin costo.
- **Precios por tramos** (de Advanced Dynamic Pricing): "desde" = precio del tramo más alto; el aviso usa el siguiente tramo y lo que falta para llegar.
- **Badges, filtros, marcas por tipo y orden por tamaño** salen de los datos del producto (etiquetas, atributos, categoría, volumen de la variación). Nada se mantiene a mano.
- **Categorías de Bebidas** sin nivel intermedio "Agua": Agua natural, Agua gasificada, Agua saborizada, Cerveza, Vino y Destilados cuelgan de Bebidas. Si se cambian URLs, con redirecciones 301.

## Pendiente de decidir

Si te encuentras con estos puntos, no los resuelvas por tu cuenta: pregunta.

- **Resto de filtros:** confirmar con comercial gramaje, unidades por caja y volumen; el envase de Alimentos ya está decidido.
- **Tarjeta de producto agotado en listados:** propuesta de este documento (badge "Agotado" y sin botón de añadir), aún sin dibujar en Figma.
- **Contenido de "Por qué Aguafy", del footer y de "Preguntas frecuentes":** lo define marketing. El footer debe incluir el aviso de privacidad (obligatorio en México).
- **Escritorio:** se especifica aparte.
