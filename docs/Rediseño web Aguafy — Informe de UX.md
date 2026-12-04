# Rediseño web Aguafy — Informe de UX

Acon sus pros y contras, y lo que recomendamos.

| # | Qué hay que decidir | Quién | Recomendación |
| --- | --- | --- | --- |
| N1 | Cómo explicar el envío y dónde comprobar el código postal | Comercial | **Resuelto (4 dic):** "CDMX y Zona Metropolitana con envío sin costo."; para otras zonas se calcula en el pago (nº 90) |
| N2 | Dónde desglosar el IVA | Legal | **Resuelto (4 dic):** se desglosa: Subtotal (sin IVA), IVA (16%) y Total en carrito, pago, correo y detalle de pedido (nº 96) |
| N3 | Teléfono y nombre del negocio, ¿obligatorios? | Comercial / pedidos | **Resuelto (4 dic):** teléfono obligatorio, negocio opcional (nº 90) |
| N8 | Chips de Bebidas y lugar de "En oferta" | Marketing | **Resuelto:** chips por tipo (Agua natural primero, Destilados); las ofertas se filtran con el chip "Ofertas" (nº 66, 73, 91) |
| N9 | Columnas del listado en móvil | Dirección | Una columna |
| N10 | Marcas al abrir el buscador | Comercial / marketing | **Resuelto (4 dic):** todas las marcas, agrupadas por tipo (nº 82, 83) |
| N18 | ¿"Nuestra selección" al abrir el buscador? | Comercial / marketing | **Resuelto:** no; el buscador muestra departamentos y marcas por tipo (nº 82) |
| N19 | Qué filtros tiene Bebidas y cuáles Alimentos | Comercial | Un filtro por cada dato que se ve en la tarjeta. Envase de Alimentos ya decidido: Jumbo, Individual, Delivery (nº 91); falta confirmar el resto |
| N20 | Nombre de la página de ayuda: "Cómo funciona" o "Preguntas frecuentes" | Comercial | **Resuelto (4 dic):** "Preguntas frecuentes" (nº 96) |

#### N1 · Envío y código postal (Comercial)

**Situación:** el envío es gratis para casi todos (CDMX y la mayor parte del Estado de México), pero algunos códigos postales tienen recargo. Hoy el carrito dice "Envío calculado en checkout" y el pago dice "Envío gratuito": es contradictorio, y el argumento de venta (envío gratis) queda escondido.

- **A. Aviso honesto en el carrito:** "Envío gratis en CDMX y casi todo el Edo. Méx." con un enlace opcional "Comprobar mi código postal" En el pago, el código postal aparece ya relleno.&#32;
- **C. Dejarlo como está.** Descartable: el mensaje no es del todo cierto.

#### N2 · Desglose del IVA (Legal)

**Situación:** todos los precios llevan el IVA incluido. Hoy el carrito muestra una línea "Tasas MXN 0" que confunde.

- **A. En el carrito, solo "Total (IVA incluido)";** el desglose (base, IVA) en el pago y en la factura. *A favor:* más claro para el cliente.
- **B. Desglose completo en carrito y pago.** *A favor:* máxima transparencia. *En contra:* más líneas en un espacio pequeño.

**Recomendación:** A, si la normativa mexicana lo permite. Es una pregunta legal: necesitamos saber dónde es obligatorio el desglose.

#### N3 · Teléfono y nombre del negocio en el pago (Comercial / pedidos)

**Situación:** hoy el teléfono es opcional y no hay campo para el nombre del negocio. Queremos poca fricción, pero el repartidor necesita un contacto, y quien hace el pedido (por ejemplo, el gerente) no siempre es quien lo recibe. Si falta el teléfono, el equipo de pedidos escribe al cliente.

- **A. Los dos opcionales,** con el campo "Indicaciones para la entrega" para poner quién recibe (es lo que muestra el prototipo). *A favor:* mínima fricción. *En contra:* pedidos tiene que perseguir datos.
- **B. Teléfono obligatorio, negocio opcional.** *A favor:* el reparto siempre tiene contacto. *En contra:* un campo obligatorio más.
- **C. Los dos obligatorios.** *A favor:* datos completos. *En contra:* más fricción, sobre todo para clientes nuevos.

**Recomendación:** B. Un teléfono es lo mínimo para entregar sin incidencias.

#### N8 · Chips de Bebidas y "En oferta" (Marketing)

**Situación:** al aplanar Bebidas (decidido), los chips del listado son los tipos: Todo · Agua gasificada · Agua natural · Agua saborizada · Cerveza · Vino · Espirituosas. No caben todos en la pantalla y la fila se desliza; si "En oferta" va al final, queda fuera de la vista.

- **A. Chips por tipo** (como el prototipo). *A favor:* coincide con las categorías y sus direcciones (bueno para el SEO); cada tipo, un toque. *En contra:* fila larga.
- **B. Chips por grupos grandes** (Agua, Cerveza, Vino, Espirituosas), con el tipo de agua como filtro. *A favor:* caben todos. *En contra:* contradice el aplanado ya decidido y obliga a cambiar otra vez la estructura.
- **Sobre "En oferta":** justo después de "Todo" (siempre visible, como el prototipo) o como interruptor dentro del panel de filtros (la fila queda solo para tipos).

**Recomendación:** A, con "En oferta" justo después de "Todo".

#### N9 · Columnas del listado en móvil (Dirección)

**Situación:** la web actual usa dos columnas y se ha propuesto pasar a tres. El prototipo usa una. Lo que cabe en cada tarjeta en un móvil de 375 px:

| Columnas | Ancho por tarjeta | Qué cabe |
| --- | --- | --- |
| 1 | unos 343 px | Imagen, nombre, formato, precio por caja y por unidad, promoción y − / + |
| 2 | unos 165 px | Imagen, nombre, formato y precio; el − / + muy justo; el precio por unidad, apretado |
| 3 | unos 105 px | Imagen, nombre corto y precio. No cabe comprar desde el listado ni el precio por unidad |

**Base:** la guía B2B de B2BWave indica que los compradores mayoristas prefieren pedir en vista de lista; Back Market, que conocemos bien, usa una columna en móvil. Comprar desde el listado es una de las decisiones con más peso del rediseño.

**Recomendación:** una columna. Si se prefiere cuadrícula, dos columnas con un botón "+" compacto. Tres columnas obligan a renunciar a comprar desde el listado.

#### N10 · Marcas al abrir el buscador (Comercial / marketing)

**Situación:** al tocar el buscador, antes de escribir, se pueden mostrar marcas.

- **A. Todas las marcas (unas 24).** *A favor:* el cliente ve todo lo que hay. *En contra:* ocupan toda la pantalla, el buscador se convierte en otro menú, y repite el panel "Marcas ▾", que ya muestra todas.
- **B. Solo las más vendidas (3 a 6).** *A favor:* deja sitio para buscar y es una oportunidad de destacar las marcas que interesan. *En contra:* si la marca del cliente no está, tiene que escribirla o ir a "Marcas ▾".

**Recomendación:** B, porque todas las marcas ya están a un toque en "Marcas ▾".

#### N18 · "Nuestra selección" al abrir el buscador (Comercial / marketing)

**Situación:** al tocar el buscador, antes de escribir, el panel está vacío. Se puede llenar con búsquedas recientes, marcas más pedidas (N10) y/o una selección de productos que elija comercial.

- **A. Recientes + marcas más pedidas.** *A favor:* ayuda a quien ya sabe lo que quiere, que es quien usa el buscador; las guías de búsqueda recomiendan búsquedas populares para quien llega por primera vez y recientes para quien vuelve. *En contra:* no da espacio para empujar productos.
- **B. Añadir "Nuestra selección" (3–4 productos).** *A favor:* escaparate para lo que interesa vender. *En contra:* quien abre el buscador tiene algo concreto en mente; Baymard ha visto bloques de "Tendencias" o "Más populares" en el buscador que distraen hacia productos que el usuario no buscaba.

**Recomendación:** A. La selección tiene mejor sitio en la home (banner, Ofertas) que en el buscador. **Estudios:** no hay uno que mida "selección" frente a "populares" en el buscador; lo que hay son las observaciones de Baymard sobre autocompletado y las guías de buscadores (Algolia, Voyado). Con GA4 se puede medir después qué se toca.

#### N19 · Filtros de Bebidas y de Alimentos (Comercial)

**Situación:** cada departamento tiene filtros propios. Hay que decidir cuáles. Baymard: si un dato se muestra en la tarjeta, el usuario espera poder filtrar por él, y la mayoría de las veces le interesan los filtros propios de la categoría más que los generales.

- **Bebidas (propuesta):** En oferta · Marca · Envase (vidrio, PET, lata…) · Volumen por botella · Unidades por caja · Con gas / sin gas (si no basta con los chips).
- **Alimentos (propuesta):** En oferta · Marca · Formato (sachet, frasco, galón…) · Tamaño · Unidades por caja.
- **¿Filtrar por número de botellas?** Sí tiene sentido: aparece en cada tarjeta ("24 botellas de 355 ml") y cambia el pedido (un bar pequeño quiere cajas de 12). Si solo hay dos valores (12 y 24), cabe como dos botones.
- **Precio:** no lo propongo; en B2B pesa menos y el orden "Precio" ya lo cubre.

**Recomendación:** las listas de arriba. Comercial confirma qué sobra o falta según lo que preguntan los clientes.

#### N20 · Nombre de la página de ayuda (Comercial)

**Situación:** "Cómo funciona" y "Preguntas frecuentes" se fusionan en una sola página (pedido mínimo, entrega, pago, factura, cuenta y recompra). Falta decidir cómo se llama en el menú.

- **A. "Cómo funciona".** *A favor:* invita a quien llega por primera vez y cubre las reglas de compra, no solo dudas. *En contra:* quien busca una respuesta concreta puede no reconocerla como la página de dudas.
- **B. "Preguntas frecuentes".** *A favor:* nombre muy reconocido para resolver dudas. *En contra:* suena a lista de problemas, y las reglas de compra encajan peor.

**Recomendación:** A, con las preguntas frecuentes como sección dentro de la página.

El resto de cuestiones abiertas (día de entrega por ruta, agrupar variaciones, recomendaciones de la ficha, búsquedas recientes) están en "Decisiones de negocio pendientes", al final.

### Decisiones tomadas

**Navegación y home**

- Un solo catálogo y un solo carrito, organizado por departamentos.
- Fila "Bebidas · Alimentos | Ofertas · Marcas ▾" en todas las páginas, con el departamento actual resaltado. Marcas abre un panel con todos los logos.
- Home, de arriba abajo: buscador → departamentos → banner de campaña → tus habituales → tarjetas grandes de departamento (temporal, para anunciar Alimentos) → ofertas → lo más pedido de cada departamento → confianza.
- Menú: cuenta, departamentos con "Ver todo", información y contacto. Cerrar sesión, al final.
- Bebidas sin nivel intermedio: Agua gasificada, Agua natural, Agua saborizada, Cerveza, Vino y Espirituosas. Implica cambiar URLs con redirecciones.

**Listados**

- Una tarjeta por variación, en una columna, con precio por caja y por unidad, y − / + para comprar sin entrar en la ficha.
- Arriba, chips con los tipos del departamento. Los filtros van en un panel, solo con los que tienen sentido en ese departamento y con el número de productos de cada opción.
- Sin banners dentro del listado: las promociones van en la tarjeta ("-15%", "Añade 1 más y llévate otra gratis").
- Ofertas: todas juntas, con filtros por departamento y por tipo de promoción.

**Ficha de producto**

- La compra queda en la primera pantalla: una sola imagen, precio y precio por unidad, Tamaño y Unidades por caja (como hoy), y precios por cantidad con el ahorro calculado.
- Debajo, la recomendación del equipo comercial como tarjeta de producto, y después "Suelen pedirse juntos" y "Otros formatos y marcas".

**Carrito y pago**

- Carrito flotante, sin página de carrito. Muestra el aviso del siguiente tramo de precio, las promociones aplicadas, sugerencias para completar el pedido, el envío explicado y el total con IVA incluido.
- Pago estándar de WooCommerce con cambios mínimos: correo primero con aviso de que se crea la cuenta, nombre del negocio opcional, solo los estados donde se reparte e indicaciones de entrega.

**Búsqueda**

- Se abre a pantalla completa con las marcas más pedidas, tolera errores de escritura, busca por SKU y deja añadir desde las sugerencias. Si no hay resultados, propone alternativas y WhatsApp.

## Detalle

