# BRIDAN REPUESTOS

**Rendimiento que te acompaña.** Plataforma de repuestos automotrices y ecommerce especializado inicialmente en mantenimiento preventivo, Paraguay.

## Bloque 1 publicado

- Next.js App Router + TypeScript, interfaz original azul/blanco/rojo, tipografía Inter con fallback sans-serif.
- Home comercial responsive inspirada en la estructura de ARG Autopartes, sin copiar sus recursos.
- Catálogo inicial de seis productos con precios de venta en guaraníes.
- Fichas, búsqueda por nombre/vehículo, selector de marca/modelo/motor y carrito persistido en navegador.
- Página informativa para talleres.
- Imágenes ilustrativas realizadas con CSS, no fotografías ni referencias OEM inventadas.

## Ejecutar

```bash
npm install
npm run typecheck
npm run build
npm run dev
```

## Estado y limitaciones

- **Administración de referencias preparada; conexión PostgreSQL dedicada pendiente de configuración.** El inventario de las presentaciones originales y los pedidos reales siguen pendientes.
- **Sin pasarela de pago ni cotizaciones reales:** checkout exclusivamente demostrativo.
- **Sin datos de compatibilidad validados:** el selector solo busca por nombre del vehículo, no garantiza aplicación.
- **Sin stock verificado:** no se muestra una cifra ficticia.
- Los costos de compra no se almacenan en el catálogo público.
- No afirmar que el despliegue funciona hasta compilar y comprobar en un entorno conectado a npm.
- No activar servicios pagos ni crear ramas adicionales.

## Próximo bloque

Activación de la base propia de BRIDAN y del acceso administrativo; luego inventario, pedidos reales, validación de compatibilidades y cotizaciones B2B.

## Catálogo de referencias BRIDAN

El catálogo oficial unificado del 28/12/2026 incluye 879 referencias con código (873 del ranking previo y seis nuevas) y 11 presentaciones sin SKU con referencias internas BRD-INT-0001 a BRD-INT-0011. Se conservaron los seis precios demostrativos de BRIDAN cuya presentación coincide; el resto permanece como consulta. Las nuevas referencias están disponibles en
`/catalogo` (búsqueda por código, categorías, paginación y ficha individual)
en modalidad de consulta. No se infieren precios, existencias, compatibilidad
ni imágenes. La cantidad vendida histórica no representa stock.

### Administración persistente

- `/admin`: acceso con Supabase Auth y el atributo administrativo
  `app_metadata.bridan_admin = true`, asignado exclusivamente por un operador
  autorizado del proyecto. Edición de nombre, categoría, descripción, precio,
  stock y visibilidad de las nuevas referencias. Las 11 presentaciones sin SKU se identifican con códigos internos provisionales; validar sus códigos reales antes de comercializar.
- Usar una base Supabase **dedicada a BRIDAN**; no aplicar el esquema a otros
  sistemas. Ejecutar `supabase/catalog.sql` una sola vez. RLS restringe
  escrituras e información de venta histórica a administradores autorizados.
- Configurar `BRIDAN_SUPABASE_URL` y `BRIDAN_SUPABASE_PUBLISHABLE_KEY`
  en el entorno del servidor. Sin configuración, la tienda usa el catálogo
  inicial versionado y el panel no permite gestionar datos.
- Para la carga inicial, ejecutar `node scripts/import-filter-catalog.mjs`
  con `BRIDAN_SUPABASE_SERVICE_ROLE_KEY` disponible **solo en el entorno
  privado de importación**. Es idempotente y no sobreescribe ediciones.
  No instalar la clave privilegiada en el sitio.
- Las unidades vendidas y el ranking exacto se mantienen fuera del
  repositorio público. Extraer el historial del Excel mediante
  `scripts/extract-filter-history.py`, guardar el resultado fuera del
  repositorio y suministrar su ruta con `BRIDAN_IMPORT_HISTORY_PATH`.
- Crear el usuario administrador en Supabase Auth y asignar el atributo
  administrativo desde el backend; no habilitar el registro público.
- Las referencias con código siguen siendo de consulta (incluso si tienen
  precio): no alteran el carrito, el checkout o las compras demostrativas.

## Smart Search — bloque 1

El encabezado y el catálogo comparten el motor determinista de
`lib/smart-search.ts`. La API `/api/search?q=...` usa exclusivamente el
catálogo público existente (879 referencias + 11 presentaciones), sin
dependencias nuevas ni servicios de IA. Reconoce códigos, prefijos, frases,
sinónimos, errores de una edición, modelo/marca, año y motorización. Los
resultados por vehículo son coincidencias textuales; no certifican
compatibilidad. El orden público de importación desempata coincidencias
iguales; las unidades y el ranking exacto privados nunca se exponen.
La API limita la consulta a 160 caracteres y muestra hasta ocho resultados;
la página de catálogo conserva la paginación y filtros por categoría.
El índice se reutiliza por proceso y se actualiza cada 15 segundos si se
habilita Supabase. Las últimas cinco búsquedas realizadas se conservan
únicamente en el dispositivo, con opción de borrado. No se registran
estadísticas comerciales ni se infieren existencias, imágenes o equivalencias.
El contrato `SearchEvent` permite integrar posteriormente eventos de búsqueda,
cero resultados, apertura y conversión a un adaptador administrativo autorizado.

## Rediseño comercial

Home, catálogo y ficha comparten `ProductCard`, con variante compacta
para Smart Search. La Home usa hasta 20 referencias del orden histórico
de importación y hasta 15 por carrusel de categoría, sin mostrar unidades
vendidas ni repetir referencias entre secciones. El catálogo pagina de
24 en 24 y combina filtros respaldados por los datos públicos; los campos
sin información (fabricante, año, disponibilidad) no se presentan como
filtros confirmados. Las asociaciones vehiculares requieren confirmación.
Las fichas muestran galería y ampliación únicamente si existen fotografías
reales, y conservan ilustraciones identificadas como tales. La navegación
inferior mobile integra Smart Search y no aparece en carrito/checkout.
Las 879 referencias del Excel y 11 presentaciones con referencia interna componen las 890 presentaciones del catálogo; el checkout sigue siendo demostrativo.

La regresión visual `scripts/visual-check.mjs` cubre Home, catálogo y ficha
en 360/390/430/768/1024/1440 px, ranking, filtros, orden, carouseles, ausencia
de desbordamiento, cantidad y carrito. Las pruebas existentes de búsqueda,
catálogo y checkout completan la validación.
