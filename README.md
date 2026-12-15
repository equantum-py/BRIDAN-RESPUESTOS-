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

- **Sin PostgreSQL, administración, inventario ni pedidos persistentes.**
- **Sin pasarela de pago ni cotizaciones reales:** botón de finalizar pedido deshabilitado intencionalmente.
- **Sin datos de compatibilidad validados:** el selector solo busca por nombre del vehículo, no garantiza aplicación.
- **Sin stock verificado:** no se muestra una cifra ficticia.
- Los costos de compra no se almacenan en el catálogo público.
- No afirmar que el despliegue funciona hasta compilar y comprobar en un entorno conectado a npm.
- No activar servicios pagos ni crear ramas adicionales.

## Próximo bloque

Persistencia PostgreSQL, inventario, gestión administrativa, pedidos, validación de compatibilidades y cotizaciones B2B.