A partir de aquí, para quien quiera profundizar: contexto, diagnóstico de la web actual, principios y el diseño de cada página con su justificación. Al final, el registro completo de decisiones, las decisiones de negocio pendientes, las tareas y las fuentes.

## Contexto y alcance

Aguafy ha vendido siempre bebidas, sobre todo a hoteles. Ahora añade alimentos (de momento, salsas Heinz) y abre el canal Horeca: restaurantes, bares y cafeterías. Más adelante llegarán otros departamentos, como productos de limpieza para hoteles.

- **Alcance:** experiencia de usuario. Qué bloques hay en cada página, en qué orden y cómo se mueve el cliente. Estilos y colores los hará otra persona. La implementación técnica se decide después.
- **Dispositivo principal:** móvil, con el 80% del tráfico. Todo se diseña primero para móvil.
- **Cliente:** recurrente, que suele pedir los mismos productos. Quien compra alimentos puede ser otra persona (cocina, compras) que quien compra bebidas (recepción, bar).
- **Compra:** sin cuenta previa. La cuenta se crea al hacer el primer pedido. Hay un pedido mínimo de $1,200, que también da el envío gratis en CDMX y alrededores.
- **Objetivos:** que el cliente entienda rápido dónde está y qué puede comprar, encuentre sus productos, tenga el carrito siempre a mano y vea las ofertas activas.

## Diagnóstico de la web actual

La web todavía habla solo de bebidas, y la estructura de categorías que ya existe por dentro no se muestra al cliente.

| Problema | Qué se ve hoy |
| --- | --- |
| El mensaje es solo de bebidas | El titular principal dice "Llevamos bebidas hasta tu". Los alimentos solo aparecen en un bloque de ofertas, con la misma tarjeta y sin etiqueta de categoría. |
| No se puede ver solo un departamento | En la tienda no hay forma de ver solo alimentos o solo bebidas. |
| Filtros mezclados | El filtro "Características" pone al mismo nivel tipos de producto (Cerveza, Vino) y propiedades (Gasificada, Natural, Saborizada). No sirve para alimentos ni para futuros departamentos. |
| Home sin jerarquía | Hay 14 bloques. El titular principal está en el puesto 8, y dónde comprar y el carrito no tienen prioridad clara. |
| Lo que ya funciona | El panel lateral del carrito y el aviso del pedido mínimo. Hay que hacerlos centrales en el recorrido. |

Por dentro, el catálogo ya está organizado en Bebidas (Agua, Cerveza, Vino) y Alimentos (Salsas), así que el rediseño consiste sobre todo en mostrar esa estructura, no en crearla.

## Principios de diseño

Cada principio indica en qué se apoya. Cuando no hay estudio detrás, se dice.

| Principio | Base |
| --- | --- |
| Departamentos visibles en la primera pantalla del móvil, sin esconderlos tras el menú | Baymard: en móvil, las categorías deben estar en el primer nivel. Los usuarios las usan para entender qué vende el sitio. |
| La sección en la que está el usuario siempre resaltada | Baymard: distinguir visualmente la sección actual en la navegación. |
| "Ver todo" en cada nivel; encabezados del menú clicables | Baymard. También lo hace Sigma Foodservice, el mayor distribuidor Horeca en México. |
| Los enlaces a una selección dicen claramente que hay más ("Ver todas las bebidas") | Baymard: en móvil, los enlaces a una selección reducida confunden. |
| Filtros para productos parecidos; departamentos para productos distintos | Baymard: no sobrecategorizar. Una cerveza y una mayonesa no comparten filtros. |
| No crear subcategorías con pocos productos | Baymard: subdividir hacia unas 10 opciones y procurar al menos 10 productos por categoría final. |
| Carruseles con cuidado: pocos, lentos, sin girar solos en móvil, o estáticos | Baymard. |
| La recompra, fácil | Guías B2B: la mayoría de compradores mayoristas repite pedidos. Listas guardadas y "repetir pedido" ahorran tiempo. |
| Buscar por marca, además de por categoría | Checklist B2B 2026: los compradores buscan por SKU, categoría, marca, variante y uso. Coincide con lo que observa el equipo comercial. |
| Todo se genera solo desde el catálogo (menú, botones, filtros, marcas) | Criterio propio: un departamento, marca o atributo nuevo aparece sin mantener listas a mano. |

## Home móvil

Los departamentos van justo debajo del buscador, siempre a la vista, y el banner de campaña justo después. La cabecera, con el buscador y el carrito, está siempre arriba. El resto es apoyo. El bloque 6, con borde discontinuo, solo aparece con la sesión iniciada.

&#91;embedded content: Home móvil · 10 bloques de arriba abajo\]

**Decisiones y por qué:**

- **Botones de departamento, no tarjetas grandes.** El primer esqueleto tenía ambos y se repetían. Baymard pide que las categorías sean visibles en la primera pantalla, y los botones ya lo cumplen; las tarjetas grandes quedaban más abajo, detrás del banner. No hay estudio que diga que repetir ayude, así que se quitaron. Esta es una de las decisiones a comprobar con datos.
- **Los botones llevan icono o miniatura y un tamaño cómodo para el pulgar.** Como simples etiquetas de texto pasarían desapercibidos.
- **Banner justo debajo de los departamentos (revisado). Antes iba a pantalla completa encima, pero contradecía la decisión nº 2; así la campaña se ve sin tapar la navegación. Con varias promociones, carrusel de hasta 3: en móvil no gira solo, deja asomar el siguiente slide, tiene indicador de posición y cada slide lleva a su listado. Sin campaña activa, no hay banner y los departamentos suben**.
- **Las filas de productos enlazan a "Ver todas las bebidas"**, no a un genérico "Ver más", para que no parezca que esa selección es todo el catálogo.
- **Escritorio:** es la misma estructura. La barra y la cabecera van en una fila, y los botones pasan a ser el menú horizontal: Bebidas · Alimentos · Ofertas · Marcas, con desplegable y "Ver todo" en cada nivel.

**Fila de departamentos (revisada):**

- Aparece en todas las páginas, no solo en la home, con el departamento actual resaltado.
- Va agrupada en dos: Bebidas · Alimentos | Ofertas · Marcas. Los departamentos nuevos se añaden al primer grupo.
- Bebidas, Alimentos y Ofertas llevan a su página. Marcas ▾ abre un panel desde arriba con todos los logos; la flecha avisa de que se comporta distinto.
- Si no caben, en la home pasan a dos filas y en el listado la fila se desliza en horizontal, con el último botón medio cortado para que se vea que hay más.

**Lanzamiento de Alimentos (temporal, decisión nº 35):** debajo de "Tus habituales" se añade un bloque con dos tarjetas grandes con imagen, Bebidas y Alimentos, para anunciar la nueva línea a los clientes de siempre. Se revisa al cabo de unos meses.

## Marcas

Las marcas cumplen dos funciones distintas, y cada una va en un sitio.

- **Para encontrar productos** ("quiero Sta. María"): es navegación y va arriba. Tiene un botón propio en la fila de departamentos, que abre un panel desde arriba con todos los logos en rejilla. Lleva una flecha ▾ para avisar de que se despliega. El buscador también las enseña: dice "Buscar producto o marca", al tocarlo muestra los logos de las marcas más pedidas y, al escribir, sugiere la marca antes que los productos.
- **Para dar confianza** ("mira con quién trabajamos"): va abajo, en el bloque de confianza, con los logos de los clientes (hoteles).

Por qué: el equipo comercial observa que los clientes compran por marca. Encaja con las guías B2B, y en bebidas es especialmente lógico, porque un hotel pide la marca que sirve en sus mesas. En la primera versión del esqueleto, las marcas estaban al final de la home, demasiado escondidas para ese uso.

Detalles:

- Cada marca tiene su página con todos sus productos. Si tiene de varios departamentos, se puede filtrar por departamento.
- El panel muestra solo las marcas con productos publicados.
- Hay unas 24 marcas y entran unas 3 al año, así que basta con una rejilla, sin chips ni filtros.

**Pendiente de comprobar en Clarity:** qué porcentaje de sesiones móviles usa el botón de marcas, si quien entra por marca acaba añadiendo al carrito, y qué marcas se tocan más.

## Departamentos, categorías y listados

Cada departamento es su propia página y muestra solo sus productos. Las páginas que no son un departamento mezclan productos y permiten filtrar por departamento.

| Página | Qué muestra | Fila superior de chips |
| --- | --- | --- |
| Bebidas | Solo bebidas | Tipos: Todo · Agua natural · Agua gasificada · Agua saborizada · Cerveza · Vino · Destilados |
| Alimentos | Solo alimentos | Ninguna por ahora (una sola familia, Salsas) |
| Ofertas | Todo lo que está en promoción | Ninguna: todas las ofertas juntas; Departamento como filtro en el panel |
| Marca | Todos los productos de la marca | Departamentos, si la marca tiene de varios |
| Búsqueda | Resultados mezclados | Departamentos |
| Todos los productos | Todo el catálogo | Departamentos |

**Por qué separar:** una mayonesa y una cerveza no comparten atributos (gramaje frente a volumen). Si se mezclan, los filtros se convierten en una lista confusa, que es lo que pasa hoy. Separados, cada departamento muestra solo los filtros que tienen sentido allí, y solo con los valores que tienen sus productos.

**Los chips** son una fila horizontal de botones pequeños, encima del listado y debajo del título:

- Solo uno activo a la vez; por defecto, "Todo".
- Filtran en la misma página, no llevan a otra. La dirección cambia, para poder compartir el enlace y volver atrás.
- El botón de filtros, debajo, abre un panel con los filtros del departamento o subcategoría elegida.
- Solo aparecen si hay al menos dos opciones con productos. Cuando llegue una segunda familia de alimentos, los chips aparecen solos.

**Estructura del catálogo (ya existe):**

- Bebidas
  - Agua: Gasificada, Natural, Saborizada
  - Cerveza
  - Vino (1 producto; si no crece, se integra)
- Alimentos
  - Salsas (incluye también chile quebrado y jarabe de maple)

Actualizado (registro nº 34): las categorías de Bebidas se aplanan. Agua gasificada, Agua natural y Agua saborizada pasan a estar directamente bajo Bebidas, junto a Cerveza, Vino y Espirituosas, sin el nivel "Agua".

**"Todos los productos"** se mantiene, pero sin protagonismo: es la última opción del menú y el destino de una búsqueda sin resultados. No aparece como botón en la home.

## Listado móvil

El cliente compra desde la propia tarjeta, ve una tarjeta por cada formato y en ningún momento pierde la referencia de dónde está.

&#91;embedded content: Listado móvil · al llegar y al bajar\]

| Decisión | Base |
| --- | --- |
| La fila de departamentos aparece en todas las páginas, no solo en la home, con el actual resaltado. Sustituye al título. Va agrupada: departamentos \| Ofertas y Marcas. Si no cabe, se desliza en horizontal. | Baymard: resaltar la sección actual en la navegación. Además, permite cambiar de departamento sin volver a la home. |
| La cabecera (≡, logo, carrito) queda siempre fija. Al bajar se esconden el buscador y los departamentos, y bajo la cabecera queda fija la franja de Filtros y Ordenar. Al subir un poco, vuelven el buscador y los departamentos (como Back Market). | Baymard: el botón de filtrar y ordenar debe seguir visible durante el scroll. El resto se oculta para dejar espacio a los productos (criterio propio). |
| Una tarjeta por variación, con el formato destacado y las variaciones del mismo producto juntas | Decisión de negocio: entre variaciones cambian el envase y la botella, no solo la cantidad. Baymard advierte que mostrar variaciones como elementos separados puede dificultar la búsqueda, así que se revisará con datos. |
| Se añade y se quita (− / +) desde la tarjeta; lista de una columna; la tarjeta muestra el precio por caja y por unidad | Checklist B2B: los mayoristas prefieren pedir en vista de lista. |
| Lo que ya está en el carrito se ve en la tarjeta | Pauta de Baymard: resaltar en el listado los productos que ya están en el carrito. |
| Filtros propios del departamento, con el número de resultados en cada opción y una fila de filtros aplicados que se pueden quitar uno a uno | Baymard: filtros específicos por categoría, recuentos junto a cada opción y resumen de filtros aplicados. |
| No hay barra fija con el progreso al mínimo. El mínimo solo se muestra mientras no se alcanza. | Dato propio: el pedido habitual supera los $1,200 y la barra se llena con tres productos. |
| Al volver de la ficha, el cliente vuelve al mismo punto de la lista | Pauta de Baymard. |

**Marketing en el listado, sin banners.** Baymard desaconseja los banners encima del listado, porque se confunden con su contenido, y también entre productos, porque se interpretan como el final de la lista. Los usuarios no distinguen las promociones propias de la publicidad externa. En su lugar:

- Distintivos en la tarjeta: -15%, Promo, Top ventas.
- Aviso de la promoción por cantidad: "Añade 1 más y llévate otra gratis".
- Un chip "En oferta" junto a los de subcategoría.
- Productos promocionados como tarjetas normales, primero en el orden por defecto y marcados como "Destacado" (criterio propio).
- La venta cruzada se deja para la ficha de producto y el carrito.

**Navegación en móvil:**

| Quiero… | Cómo |
| --- | --- |
| Volver a donde estaba | Botón o gesto "atrás" del navegador. Cada chip, filtro u orden cambia la dirección, así que "atrás" deshace el último paso. |
| Cambiar de departamento | Un toque en la fila de departamentos |
| Subir un nivel (de Agua natural a Bebidas) | La ruta "Inicio › Bebidas › Agua natural": cada nivel es un enlace |
| Ir a la home | El logo |
| Explorar todo | La hamburguesa: árbol completo, marcas, mis pedidos, ayuda |

**En escritorio:** el menú horizontal de departamentos está siempre visible con el actual resaltado, la ruta va debajo (Inicio › Bebidas › Agua natural), igual que en móvil y los filtros ocupan una columna lateral fija.

**Panel de filtros** (se abre desde "Filtros (2)"; pantalla 12 en Figma):

```text
Filtros · Bebidas                                   ✕
En oferta          ☐ Solo productos en oferta (5)
Marca  (2 de 9)    ☑ Bui (4) · ☐ Perrier (2) · ☐ Sta. María (6) · Ver las 9 marcas ▾
Envase             ☑ Vidrio (6) · ☐ PET (8) · ☐ Lata (3) · ☐ Tetra pak (1)
Volumen            [355 ml (5)] [600 ml (3)] [1 L (2)]
Unidades por caja  [12 (7)] [24 (9)]
─── fijo abajo ───
Borrar todo        [ Ver 6 productos ]
```

- Solo aparecen los filtros y valores que tienen los productos del departamento, con el número de productos que quedan en cada opción (Baymard: recuentos junto a cada opción).
- El botón de aplicar queda fijo abajo y dice cuántos productos se verán. Baymard recomienda en móvil una interfaz de filtros separada con botón de aplicar fijo.
- Las listas largas (marcas) muestran las primeras y un "Ver todas".

**Página de Ofertas** (página mixta; pantallas 13 y 14 en Figma):

```text
Cabecera · buscador · fila de departamentos (Ofertas resaltado)
Ofertas · 14 productos                      ← si se llega desde una campaña: "Ofertas de Buen Fin"
[⚙ Filtros]                [Mayor descuento ▾]
Todas las ofertas juntas, sin chips de departamento
Tarjetas con el departamento en el distintivo: "Bebidas · -15%", "Alimentos · -10%", "Bebidas · Paga 4, llévate 5"

Filtros: Departamento (Bebidas / Alimentos) · Tipo de promoción · Marca · Envase · Unidades por caja
```

| Decisión | Por qué | Base |
| --- | --- | --- |
| Sin chips de departamento: todas las ofertas juntas; "Departamento" como filtro dentro del panel | Con dos o tres departamentos y sin crecimiento previsto en el próximo año, separar las ofertas no aporta. Además, los chips repetían los nombres de la fila de departamentos con otra función. El filtro cubre a quien solo quiera un departamento. | Criterio |
| Solo filtros comunes a todos los departamentos | Bebidas y alimentos no comparten volumen ni gramaje; mezclarlos vuelve a la lista confusa de hoy. | Estudio |
| Filtro "Tipo de promoción" | Es lo que distingue esta página: descuento, "Paga 4, llévate 5", nuevo precio. | Criterio |
| Departamento en el distintivo de cada tarjeta | Al estar mezclados, el cliente ve de un vistazo qué es cada cosa. | Criterio |
| Sin banner encima del listado; la campaña va en el título | Baymard: los banners encima del listado se confunden con su contenido. | Estudio |
| Orden por defecto: mayor descuento | En una página de ofertas es lo que el cliente viene a buscar. | Criterio |

## Ficha de producto

La ficha actual funciona bien en lo esencial (botones de presentación, tabla de precios por cantidad, compra con − / +). Los cambios son para que la compra quede en la primera pantalla y para aprovechar la venta cruzada.

```text
1.  Cabecera + buscador
2.  Fila de departamentos (Bebidas resaltado)
3.  ‹ Volver | Bebidas › Agua natural   (volver = página anterior; la ruta, la categoría del producto)
4.  UNA imagen cuadrada a todo el ancho (375×375; las fotos son de 900×900), con badges arriba a la izquierda, igual que en las tarjetas: distintivo relleno (Top ventas, promoción) y debajo uno con borde "Caja de 24 botellas"
5.  Marca (enlace a su página), nombre y formato (24 botellas PET de 355 ml). Sin precio aquí
6.  Presentación [355 ml][400 ml][500 ml][1 L]… (en una fila; si algún producto tiene más, pasan a una segunda) y Unidades por caja [12][24]; las unidades dependen de la presentación elegida
7.  Precio por cantidad, en una sección con fondo suave, esquinas redondeadas y 16 px de padding:
      Tabla Cantidad de cajas | Precio por caja, con "ahorras 8%" / "ahorras 15%"
      Añade 13 para bajar a $120
8.  Características y Sobre la marca, en desplegables cerrados
9.  Suelen pedirse juntos (complementarios, incluido el otro departamento)
10. Otros formatos y marcas (alternativos)
11. Pie (con un hueco al final para que la barra no lo tape)

Barra de compra fija abajo, siempre visible (nº 74):
  $131 por caja    (precio grande, "por caja" pequeño al lado; debajo "$5.46 por botella")   [+ Añadir]  o  [− 2 +] si ya está en el carrito
Al añadir al carrito: aviso "Añadido" con 2 o 3 productos de "Suelen pedirse juntos".
```

| Cambio respecto a hoy | Por qué | Base |
| --- | --- | --- |
| Fuera el botón "Marcas" y el banner de encima del producto; entra la fila de departamentos | Hoy el nombre, el precio y el botón de añadir quedan a pantalla y media en móvil. | Criterio |
| El banner dirigido (ej. Perrier para quien compra Sta. María) pasa a ser una tarjeta de producto recomendada, justo debajo del bloque de compra | Mantiene la intención comercial sin tapar la compra. Como tarjeta se puede añadir sin salir, y no se confunde con publicidad. | Negocio + Criterio |
| Una sola imagen: botella con caja | No hay producción de fotos, y la segunda imagen estaba duplicada. Baymard: todo producto necesita al menos una imagen "a escala". | Negocio + Estudio |
| Ruta por categoría, no por marca | Coherencia con el listado: la ruta lleva a Bebidas › Agua natural, no a la marca. | Criterio |
| Formatos ordenados de menor a mayor | Hoy salen desordenados (4 L, 1 L, 1,5 L, 400 ml…). | Criterio |
| Precio por unidad y ahorro por tramo | Evita que el cliente tenga que calcular. | Criterio |
| Complementarios antes que alternativos, y también en el aviso al añadir | El cliente recurrente ya sabe lo que quiere; la venta cruzada da a conocer Alimentos. Baymard recomienda mostrar ambos tipos. | Estudio + Criterio |
| Características en desplegables cerrados; SKU dentro | En agua casi nadie las lee, y no deben empujar las recomendaciones hacia abajo. | Criterio |
| Barra de compra fija abajo cuando el bloque de compra no se ve (ver decisión nº 74) | Con la compra ya en la primera pantalla no hace falta, y las barras del navegador móvil la complican. | Criterio |
| Sin línea de pedido mínimo en la ficha | Ya aparece en la marquesina superior y en el carrito. | Criterio |
| Envase con el mismo nombre que en el filtro ("Envase: PET", no "Material: botella") | Coherencia entre ficha y filtros. | Criterio |

## Carrito

El panel lateral actual funciona: barra de progreso al mínimo, botón de finalizar desactivado hasta alcanzarlo, y − / + con "Eliminar" en cada línea. Los cambios sirven para explicar mejor el precio y para vender más.

```text
1. Progreso al mínimo ("Te faltan $1,069 para pedir"). Solo mientras no se alcanza.
2. Líneas del pedido: imagen, nombre, formato, precio, [− 10 +], Eliminar
3. Aviso del siguiente tramo en la línea: "Añade 5 más y pagas $120 por pack (ahorras $165)"
4. Promociones aplicadas visibles ("Paga 4, llévate 5 aplicado")
5. Suelen pedirse juntos: productos que se añaden con un toque, incluido el otro departamento
6. Totales: Subtotal · Envío (gratis en la mayoría de zonas, se confirma con el código postal) · Total (IVA incluido)
7. [Finalizar compra], activo al llegar al mínimo
```

| Cambio respecto a hoy | Por qué | Base |
| --- | --- | --- |
| Aviso del siguiente tramo de precio en la línea | Es un premio real: el cliente ahorra y el pedido crece. Hoy hay que mirar la tabla de la ficha y calcular. | Criterio |
| Las promociones se ven en el carrito | Hoy dice que se calculan en el pago, y el cliente no ve el descuento hasta el final. | Criterio |
| Venta cruzada en el carrito | Es el momento de completar el pedido, sobre todo si falta poco para el mínimo. | Criterio |
| Envío explicado: gratis para casi todos, confirmado con el código postal | Hoy el carrito dice "Envío calculado en checkout" y el pago dice "Envío gratuito": es contradictorio y esconde un argumento de venta. El texto exacto depende de la decisión N1. | Negocio |
| "Total (IVA incluido)" en lugar de "Tasas MXN 0" | La línea a cero confunde. Dónde hay que desglosar el IVA depende de la decisión N2. | Negocio |

## Pago

Se mantiene el formulario estándar de WooCommerce con cambios mínimos: casi todos son textos o campos que ya existen.

```text
A. Resumen plegable arriba ("Ver resumen · $1,310")       opcional, el cambio más grande
   ¿Ya eres cliente? Accede
B. Correo electrónico primero, con "Crearemos tu cuenta con este correo para repetir pedidos"
   Nombre / Apellidos
C. Nombre del negocio (opcional)                              campo de empresa de WooCommerce
   Calle / Colonia / Ciudad
D. Estado: solo CDMX y Estado de México
   Código postal / Teléfono / Necesito factura
E. Indicaciones para la entrega: "Horario de recepción, quién recibe, teléfono de contacto"
F. Envío real en cuanto hay código postal · Total (IVA incluido)
   Medios de pago · Términos · [Realizar el pedido]
```

| Cambio | Por qué | Base |
| --- | --- | --- |
| Aviso de que se crea la cuenta | La cuenta ya se crea al comprar. Avisarlo hace entender después el "Repetir pedido". | Criterio |
| Campo opcional "Nombre del negocio" | Es B2B y hoy solo se pide el nombre de una persona. Opcional para no añadir fricción; ver N3. | Negocio |
| Solo los estados donde se reparte | Hoy se puede elegir cualquiera de los 32 estados y rellenar todo el pedido sin saber que no llega. | Criterio |
| Indicaciones de entrega con texto de ejemplo | Quien pide no siempre es quien recibe. Así cabe el contacto de recepción sin campos nuevos. | Negocio |
| Resumen plegable arriba | En móvil, hoy el total se ve después de rellenar todo el formulario. | Criterio |

## Recorridos del usuario

Entre por donde entre, el cliente acaba en el mismo carrito. Por eso el pedido mínimo se puede completar mezclando departamentos, y es el principal argumento de negocio para tener una sola tienda.

&#91;embedded content: Recorrido de compra · 3 entradas, 1 carrito\]

Si el carrito no llega al mínimo de $1,200, se le sugieren productos del otro departamento para completarlo.

Los cuatro recorridos que hay que resolver bien:

1. **Hotel que repite pedido:** identificarse → Repetir pedido → carrito → pago. Objetivo: tres toques o menos.
2. **Restaurante nuevo que llega por alimentos** (anuncio, comercial o Google): Alimentos → filtro → producto → carrito → sugerencia de bebidas para llegar al mínimo.
3. **Compra mixta hasta el mínimo:** carrito con barra de progreso → sugerencias → pago.
4. **Campaña** (Buen Fin, Heinz): promo → listado de esa oferta → carrito.

## Recompra y cuenta

Como la cuenta se crea al comprar, la recompra solo funciona si el cliente puede volver a identificarse sin esfuerzo. Si no, empieza de cero en cada pedido.

- **Acceso sin contraseña:** con el correo, mediante un enlace o un código, desde el icono de cuenta de la cabecera.
- **"Repetir este pedido"** en el correo de confirmación y en "Mis pedidos".
- **Bloque "Tus habituales" en la home**, solo para quien tiene la sesión iniciada: su último pedido, con un botón para repetirlo.
- **Acceso visible a "Mis pedidos" y a WhatsApp**, como hace Sigma.

Pregunta abierta: ¿cómo vuelven hoy los clientes a pedir? ¿Desde el correo, por WhatsApp o escribiendo la dirección de la web?

## Cómo validamos

No hay estudios para todas las decisiones, y hoy no tenemos datos de búsquedas internas. Por eso la web se diseña para poder medir y corregir.

- **Clarity:** mapas de calor y grabaciones en móvil. Sirve para ver qué bloques de la home se tocan, hasta dónde se hace scroll y cómo se usa el botón de marcas.
- **Analytics:** registrar los clics en los botones de departamento, en los "Ver todas…" y en las búsquedas internas. Está pendiente de conectar bien.
- **Bloques reordenables:** cada bloque de la home se puede mover o quitar sin rehacer la página. Si un bloque no se usa, se cambia.

Las decisiones sin estudio detrás, que son las primeras que hay que mirar con datos: quitar los departamentos grandes de la home y la posición de las filas de productos.

## Búsqueda

En móvil se abre a pantalla completa al tocar la barra, como en Back Market. Baymard recomienda en móvil reducir la competencia visual alrededor de las sugerencias.

```text
Al tocarla, antes de escribir:
  1. Búsquedas recientes del cliente
  2. Marcas más pedidas (logos) · Ver todas las marcas
  3. Departamentos: Bebidas · Alimentos · Ofertas

Al escribir ("san…"):
  1. Marca primero, con logo (Sta. María · marca)
  2. Categorías que coinciden (Agua natural · en Bebidas)
  3. Productos con precio y botón [+] para añadir sin salir
  4. Ver los N resultados → listado mixto con chips de departamento

Sin resultados:
  ¿Quisiste decir…? · Productos populares · Departamentos · ¿No lo encuentras? Escríbenos por WhatsApp
```

| Decisión | Por qué | Base |
| --- | --- | --- |
| Tolerar errores y variantes ("santa maria" = Sta. María; "mayo" = mayonesa) | Baymard: en el 69% de los sitios, el mal soporte de las faltas de ortografía en el autocompletado lleva a malinterpretar el catálogo. Los nombres de marca invitan a errores. | Estudio |
| Productos con precio y \[+\] en las sugerencias | Las sugerencias de producto ayudan cuando el cliente ya sabe lo que busca, que es el caso del cliente recurrente. | Estudio + Criterio |
| Buscar también por SKU | Los compradores B2B buscan por SKU, categoría, marca, variante y uso. | Estudio |
| Marcas más pedidas al abrir el buscador | Enseña que se puede buscar por marca y convive con el botón Marcas. | Criterio |
| Sin resultados no es un callejón sin salida; incluye WhatsApp | Baymard: casi la mitad de los sitios no ayuda a recuperarse de una búsqueda sin resultados. En B2B, un producto que no tenéis puede ser un pedido especial. | Estudio + Criterio |

## Panel de marcas

No hay página índice de marcas: el botón Marcas ▾ abre un panel que baja desde arriba (offcanvas), igual en escritorio y en móvil. En escritorio, la rejilla tiene más columnas. Unas 24 marcas, con unas 3 nuevas al año.

```text
[Bebidas][Alimentos] │ [Ofertas][Marcas ▾]  ← la flecha avisa de que se despliega

Panel desde arriba:
  Marcas                                 ✕
  [logo][logo][logo]
  nombre nombre nombre
  [logo][logo][logo]                      rejilla de 3 columnas, scroll dentro del panel
  ...
→ Al tocar un logo: listado de esa marca (con chips de departamento si tiene productos de varios)
→ Se cierra con ✕, tocando fuera o deslizándolo hacia arriba
```

| Decisión | Por qué | Base |
| --- | --- | --- |
| Panel desde arriba en lugar de una página índice | Más rápido que cargar otra página. Para el SEO importan las páginas de cada marca, no el índice. | Negocio + Criterio |
| Flecha ▾ en el botón | Los vecinos llevan a una página; la flecha avisa de que este se despliega. | Criterio |
| Nombre debajo de cada logo | Algunos logos no se leen bien en pequeño. | Criterio |
| Varias formas de cerrar (✕, tocar fuera, deslizar) | Que nadie se quede atrapado en el panel. | Criterio |
| Cada marca mantiene su página de listado | Es el destino al tocar un logo y la página que puede atraer tráfico desde Google. | Criterio |

## Menú (hamburguesa)

Primero la compra y después la información. Hoy Tienda, Somos, Contacto y Blog están al mismo nivel.

```text
✕
1. Cuenta
   Sin sesión: Iniciar sesión
   Con sesión: Hola, <negocio> · Mis pedidos · Repetir último pedido
2. Departamentos (desplegables, "Ver todo" primero en cada nivel)
   Bebidas ▾   Ver todas las bebidas · Agua natural · Agua gasificada · Agua saborizada · Cerveza · Vino · Destilados
   Alimentos   (sin subcategorías: va directo)
   Ofertas
   Marcas      (abre el panel de marcas)
   Todos los productos
3. Información
   Preguntas frecuentes (pedido mínimo, entrega, zonas) · Somos · Blog · Contacto
4. Contacto directo: [WhatsApp] [Llamar]
5. Cerrar sesión (solo con sesión, en texto discreto)
```

| Decisión | Por qué | Base |
| --- | --- | --- |
| Departamentos arriba, información abajo | Quien abre el menú en una tienda busca productos. | Criterio |
| "Ver todo" en cada nivel | Baymard: opción "Ver todo" en cada nivel del catálogo móvil; solo el 24% lo hace bien. | Estudio |
| El árbol sale de las categorías de WooCommerce | Como la fila de departamentos: una categoría nueva aparece sola. | Criterio |
| Cerrar sesión al final y en Mi cuenta | Acción poco frecuente. | Criterio |

## Cuenta y recompra

El flujo que hace posible repetir un pedido en pocos toques. Pantallas 20 a 26 en Figma.

```text
Acceso
  [Continuar con Google] · o correo y contraseña · ¿Olvidaste tu contraseña? · [Entrar]. Sesión abierta durante semanas.
  Recuperar contraseña: correo → enlace para crear una nueva (sirve también si nunca se creó). Entradas: "Cuenta" en la cabecera, el menú y "¿Ya eres cliente?" en el pago.
Home con sesión
  Hola, Hotel Marquis · Tu último pedido (12 nov · 6 productos · $2,340) [Repetir pedido] · Ver detalle
  Tus productos habituales: fila de productos con [+] · Mis pedidos →
Mis pedidos
  Inicio › Mi cuenta › Mis pedidos · tarjetas por pedido: fecha, nº de productos, total, estado · [Repetir] · Ver detalle
Detalle de pedido
  Estado y dirección · líneas · totales · Descargar factura (PDF / XML) · [Repetir este pedido]
Carrito tras repetir
  ✓ Hemos añadido 5 de los 6 productos de tu pedido del 12 nov
  ⚠ No disponible: <producto> · alternativa [Añadir] · Precio actualizado: <producto> ($389 → $399)
  Líneas editables · totales · [Finalizar compra]
Mi cuenta
  Mis pedidos · Direcciones de entrega · Datos de facturación (CFDI) · Datos de contacto · Cerrar sesión
```

| Decisión | Por qué | Base |
| --- | --- | --- |
| Acceso con Google o con correo y contraseña (se descartó el código por correo y el enlace mágico); sin Apple por ahora | Encaja con el sistema JWT ya aprobado (Google solo añade otra forma de obtener el mismo token). El 70% de los usuarios usa Android, así que Google cubre a la mayoría; Apple no es obligatorio en una web. Google y correo deben llevar a la misma cuenta si el correo coincide. Como la cuenta se crea al comprar sin contraseña, se ofrece crearla o vincular Google en la confirmación del pedido. | Criterio |
| Sesión larga (semanas) | El cliente habitual casi nunca tiene que volver a entrar. | Criterio |
| Último pedido con "Repetir pedido" arriba en la home con sesión | Es la tarea más frecuente de un cliente de reposición. | Estudio (guías B2B: la mayoría de mayoristas repite pedidos) |
| Repetir añade al carrito actual y lo abre, sin pagar directamente | El cliente casi siempre ajusta cantidades antes de pagar. | Criterio |
| Agotados y cambios de precio se avisan en el carrito, con alternativa | Que nada cambie sin que el cliente lo vea antes de pagar. | Criterio |
| Factura descargable desde el detalle del pedido | El cliente B2B la necesita para su contabilidad. | Negocio |

**Confirmación del pedido** (pantallas 27 y 28 en Figma). La pantalla es la de "pedido recibido" de WooCommerce: se cambia su plantilla, no la lógica.

```text
Pedido recibido
  ✓ Pedido recibido · nº, total, forma de pago
  Qué pasa ahora: "Te llamaremos para confirmar el día de entrega" · datos bancarios si es transferencia
  Solo cliente nuevo: "Tu cuenta está creada con <correo>. Crea una contraseña o vincula Google" [Vincular con Google] [Crear contraseña]
  Resumen plegado · aviso de factura si se pidió
  [Seguir comprando] (a la home) · Ver mis pedidos
Correo de confirmación
  Resumen · aviso de entrega · [Repetir este pedido] (a la web; si no hay sesión, pide entrar) · WhatsApp
```

| Decisión | Por qué | Base |
| --- | --- | --- |
| Decir qué pasa ahora ("te llamaremos para confirmar el día") | Hoy la entrega se confirma por teléfono; el cliente debe saberlo para no quedarse esperando. Cuando exista el día por ruta (N4), se muestra aquí. | Negocio |
| Ofrecer crear contraseña o vincular Google justo tras el primer pedido | La cuenta se crea sin contraseña; es el momento en que el cliente tiene más motivo para hacerlo y sin él no podrá repetir pedidos. | Criterio |
| "Repetir este pedido" en el correo | Es por donde vuelve muchas veces un cliente de reposición. | Criterio |

## Indicadores de éxito

Cómo saber si el rediseño vende más, además de lo que muestre Clarity. Requiere conectar GA4 con los eventos de WooCommerce.

| Indicador | Objetivo |
| --- | --- |
| Conversión de visita a pedido | Aumentar |
| Importe medio del pedido | Aumentar |
| Productos por pedido | Aumentar |
| Paso de listado a carrito | Aumentar |
| Abandono de carrito y de pago | Reducir |
| Porcentaje de clientes que repiten | Aumentar |
| Tiempo entre pedidos de un mismo cliente | Reducir |
| Ventas que mezclan departamentos | Aumentar |
| Uso de la búsqueda interna y búsquedas sin resultados | Medir |

Todo, separado por dispositivo y por departamento.

## Registro de decisiones

Cada decisión con la alternativa que se descartó y por qué. La última columna indica qué tipo de base tiene: **Estudio** (investigación publicada, sobre todo Baymard), **Dato** (datos de Aguafy), **Negocio** (conocimiento del producto y del cliente) o **Criterio** (razonamiento de diseño sin estudio detrás; lo primero que hay que validar con datos).

| # | Decisión | Alternativa descartada | Por qué | Base |
| --- | --- | --- | --- | --- |
| 1 | Un solo catálogo y un solo carrito, organizado por departamentos | Segmentar la web por tipo de cliente (hotel, Horeca) | Los clientes se solapan y habría que duplicar el catálogo. Con un solo carrito, el mínimo se completa mezclando departamentos. | Criterio |
| 2 | Fila de departamentos visible en la primera pantalla y en todas las páginas, con el actual resaltado | Departamentos solo en el menú hamburguesa, o solo en la home | En móvil, las categorías deben estar en el primer nivel y la sección actual resaltada. Además, el cliente no pierde la referencia al bajar y cambia de departamento con un toque. | Estudio |
| 3 | Quitar las tarjetas grandes de departamentos de la home | Botones arriba y tarjetas grandes más abajo | Repetían lo mismo. Ningún estudio dice que repetir ayude, y ocupaban pantalla. | Criterio |
| 4 | Fila agrupada: departamentos \| Ofertas y Marcas | Todos los botones mezclados sin distinción | Ofertas y Marcas no son departamentos: recorren todo el catálogo. | Criterio |
| 5 | Si no caben, fila deslizable en el listado y rejilla de dos filas en la home | Botón "Más", o dos filas en todas las páginas | La fila deslizable escala sin ocupar más alto. La home tiene espacio para mostrarlo todo. | Criterio |
| 6 | Marcas se queda en la fila | Quitarla y dejarla solo en el buscador | Clarity muestra que se usa. El equipo comercial observa que los clientes compran por marca, y las guías B2B lo confirman. | Dato + Estudio |
| 7 | Marcas ▾ abre un panel que baja desde arriba con todos los logos en rejilla; al tocar uno, se va al listado de esa marca | Página índice de marcas | Es más rápido que cargar otra página, y la flecha ▾ avisa de que se despliega. Para el SEO basta con la página de listado de cada marca; un índice aporta poco. | Negocio + Criterio |
| 8 | Buscador como barra completa, con "Buscar producto o marca"; al tocarlo muestra marcas | Solo un icono de lupa | Enseña que se puede buscar por marca y convive con el botón de Marcas. | Criterio |
| 9 | Logos de clientes abajo, como confianza | Logos de marcas al final de la home | Las marcas sirven para buscar, no solo para dar confianza. Al final de la home quedaban escondidas. | Negocio |
| 10 | Banner justo debajo de los departamentos (puede ser grande); si hay varias promociones, carrusel de hasta 3 que en móvil no gira solo, deja asomar el siguiente slide y muestra indicador de posición. Cada slide lleva a su listado filtrado. Sin campaña activa, no hay banner. | Banner a pantalla completa encima de los departamentos (descartado en la revisión: contradecía la nº 2); carrusel automático de cuatro banners | Los departamentos van primero (nº 2) y el banner justo debajo: las campañas se ven sin tapar la navegación. Baymard: los carruseles deben rotar con calma y no girar solos en móvil. Riesgo asumido: muchos usuarios ignoran los banners, por eso las promociones llegan también por el botón Ofertas, el bloque de ofertas, los distintivos de la tarjeta y el chip "En oferta". | Negocio + Estudio |
| 11 | Las filas de productos enlazan a "Ver todas las bebidas" | Un genérico "Ver más" | En móvil, un enlace a una selección reducida confunde si no dice que hay más. | Estudio |
| 12 | Cada departamento es su propia página; las páginas mixtas (ofertas, marca, búsqueda) filtran por departamento con chips | Un único catálogo mezclado con filtros | Bebidas y alimentos no comparten atributos. Los filtros deben ser propios de cada categoría. | Estudio |
| 13 | Alimentos sin subcategorías por ahora; los chips solo aparecen con dos o más opciones | Crear ya subcategorías de alimentos | No conviene subdividir con pocos productos. Hoy casi todo son salsas. | Estudio |
| 14 | Gasificada, Natural y Saborizada siguen como subcategorías de Agua, mostradas como chips | Convertirlas en un filtro | Ya existen, y para el cliente el resultado es el mismo. | Criterio |
| 15 | Una tarjeta por variación | Una tarjeta por producto con selector de formato | Entre variaciones cambian el envase y la botella, no solo la cantidad. Baymard advierte en contra, así que se revisará con datos. | Negocio |
| 16 | Se añade y se quita desde la tarjeta; listado en una columna | Cuadrícula, y comprar solo desde la ficha | Los compradores mayoristas prefieren pedir en vista de lista. | Estudio |
| 17 | Al bajar solo quedan fijos el lugar y los filtros | Fijar también el título y los chips | El botón de filtros debe seguir visible durante el scroll. El resto ocuparía espacio de productos. | Estudio + Criterio |
| 18 | Ruta completa también en móvil: "Inicio › Bebidas › Agua natural". En el listado, al tocar un chip de tipo la ruta gana ese nivel y el título cambia; "En oferta" no añade nivel | Ruta corta "‹ Agua natural" en móvil (versión anterior) | Al aplanar Bebidas el catálogo tiene dos niveles y la ruta completa cabe en una línea. Deja volver a cualquier nivel, incluida la home, y coincide con la dirección de cada página (bueno para el SEO de cada tipo). Igual en escritorio. | Criterio |
| 19 | Sin barra fija con el progreso al mínimo; el mínimo solo se muestra mientras no se alcanza | Barra de progreso siempre visible | El pedido habitual supera los $1,200 y la barra se llena con tres productos. | Dato |
| 20 | Sin banners en el listado; la promoción va en la tarjeta y en un chip "En oferta" | Banners encima o entre productos | Los banners encima se confunden con el listado, y entre productos parecen el final de la lista. | Estudio |
| 21 | Recompra fácil: acceso sin contraseña y "Repetir pedido" | Que el cliente vuelva a buscar todo | La cuenta se crea al comprar, y los mayoristas repiten pedidos. | Estudio |
| 22 | Sin verificación de edad | Pantalla de "¿eres mayor de 18?" al entrar, como OpenMarket | No es obligatoria, y una barrera al entrar penaliza a quien viene a por agua o alimentos. | Negocio |
| 23 | Ficha: la compra en la primera pantalla; el banner dirigido pasa a tarjeta de producto recomendada, debajo del bloque de compra | Banner encima del producto (como hoy) | Hoy comprar queda a pantalla y media. Se mantiene la intención comercial (recomendar Perrier a quien compra Sta. María) sin tapar la compra. | Negocio + Criterio |
| 24 | Una sola imagen por producto: botella con caja | Galería de varias fotos | No hay producción de fotos. Una imagen a escala enseña el tamaño real. | Negocio + Estudio |
| 25 | Complementarios ("Suelen pedirse juntos") antes que alternativos, y también en el aviso al añadir | Alternativos primero; un único "Te puede interesar" genérico | El cliente recurrente ya ha decidido; la venta cruzada da a conocer Alimentos. Baymard recomienda mostrar ambos tipos. | Estudio + Criterio |
| 26 | Ficha sin barra fija de compra ni línea de pedido mínimo (la barra queda sustituida por la nº 74; lo del mínimo sigue igual) | Barra fija abajo con precio y Añadir; aviso de mínimo en cada ficha | La compra ya queda en la primera pantalla y las barras del navegador móvil complican lo fijo. El mínimo ya aparece en la marquesina y en el carrito. | Criterio |
| 27 | Orden de la home: buscador → departamentos → banner → habituales → ofertas | Banner a pantalla completa antes de los departamentos; ofertas encima del banner | Resuelve la contradicción con la nº 2 que señaló una revisión externa. Las ofertas van debajo para que el banner, que usa el equipo comercial, no pierda visibilidad. | Estudio + Negocio |
| 28 | Ficha: dos filas de selección, Tamaño y Unidades por caja, como la actual | Una sola fila de formatos | Una misma botella puede venderse en 12 o en 24; con una sola fila no se puede elegir. La ficha actual lo resuelve bien. | Negocio |
| 29 | Precio por unidad también en la tarjeta del listado | Solo en la ficha | Permite comparar en el listado formatos de distinto tamaño (24 × 330 ml frente a 12 × 750 ml). | Estudio |
| 30 | Menú hamburguesa: cuenta → departamentos con "Ver todo" en cada nivel → información → contacto directo | Menú actual: Tienda, Somos, Contacto y Blog al mismo nivel | Quien abre el menú en una tienda busca productos. Baymard recomienda "Ver todo" en cada nivel del catálogo móvil. | Estudio + Criterio |
| 31 | Cerrar sesión al final del menú y dentro de Mi cuenta | Arriba, junto al nombre del cliente | Es una acción poco frecuente; arriba van Mis pedidos y Repetir último pedido. | Criterio |
| 33 | Enlace de volver en cada pantalla: la ruta ("Inicio › Bebidas › Agua natural") en listado y ficha, ✕ en carrito y menú, y en el pago "‹ Seguir comprando" (a la home) y "Editar pedido" (a la home con el carrito flotante abierto); no hay página de carrito | Confiar solo en el gesto de atrás del móvil; quitar la vuelta en el pago | El gesto no basta y no todos lo usan. Back Market muestra siempre un enlace a la página superior. En el pago no conviene encerrar al cliente. | Criterio |
| 34 | Aplanar Bebidas: Agua gasificada, Agua natural, Agua saborizada, Cerveza, Vino y Espirituosas al mismo nivel. Sustituye a la nº 14 | Mantener el nivel intermedio Agua › Gasificada / Natural / Saborizada (estructura actual) | Con unas 6 opciones no hace falta un nivel intermedio: ahorra un toque en el menú y los chips. Baymard recomienda subdividir hacia unas 10 opciones. Requiere cambiar URLs con redirecciones 301. | Estudio + Negocio |
| 35 | Durante el lanzamiento de Alimentos, tarjetas grandes de departamento (Bebidas y Alimentos, con imagen) en la home, debajo de "Tus habituales". Revisa temporalmente la nº 3 | Solo la fila de botones pequeños | Anuncia a los clientes que ya os conocen que ahora también hay alimentos. Debajo de "Tus habituales" no retrasa la recompra de quien entra con sesión, y para quien entra sin sesión queda justo bajo el banner. Es temporal: revisar al cabo de unos meses si se mantiene. | Negocio |
| 36 | Páginas informativas (Cómo funciona, Rutas, Preguntas frecuentes, Somos, Contacto): una sola plantilla con cabecera, fila de departamentos y ruta ("Inicio › Cómo funciona"); el contenido lo define el equipo de diseño | Diseñar cada página en la fase de UX | No afectan a la experiencia de compra. La ruta aporta poco en páginas de un nivel, pero mantiene la coherencia y no cuesta nada. | Criterio |
| 37 | Espaciados, radios y jerarquía tipográfica los fija el UX en Figma: escala de 4 (4, 8, 12, 16, 20, 24, 32, 48), radios 8/12/22/24 y 8 estilos de texto ya asignados. El equipo de diseño cambia colores y fuentes en las variables (colección Color) y en los estilos de texto, no elemento a elemento | Que el equipo de diseño decida también espaciados y tamaños | El equipo de diseño es novato. Con la escala fijada, todo queda alineado y un cambio de color o de fuente se aplica a todas las pantallas a la vez. Además, las variables pasan directamente a tokens al maquetar en React. | Criterio |
| 38 | Mini tarjetas de la home (Ofertas, Bebidas y Alimentos más pedidos): botón "+ Añadir" a todo el ancho que, al pulsarlo, se convierte en selector − 2 +. Título "Alimentos más pedidos", igual que "Bebidas más pedidas" | Solo un "+", sin ver la cantidad ni poder quitar; enlace "Ver todos" a secas | En supermercados online, un botón que se convierte en selector de cantidad es lo más eficiente para añadir desde el listado; sin él, los usuarios pierden la cuenta de lo añadido. Así funciona igual que el listado. Los enlaces mantienen "Ver todas las bebidas" (nº 11). | Estudio |
| 39 | Blog: queda fuera del rediseño porque ya está maquetado. En el wireframe hay una sola pantalla de referencia, enlazada desde su propia línea en el menú (parte de información) | Rediseñar el índice y el artículo; Blog escondido en "Somos · Blog · Contacto" | El blog ya funciona; solo hace falta que el recorrido llegue a él y que se encuentre en el menú. | Negocio |
| 40 | Tarjeta del listado con foto grande: la imagen ocupa todo el alto de la tarjeta (unos 124 px de ancho) y el texto queda a la derecha. Se aplica a listados, ofertas, marca, búsqueda y carrito | Miniatura de 72 px; foto arriba a todo el ancho, como la web actual | Casi duplica el área de la foto y sigue cabiendo cerca de tres productos por pantalla. Con la foto arriba solo cabe uno y medio, y para repetir un pedido de 8–10 productos supone mucho scroll. | Estudio + Negocio |
| 41 | Carrito en la cabecera: icono con el número de cajas en un círculo y el importe al lado. Con el carrito vacío no hay número y se ve $0 | Solo el importe ("Carrito $640"); solo el número | El número confirma de un vistazo que se ha añadido algo y es lo habitual en las tiendas. El importe dice cuánto falta para el mínimo y el envío gratis, que se miden en pesos. El número cuenta cajas (la suma de cantidades), no productos distintos. | Negocio + Criterio |
| 42 | Mini tarjetas más anchas (150 px; asoma la tercera) con: distintivo concreto de la oferta ("−15%", "3×2", "Nuevo precio"), precio rebajado con el anterior tachado, precio por unidad y aviso de tramo. Sin añadir: precio real de 1 caja y "Desde $110.75 con 40+". En el carrito: el precio que se paga y "Añade 13 y baja a $120" | "Desde" con el precio del tramo más bajo; distintivo genérico "Oferta" | El usuario debe ver al instante el precio rebajado y qué va a pagar; un precio poco claro lleva al abandono. Un distintivo con la cifra da la cuenta hecha. Las guías de precios por tramos recomiendan decir cuánto falta para el siguiente. Es el mismo patrón que la tarjeta del listado y el carrito. | Estudio |
| 43 | Distintivo de oferta (–15%, 3×2, Paga 4 llévate 5, Nuevo precio, Top ventas) como etiqueta arriba a la izquierda de la foto, en mini tarjetas y en el listado. El formato se escribe completo bajo el nombre ("24 botellas de 355 ml", "50 sachets de 8 g"). "Sobre la marca" lleva imagen de marca | Distintivo en una línea de texto; formato abreviado en el nombre ("Sta. María 24×355"); etiqueta "×8" sobre la foto (aplazada: puede recargar) | Sobre la foto se ve al recorrer el listado sin leer. "24×355" obliga a interpretar; escrito, se entiende a la primera y vale también para alimentos. | Negocio + Criterio |
| 44 | Un solo selector en todas las tarjetas (listados, carruseles, búsqueda, carrito): sin unidades, "+ Añadir"; con una o más, "− n +". Al bajar a 0 vuelve a "+ Añadir". La ficha mantiene su selector propio con "Añadir al carrito" | Stepper con 0 en el listado y botón en los carruseles | Un mismo control en toda la tienda se aprende una vez. Un botón que se convierte en selector de cantidad es lo más eficiente para añadir desde el listado (estudio de supermercados de Baymard). | Estudio |
| 45 | Precios por tramos: el precio grande es siempre el que se paga con la cantidad actual (1 caja si no hay ninguna). Debajo, sin añadir: "Baja hasta $110.75 con 40+"; en el carrito: "Faltan 13 para $120". Promociones: "Falta 1 para llevarte otra gratis". En la ficha, el mismo aviso bajo la tabla y el tramo actual resaltado (esto último lo cambia la nº 75); la tabla dice "cajas" en vez de "packs". Sustituye a la parte de tramos de la nº 42 | "Desde $110.75" en lugar del precio; "Desde…" debajo del precio (parecían dos precios); "Añade 13 y baja a…" | Con "Desde" como precio, el cliente añade una caja y en el carrito ve otro importe; un precio poco claro lleva al abandono. "Baja hasta" se lee como descuento por volumen, no como otro precio. "Faltan" es más corto y directo. | Estudio + Negocio |
| 46 | Coherencia entre etiqueta y contenido de cada tarjeta: −X% ⇒ precio rebajado y original tachado; 3×2 / Paga 4, llévate 5 ⇒ en el carrito "Falta N para llevarte otra gratis" (sin añadir, aviso de tramo); Nuevo precio ⇒ anterior tachado. Hasta dos etiquetas apiladas sobre la foto (p. ej. 3×2 y −15%). El mismo producto, mismo precio y etiquetas en todas las pantallas. Filtros y Ordenar: un componente, cada botón a la mitad del ancho | Una sola etiqueta; avisos que no correspondían a la oferta; botones de filtros al ancho de su texto | La etiqueta promete un descuento que el precio y el aviso deben cumplir; si no cuadra, el cliente desconfía. Una promoción y un descuento pueden coincidir en el mismo producto. | Negocio + Criterio |
| 47 | Banner de la home: carrusel de hasta 3 campañas que se desliza con el dedo y no gira solo, con la siguiente asomando y puntos de posición. Cada diapositiva lleva a su listado. Sin "✓ 2 en tu carrito" en las tarjetas: el selector ya muestra la cantidad | Un único banner estático; carrusel automático | Baymard: en móvil los carruseles no deben girar solos (provocan toques equivocados), pero pueden funcionar si se deslizan y se ve que hay más. Permite varias campañas sin tapar la navegación. Desarrolla la nº 10. | Estudio + Negocio |
| 48 | Tus habituales (con sesión): último pedido con fecha, número de productos, total y qué contiene, con "Repetir pedido" y "Ver detalle"; debajo, tus productos más pedidos con el botón "+ Añadir 10" (tu cantidad habitual). Sin sesión: aviso "¿Ya eres cliente? Entra para ver tus habituales" | Solo un enlace a Mis pedidos; bloque vacío para visitantes | En las pruebas de Baymard, mostrar la última compra en la home funcionó mejor que un enlace a compras anteriores. El cliente B2B repite: añadir con su cantidad habitual le ahorra toques. A quien no ha entrado se le recuerda que puede hacerlo. | Estudio + Criterio |
| 49 | Ficha: la compra funciona como en los listados. "+ Añadir al carrito" a todo el ancho si no hay unidades; si ya hay, el selector − n + a todo el ancho con lo que hay en el carrito. Desaparecen "✓ 2 en tu carrito" y el selector de cantidad previo | Elegir cantidad y después pulsar Añadir (comportamiento distinto al del listado) | Un único control en toda la tienda; el cliente ve siempre cuántas lleva. | Criterio |
| 50 | Página de marca = listado con la marca fijada (/marca/sta-maria/), con su propio panel de filtros sin el filtro Marca. Para ver otra marca se usa "Marcas ▾". En Bebidas o Alimentos, filtrar por marca es un parámetro del listado (/bebidas/?marca=sta-maria), no otra página | Página de marca con el filtro Marca (al marcar otra marca no quedaba claro qué página era) | Cada marca tiene una dirección estable para el SEO y no hay contradicción entre la página y el filtro. | Criterio |
| 51 | Pago: casillas "Acepto los términos y condiciones" y "Necesito factura" de 24×24 con toda la fila tocable (al menos 44 px de alto). Es un cambio de estilo en el checkout de WooCommerce | Casilla del navegador (13–16 px) | Apple y WCAG recomiendan zonas táctiles de 44×44; la casilla por defecto se toca mal en móvil. | Estudio |
| 52 | Alimentos con chips de tipo: Todo · Salsas · Botanas. Precio anterior siempre tachado junto al precio actual (descuentos y "Nuevo precio"). Revisa la nº 13 | Sin chips hasta tener dos familias | Ya hay dos familias (salsas y botanas). | Negocio |
| 53 | Scroll en toda la web: cabecera (≡, logo, carrito) siempre fija; buscador y departamentos visibles arriba, se esconden al bajar y vuelven al subir un poco. En los listados, al bajar queda fija bajo la cabecera la franja de Filtros y Ordenar. Sustituye a la nº 17 | Todo fijo (quita pantalla); nada fijo (el buscador y el carrito quedan lejos) | Comportamiento de Back Market, que el equipo valora. Baymard: el botón de filtrar debe seguir visible al hacer scroll. El buscador y los departamentos están siempre a un pequeño gesto sin ocupar pantalla mientras se mira el listado. En Figma solo se ve la cabecera fija; el resto se programa en React. | Negocio + Estudio |
| 54 | Precios por tramos en tarjetas y ficha. Sin añadir: "Desde" pequeño y el precio más bajo en grande; debajo "$131 la caja · $5.46 por botella" y "Añade 15 para bajar a $120". En el carrito: el precio que se paga en grande; debajo "Añade 13 para bajar a $120" y "Precio mínimo $110.75 llevando 40+". Con promoción en el carrito, el aviso de la promoción y debajo el precio mínimo. Mensajes dentro de la tarjeta, no flotantes. Sustituye a la nº 45 | Precio de 1 caja en grande con "Baja hasta…"; aviso flotante abajo al añadir | Decisión de negocio: "Desde" atrae con el mejor precio. Para no sorprender en el carrito, el precio de 1 caja aparece justo debajo. En la tarjeta el mensaje está donde se mira y no tapa productos; la confirmación del añadido la da el carrito de la cabecera fija. | Negocio + Criterio |
| 55 | Tarjeta limpia: una sola etiqueta sobre la foto (promoción > descuento > Nuevo precio > Top ventas); "Desde" pequeño + precio grande + anterior tachado al lado; una sola línea secundaria corta ("1 caja $131 · $5.46/botella" o "$16.21/botella"); un solo aviso resaltado con fondo suave ("Añade 15 → $120", "Falta 1 para llevarte otra gratis"). El precio mínimo con 40+ queda solo en la ficha. Ajusta la nº 54 | Dos etiquetas, línea larga con caja, "antes" y precio por botella, y dos avisos | Back Market resuelve el "desde" con dos líneas; Amazon pone el descuento por volumen en una línea corta; Instacart resalta la promoción en una sola línea. Baymard: etiquetas solo para lo que importa, pocas y cortas. | Estudio + Criterio |
| 56 | Márgenes laterales de página de 8 px (antes 16) en todas las pantallas y en la cabecera. El precio anterior tachado va siempre junto al precio al que se refiere: junto al precio grande si hay descuento, o junto a "1 caja $199" en las tarjetas con "Desde"; si no cabe, salta debajo | Márgenes de 16 px; "(antes $234)" escrito en la línea | Las tarjetas ganan 16 px de ancho y todo queda más holgado. 8 px es el mínimo habitual (Amazon); Android e iOS usan unos 16. Si se ve demasiado justo, 12 px es el punto medio. | Negocio + Criterio |
| 57 | Hasta dos etiquetas a la vez (por ejemplo 3×2 y −15%), apiladas y desplazadas arriba a la izquierda para que sobresalgan de la foto. Cada tipo de oferta tendrá su color (lo define diseño); en el wireframe la segunda va en contorno para distinguirla. Corrige la parte de "una sola etiqueta" de la nº 55 | Una sola etiqueta, la oferta más fuerte | Con las dos se entiende mejor por qué el precio aparece tachado y que además hay promoción. Sobresaliendo de la foto no tapan el producto. | Negocio |
| 58 | Márgenes laterales de página de 16 px. Anula la parte de márgenes de la nº 56 (lo del precio tachado se mantiene) | 8 px | Es lo que usan Android e iOS, deja aire para el gesto de volver desde el borde y da sitio a las etiquetas que sobresalen de la foto. | Estudio + Criterio |
| 59 | Ficha sin la línea "Precio mínimo $110.75 llevando 40+": bajo la tabla de tramos solo queda "Añade 13 para bajar a $120". Corrige la nº 55 | Mantener el precio mínimo en la ficha | La tabla de tramos, justo encima, ya muestra el precio de 40+; repetirlo no añade nada. | Negocio |
| 60 | Orden de la tarjeta del listado, de arriba abajo: nombre y formato → precio ("Desde", precio, tachado) → una línea secundaria → aviso resaltado → botón o selector a todo el ancho de la columna. Nombres con la misma escritura que en las mini tarjetas ("Sta. María", no "STA.MARIA") | Botón al lado del precio, con más texto debajo | La información se lee de arriba abajo sin que el botón compita con el precio; el botón queda siempre en el mismo sitio y es más fácil de tocar (como el "Agregar al carrito" de Amazon). | Criterio |
| 61 | Botón del carrito: "Continuar a envío y pago". En el pago se mantiene el de WooCommerce, "Realizar el pedido" | "Finalizar compra", "Checkout", "Revisar pedido", "Continuar al pago" | Describe el siguiente paso real (el formulario de pago) sin prometer que se cierra la compra; "Checkout" es inglés y "Revisar pedido" repite lo que ya se ve en el carrito. Amazon México usa "Proceder al pago". | Criterio |
| 62 | "Cómo funciona" y "Preguntas frecuentes" se fusionan en una sola página; el menú tiene una línea menos. El nombre definitivo, pendiente de comercial (N20) | Dos páginas separadas | Su contenido se solapa (pago, factura, entrega) y cada una quedaría corta; una sola página es más fácil de encontrar y de mantener. | Criterio |
| 63 | Sin página "Nuestras rutas" en el menú. Lo relativo a zonas y días de entrega va dentro de "Cómo funciona" (nº 62) | Página propia de rutas | Menos páginas en el menú; la entrega es una de las reglas de compra que ya explica "Cómo funciona". | Negocio |
| 64 | En la ficha, la tabla de precio por cantidad va encima del bloque de compra, aunque la compra quede justo por debajo de la primera pantalla (empieza en el píxel 816 de 812). La foto baja a 180 px de alto. Corrige la nº 26, que daba por hecho que la compra se veía sin bajar | Compra encima de la tabla (visible sin bajar) · barra de compra fija abajo | Decisión de Pablo: se entiende mejor ver los descuentos por cantidad antes de elegir cuántas cajas añadir. Se probó poner la compra encima de la tabla para que se viera sin bajar y se descartó. | Criterio |
| 65 | Los chips de tamaño de la ficha pasan a una segunda fila cuando no caben | Una fila con scroll horizontal | "4 L" quedaba cortado, sin ninguna pista de que hubiera más opciones. | Criterio |
| 66 | Dentro de un departamento (Bebidas, una subcategoría de Bebidas o Alimentos), el chip "Ofertas" filtra ese departamento y no cambia de página. Se quita "En oferta" de los chips de subcategoría. Desde Inicio, la ficha y el resto de páginas, "Ofertas" sigue llevando a la página Ofertas con todo | "Ofertas" lleva siempre a la página mixta | Quien está buscando agua no debería acabar viendo ofertas de botanas. Además, "En oferta" como subcategoría no se podía combinar con "Agua natural". | Criterio |
| 67 | El banner de la home pasa a 200 px de alto y "¿Ya eres cliente? Entrar →" ocupa una sola línea | Banner de 380 px y una frase de explicación | El banner ocupaba casi toda la primera pantalla y empujaba los productos hacia abajo. | Criterio |
| 68 | El botón de ordenar muestra el orden activo ("Más vendidos ▾") | "Ordenar ▾" | Así se sabe qué orden se está aplicando sin abrir el menú. | Criterio |
| 69 | $1,200 es a la vez el pedido mínimo y el importe con el que el envío es gratis. La marquesina dice "Envío gratis con pedido mínimo de $1,200" (una sola línea que se desplaza en horizontal; conviene que se pare al tocarla) y el carrito "Te faltan $X para el pedido mínimo" | "…para poder pedir" | Confirmado por Pablo. "Envío gratis desde $1,200" hacía pensar que se podía pedir menos pagando el envío. | Negocio |
| 70 | En la ficha, "Características" y "Sobre la marca" van antes de "Recomendado para ti" | Recomendado justo después de la compra | Primero termina la información del producto que se está viendo y después empiezan las sugerencias de otros productos. | Criterio |
| 71 | Todos los precios en pantalla con "$" y separador de miles con coma ($1,200). Ya no se usa "MXN" en ningún sitio | "MXN" en todos los precios | Es lo habitual en México (Amazon MX, Walmart) y ocupa menos en las tarjetas. Google no toma la moneda del texto en pantalla: la lee de los datos estructurados (priceCurrency) y de Merchant Center, que WooCommerce ya envía como MXN si la tienda está configurada en pesos. | Evidencia |
| 72 | El buscador baja desde arriba y se cierra con una ✕ a la derecha (zona táctil de 44×44), en lugar de "Cancelar". En el código, el botón lleva el nombre accesible "Cerrar búsqueda" | Texto "Cancelar" | Es el cierre habitual de un panel que se superpone a la página, y ocupa menos ancho en la barra. | Criterio |
| 73 | Las ofertas se filtran solo con el chip "Ofertas": se quita "En oferta" del panel de filtros (Bebidas, Alimentos y marca). En la página de una marca, el chip también filtra esa marca. Amplía la nº 66 | Chip y filtro del panel a la vez, enlazados entre sí | Hacían lo mismo. Con un solo control no hay que mantenerlos sincronizados ni explicar la diferencia. | Criterio |
| 74 | Barra de compra fija abajo en la ficha (móvil), siempre visible. Es el único sitio de la ficha donde se añade al carrito: el recuadro de precios ya no lleva botón. Sustituye a la nº 26. Cómo funciona:<br>• Está visible desde que se abre la ficha hasta que se sale, sin aparecer ni desaparecer con el scroll.<br>• A la izquierda, el precio por caja que se paga con la cantidad actual y el precio por botella ("$131" en grande con "por caja" pequeño al lado, y debajo "$5.46 por botella" en pequeño; al llegar a 15 cajas pasa a $120). A la derecha, "+ Añadir" si el producto no está en el carrito, o − n + si ya está.<br>• Lo que cambies en la barra se ve también en el carrito de la cabecera. Si cambias el tamaño o las unidades por caja, la barra pasa a esa variación y a su precio.<br>• El aviso "Añade N → $X" no va en la barra (sigue junto a la tabla), para que la barra ocupe una sola fila.<br>• No tapa contenido: el final de la página reserva un hueco de la altura de la barra, y la barra deja el margen inferior del iPhone (safe area). Se oculta mientras el teclado está abierto.<br>• Solo en móvil. En escritorio el precio y el botón van en la columna derecha, junto a la tabla. | Sin barra (nº 26) · barra que solo aparece cuando el botón de la página no se ve · botón en la página y en la barra | Decisión de Pablo: si la barra está siempre a mano, un segundo botón y un segundo precio en la página sobran. Además, se programa más fácil (no hay que detectar cuándo se ve el bloque de compra) y el precio queda siempre pegado al botón. | Criterio |
| 75 | Tabla de precio por cantidad de la ficha: dos columnas ("Cantidad de cajas" y "Precio por caja"), filas separadas por una línea y sin fondo, sin resaltar el tramo en el que está el cliente. Junto al rango va "ahorras 8%" / "ahorras 15%" en pequeño. Debajo sigue el aviso "Añade 13 para bajar a $120" | Filas con el tramo actual resaltado | Decisión de Pablo, a partir de una referencia que le gustó. El aviso ya dice cuánto falta para el siguiente tramo, así que el resaltado repetía la información. | Criterio |
| 76 | Ficha reordenada: arriba nombre y formato, sin precio; luego tamaño y unidades; después un recuadro con la tabla de precio por cantidad y el aviso del siguiente tramo. El precio y el botón van en la barra fija (nº 74) | Precio junto al nombre, lejos del botón, con el selector de formato en medio | El precio quedaba a unos 400 px del botón. Ahora el cliente elige primero el formato y ve cómo baja el precio con la cantidad, y el precio actual va siempre junto al botón, en la barra. Amazon e Instacart también ponen las variantes primero y el precio junto al botón de compra. | Criterio |
| 77 | En la ficha, el selector de ml se llama "Presentación" | "Tamaño" | Decisión de Pablo. Es el término que se usa en México para el formato de un producto. | Negocio |
| 78 | Se quita de la ficha "Recomendado para ti" (producto elegido a mano por comercial) | Mantenerlo con otro título ("Te recomendamos") | "Para ti" prometía una recomendación personal y era la misma para todos. Había que mantenerla a mano en cada ficha, y "Suelen pedirse juntos" y "Otros formatos y marcas" ya sugieren productos a partir de los datos. | Criterio |
| 79 | Limpieza de la ficha: ruta en pequeño y gris; tabla de precio por cantidad sin línea bajo la última fila, en una sección con fondo suave y esquinas redondeadas (sin borde); Presentación y Unidades por caja como dos grupos separados; el mismo espacio entre todas las secciones; chips de presentación algo más estrechos para que quepan en una fila | Recuadros, líneas y espacios distintos en cada bloque | Menos marcos y líneas compitiendo entre sí: los bloques se separan solo por el espacio. Los chips siguen midiendo 34 px de alto; el más estrecho ("1 L") mide 38 px de ancho, por encima del mínimo de 24 px de WCAG 2.5.8. | Criterio |
| 80 | La foto de la ficha es cuadrada y ocupa todo el ancho (375×375 en móvil) | Foto apaisada de 180 px de alto | Las fotos que hay son de 900×900: en un hueco apaisado quedarían pequeñas o recortadas. El precio y el botón no se alejan porque van en la barra fija (nº 74). | Negocio |
| 81 | En la home, dos botones flotantes redondos abajo a la derecha, fijos al hacer scroll: WhatsApp (abre wa.me con el número de Aguafy) y Llamar (abre tel:). Miden 56×56 px, van a 16 px del borde y llevan los nombres accesibles "Escribir por WhatsApp" y "Llamar a Aguafy". El icono oficial de WhatsApp lo pone diseño | Contacto solo en la marquesina, el menú y el pie | Decisión de Pablo. En México, los clientes de hostelería suelen pedir o preguntar por WhatsApp o por teléfono. Los botones tapan a ratos el borde derecho de los carruseles; como estos se deslizan, no impiden tocar ninguna tarjeta. | Negocio |
| 82 | Al abrir el buscador, sin escribir, se muestran las marcas agrupadas por categoría (Agua, Cervezas, Alimentos…), cada grupo en una cuadrícula de tres columnas con todas sus marcas (se baja con scroll; la barra del buscador queda fija arriba). Los departamentos van encima de las marcas. Con el catálogo actual son 23 marcas: Agua (13), Cervezas (7), Refrescos (Velvet Soda), Vinos (Muntaia) y Alimentos (Heinz). El panel de marcas muestra las mismas 23 de la A a la Z, con scroll dentro del panel. Sin "Ver todas las marcas", porque ya se ven todas. Los grupos y las marcas salen del catálogo: cada marca aparece en las categorías donde tiene productos, ordenadas por ventas. No hay listas que mantener a mano | "Marcas más pedidas" (tres logos) · filas que se deslizan en horizontal por categoría | Decisión de Pablo. Quien abre el buscador sin una marca en mente encuentra antes la suya buscando por tipo de producto. En cuadrícula se ven todas sin que ninguna quede escondida a la derecha; con pocas marcas cabe en poco más de una pantalla. Con 23 marcas la lista ocupa más de una pantalla, por eso los departamentos van primero. Es la propuesta B; la A (todas juntas) está en la nº 83, pendiente de que el equipo elija. | Criterio |
| 83 | Decidido (4 dic): el equipo elige la B, marcas agrupadas por tipo; la A y la pantalla de elección se han quitado del prototipo. Se compararon dos propuestas para las marcas del buscador. A: las 23 marcas juntas en una cuadrícula de la A a la Z. B: agrupadas por tipo de bebida (nº 82). En el prototipo son los flujos "Buscador · Propuesta A" y "Buscador · Propuesta B"; la pregunta está en el doc de feedback | Elegir una sin consultar | Las dos tienen sentido. A es más corta y encuentra rápido una marca que ya se conoce. B ayuda a quien busca por tipo de producto, pero ocupa más de una pantalla. | Negocio |
| 84 | Al escribir en el buscador, las marcas sugeridas salen con su logo (40×40) a la izquierda, el nombre y debajo "Marca · ver todos sus productos"; al tocarla se va a la página de la marca. Las sugerencias de categoría siguen en texto ("Agua natural · en Bebidas") | Nombre de la marca con un cuadrado delante | Sugerencia de Pablo. El cuadrado parecía una casilla para marcar; el logo se reconoce antes que el nombre y distingue la marca de las categorías y productos. | Criterio |
| 85 | Aviso de tramo en las tarjetas: "$120 añadiendo 15 más" (primero el precio al que se baja, luego cuántas cajas faltan). Sustituye al formato "Añade 15 → $120" de las nº 55 y 60 | "Añade 15 → $120" | Decisión de Pablo. Se lee como una frase y empieza por lo que interesa, el precio. En las tarjetas pequeñas ocupa dos líneas. | Criterio |
| 86 | Bloque "Por qué Aguafy" de la home: hueco de 240 px de alto con el título centrado en gris; el contenido lo define marketing. Componente "Footer" en todas las pantallas que llevan pie: hueco de 458 px con "Footer" centrado en gris. Su contenido se define aparte; debe incluir el aviso de privacidad | Cajas grises provisionales | Petición de Pablo. En México la ley de protección de datos obliga a tener un aviso de privacidad accesible, y el pie es donde se busca. | Criterio |
| 87 | En la home, la cabecera fija al hacer scroll incluye la marquesina. Los elementos fijos de abajo respetan la zona segura del iPhone (34 px): los botones de WhatsApp y Llamar quedan a 16 px por encima de ella, y la barra de compra de la ficha añade ese margen debajo del botón | Solo la cabecera fija; elementos pegados al borde inferior | Decisión de Pablo: el mensaje de envío gratis y el WhatsApp siguen visibles al bajar. La barra de inicio del iPhone tapaba el botón de Llamar. En el código: env(safe-area-inset-bottom). | Criterio |
| 88 | En el panel de filtros, la barra "Borrar todo / Ver N productos" queda fija abajo (con el margen de zona segura) y la lista de filtros se desplaza por debajo hasta la última opción | Barra al final de la lista | Propuesta de Pablo, igual que la barra de compra. El botón de aplicar con el número de resultados está siempre a mano mientras se marcan filtros; Baymard lo recomienda para filtros en móvil. Antes la barra tapaba las últimas opciones en Bebidas y Ofertas. | Evidencia |
| 89 | En el carrito, barra fija abajo siempre visible con el total ("Total · IVA incluido $1,310") y el botón "Continuar a envío y pago", con margen de zona segura. Mientras no se llega al pedido mínimo, el botón va desactivado y dice cuánto falta. El desglose (subtotal, envío, total) sigue al final del carrito | Total y botón solo al final del carrito | Con líneas, promociones y "Suelen pedirse juntos", el botón quedaba fuera de la primera pantalla. Guías de checkout móvil piden el botón de pagar visible sin scroll o fijo; la pauta exacta de Baymard es de pago y no se ha podido consultar. | Criterio |
| 90 | Respuestas del equipo (4 dic): (1) estilo directo, "ahorras 8%"; (2) envío: "CDMX y Zona Metropolitana con envío sin costo." en carrito y marquesina, y para otras zonas el coste se calcula en el pago; (3) teléfono obligatorio en el pago; (4) buscador con marcas agrupadas por tipo (propuesta B) | "Ahorro del 8%" · "Gratis en la mayoría de zonas" · teléfono opcional · marcas todas juntas | Decisión de negocio. El teléfono obligatorio se activa en los ajustes de WooCommerce (personalizador › WooCommerce › Finalizar compra › Campo de teléfono: obligatorio), sin código. | Negocio |
| 91 | Feedback del equipo (4 dic): en Bebidas, Agua natural va antes que Agua gasificada (chips y menú); "Espirituosas" pasa a "Destilados"; el filtro Envase de Alimentos tiene Jumbo, Individual y Delivery; en la página de una marca de bebidas los productos se ordenan por tamaño, de menor a mayor ("Tamaño ▾") | Orden anterior · Espirituosas · Frasco PET, Sachet, Vidrio · Más vendidos | Decisión de negocio. El orden por tamaño puede salir del atributo de volumen de cada variación, sin listas a mano. | Negocio |
| 92 | Rutas sin "Inicio". En la ficha, la ruta es la categoría del producto ("Bebidas › Agua natural"), no la marca ni el camino recorrido, y delante va "‹ Volver", que lleva a la página anterior (resultados, marca, ofertas…) con sus filtros y orden. En las páginas de primer nivel (Bebidas, Alimentos, Ofertas, marca, Mi cuenta, Blog, Cómo funciona) la ruta desaparece, porque solo quedaría la propia página; el título y los chips ya dicen dónde estás. Amplía la nº 79 | "Inicio › Bebidas › Sta. María" (marca) · ruta del camino recorrido | Baymard: tener ruta de jerarquía (lleva a la categoría para ver productos parecidos) y un enlace de historial (vuelve con filtros y orden); el 68% de las tiendas estudiadas lo hace mal. En móvil, quitar la home de la ruta no afectó a los usuarios en sus pruebas. La marca ya está enlazada encima del nombre del producto. | Evidencia |
| 93 | Estados diseñados (flujos "Estado · …" en el prototipo): (1) carrito vacío: mensaje, pedido mínimo y envío, chips a departamentos y "Lo más pedido"; con sesión, primero "Repetir tu último pedido". (2) Carrito sin llegar al mínimo: barra con el total y botón desactivado "Te faltan $X". (3) Producto agotado: badge "Agotado", aviso con "Te avisamos por correo cuando vuelva", alternativas justo debajo y en la barra "Avisarme cuando vuelva" en lugar de la cantidad. (4) Pago con errores: aviso arriba si el banco rechaza la tarjeta (los datos y el carrito se conservan) y el error debajo de cada campo, con cómo arreglarlo (correo sin @, código postal fuera de zona con salida por WhatsApp). (5) "Añadido al carrito": hoja desde abajo con el producto, "Ver carrito", "Seguir comprando" y "Suelen pedirse juntos" | Sin definir | Son los casos que más dudas generan al programar. Baymard recomienda errores junto al campo con instrucciones concretas, conservar lo escrito tras un error y confirmar el añadido al carrito de forma visible. Los colores de error y aviso los ponen los diseñadores (en el wireframe van con borde grueso y ⚠). | Criterio |
| 94 | En móvil, el progreso al pedido mínimo va dentro de la barra fija del carrito: arriba de la barra, "Te faltan $X para el pedido mínimo de $1,200" y una línea fina de progreso; debajo, el total y el botón "Continuar a envío y pago" desactivado. Desaparece al llegar al mínimo. Se quita el bloque de progreso de arriba del carrito | Barra de progreso arriba del carrito | Propuesta de Pablo. El progreso queda siempre a la vista y junto al botón que se desbloquea al completarlo; arriba se perdía al bajar por el carrito. | Criterio |
| 95 | Escritorio (página "Wireframe escritorio" en Figma): 1440 de ancho y contenido a 1200 centrado. Cabecera fija de tres franjas: marquesina, fila con logo, buscador ancho, Cuenta y carrito, y menú de departamentos (Bebidas ▾ abre sus tipos al pasar el ratón) con, a la derecha, enlaces secundarios a Preguntas frecuentes, Blog, Somos y Contacto, que también van en el footer; en escritorio no hay menú ≡. Home con banner de 1200 × 360, accesos grandes y carruseles de 5 tarjetas. Listado con filtros en columna fija de 264 px que se aplican al marcar (sin botón "Ver N productos"), todos los grupos abiertos al entrar pero plegables con ▾ (si un día hay más de 6 grupos, los menos usados empiezan plegados) y 6 valores visibles antes de "Ver las N", orden arriba a la derecha y cuadrícula de 4 columnas. Ficha a dos columnas: foto cuadrada de 560 a la izquierda; a la derecha nombre, precio grande, presentación, tabla de precio por cantidad, cantidad y un recuadro de entrega ("Entrega con equipo propio · CDMX y Zona Metropolitana con envío sin costo. Pedido mínimo $1,200."); Características y Sobre la marca van bajo la foto, y las dos columnas quedan a la misma altura, sin barra fija porque la compra se ve sin bajar. Mismos componentes y textos que en móvil | Solo notas sobre escritorio | Patrón habitual en tiendas de escritorio: filtros siempre visibles a la izquierda y compra en la columna derecha junto a la foto. Va en página propia para poder poner el prototipo en modo escritorio. | Criterio |
| 96 | Feedback (4 dic): el IVA se desglosa en carrito, pago, correo y detalle de pedido: Subtotal (sin IVA) · Envío · IVA (16%) · Total. La barra fija del carrito sigue mostrando el total con "IVA incluido". La página de ayuda se llama "Preguntas frecuentes" (antes "Cómo funciona") | Solo "Total (IVA incluido)" · "Cómo funciona" | Decisión de negocio. En WooCommerce, el desglose es un ajuste nativo: Ajustes › Impuestos › Mostrar totales de impuestos: desglosados. | Negocio |

## Decisiones de negocio pendientes

Decisiones que no son de UX y que hay que tomar con otras áreas. Cada una indica qué parte de la web depende de ella.

| # | Decisión | Quién | Qué cambia en la web |
| --- | --- | --- | --- |
| N1 | Cómo explicar el envío: gratis para el 95%, con recargo en ciertos códigos postales del Estado de México. El mensaje actual no es del todo cierto. Opciones: comprobar el código postal en el carrito (enlace opcional "Comprobar mi código postal", calculadora de envío de WooCommerce) o pedirlo al principio del pago; en el pago aparece ya relleno | Comercial | El texto del envío en carrito y pago; si conviene pedir el código postal antes |
| N2 | Dónde hay que desglosar el IVA: en el carrito o en el pago | Legal | Las líneas de totales |
| N3 | Teléfono y nombre del negocio: opcionales u obligatorios (quien pide no siempre es quien recibe) | Comercial / pedidos | El formulario de pago |
| N4 | Informar del día de entrega según la ruta ("te entregamos el jueves"). Hoy se llama al cliente. | Operaciones (a futuro) | Carrito, pago y confirmación |
| N5 | Revisar más adelante si se agrupan las variaciones en una sola tarjeta. Regla posible: agrupar solo cuando cambia la cantidad (mismo envase y volumen). Por ahora, tarjetas separadas | Comercial | El listado |
| N6 | Qué productos se recomiendan en la ficha y a qué clientes (ej. Perrier a quien compra Sta. María) | Comercial | Tarjeta recomendada de la ficha |
| N7 | El carrito no se actualiza al añadir desde la ficha: el contador sigue a 0 y el panel dice "vacío" hasta recargar | Técnico | Corregir antes del rediseño: puede provocar pedidos duplicados |
| N8 | Cómo agrupar los chips de Bebidas: por tipo (Agua gasificada, Agua natural, Agua saborizada, Cerveza, Vino, Espirituosas) o por grupos grandes (Agua, Cerveza, Vino). Y dónde va "En oferta": justo después de "Todo" o como interruptor dentro de los filtros, para que no quede fuera de pantalla | Marketing | Los chips del listado y el menú |
| N9 | Columnas del listado en móvil: 1, 2 o 3. Propuesta: 1. Base: guía B2B de B2BWave (los mayoristas prefieren pedir en vista de lista) y Back Market, que usa una columna en móvil. Con 3 columnas quedan unos 110 px por tarjeta y no caben precio por caja, precio por unidad, formato y − / +: habría que quitar la compra desde el listado | Dirección | El listado y la compra desde la tarjeta |
| N10 | Al abrir el buscador: mostrar todas las marcas (como hoy) o solo las más vendidas (oportunidad de destacar las que interesan) | Comercial / marketing | La búsqueda vacía |
| N11 | Mostrar o no las búsquedas recientes en el buscador (se guardarían en el navegador del móvil, sin cuenta) | Pablo | La búsqueda vacía |
| N12 | DECIDIDO: aplanar las categorías de Bebidas (registro nº 34). Pendiente técnico: cambiar la estructura en WooCommerce y crear redirecciones 301 de las URLs antiguas (/agua/, /agua/agua-natural/…) a las nuevas | Pablo / marketing | Menú, chips y ruta |
| N13 | DECIDIDO: acceso con Google o con correo y contraseña sobre el JWT existente. Pendiente técnico: login con Google que emita el mismo JWT, unir cuentas con el mismo correo y token de renovación largo | Técnico (Pablo) | Acceso y toda la recompra |
| N14 | ¿Un cliente puede tener varias direcciones de entrega (por ejemplo, varios hoteles de una cadena)? | Comercial / operaciones | Mi cuenta y pago |
| N15 | Al repetir un pedido con precios cambiados: aplicar el precio nuevo avisándolo (propuesta) o mantener el antiguo | Comercial | Carrito tras repetir |
| N16 | ¿WooCommerce controla el stock por variación? Sin él no se pueden avisar los agotados | Operaciones / técnico | Listados, ficha, carrito tras repetir |
| N17 | Qué datos de factura se piden (RFC, razón social, régimen fiscal, uso de CFDI, CP fiscal) y si se guardan en la cuenta | Administración / legal | Pago y Mi cuenta |

## Pendiente y próximos pasos

- [x] Montar un wireframe navegable para probarlo con compañeros y clientes.
- [ ] Añadir capturas de Back Market junto a las decisiones que ilustran.
- [ ] Revisar en Clarity el uso del botón de marcas.
- [ ] Conectar Analytics con las búsquedas internas y los clics en la navegación.
- [ ] Responder: ¿cómo vuelven hoy los clientes a pedir?
- [ ] Corregir el nombre interno de la categoría Bebidas ("bebigas") y asignar categoría al único producto sin categorizar.
- [ ] Ordenar los formatos de cada producto de menor a mayor.
- [ ] Diseñar el acceso sin contraseña (enlace o código por correo) y el enlace "Repetir este pedido" del correo de confirmación: sin eso, la recompra no funciona.
- [ ] Conectar GA4 con los eventos de WooCommerce para los indicadores de éxito.
- [ ] Aplanar las categorías de Bebidas en WooCommerce y crear redirecciones 301 de las URLs antiguas de Agua a las nuevas, antes de lanzar el rediseño.
- [ ] Estados (los hacemos Pablo y Claude después del diseño visual): agotado en tarjeta, ficha y selectores; carrito vacío y por debajo del mínimo; producto de regalo en el carrito; filtros sin resultados; aviso al añadir desde la ficha; código postal fuera de zona; errores del pago.

## Fuentes

- [Baymard: Homepage and Category Navigation UX](https://baymard.com/blog/ecommerce-navigation-best-practice)
- [B2BWave: The 2026 Wholesale Website Checklist](https://www.b2bwave.com/p/the-2026-wholesale-website-checklist-what-modern-b2b-buyers-expect-from-your-online-store)
- [SparkLayer: Repeat orders in B2B eCommerce](https://sparklayer.io/blog/2026/01/28/b2b-repeat-orders/)
- Sigma Foodservice, tienda online (revisada como referencia del sector en México)
- [aguafy.com](https://aguafy.com/) y [aguafy.com/tienda](https://aguafy.com/tienda/): estado actual de la web
