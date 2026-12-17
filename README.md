# DSN Dental Supply Norte · Sitio web EIGHTEETH

Sitio en español de México para descubrir, comparar, cotizar y comprar los equipos del **Catálogo EIGHTEETH 2026**. Lo opera DSN Dental Supply Norte, distribuidor autorizado EIGHTEETH.

## Qué incluye

| Ruta | Función |
|---|---|
| `/` | Inicio: escenas de producto, especialidades, Helios 500 vs 680, recorrido de Acuvision X, buscador de referencias, destacados y catálogo |
| `/productos`, `/productos/[categoria]` | Catálogo con búsqueda instantánea, filtros, orden, vista de cuadrícula o lista, favoritos, historial y URL compartible |
| `/productos/[categoria]/[modelo]` | Ficha por modelo: galería con zoom, variantes (`?v=`), puntas (`?ref=`), especificaciones, contenido, notas y relacionados |
| `/productos/[categoria]/[modelo]/ficha` | Resumen técnico del catálogo, imprimible o guardable como PDF |
| `/comparar?ids=a,b` | Comparador de 2 a 4 equipos, «solo diferencias», exportación a PDF y cotización conjunta |
| `/descargas?p=N` | Visor de las 61 páginas, índice por modelo, descarga del PDF original y resúmenes técnicos |
| `/cotizacion` | Selección con dos caminos: **solicitar cotización** o **comprar en línea** (solo artículos con precio) |
| `/solicitud/[folio]`, `/pedido/[folio]` | Confirmación con folio, estado y resumen descargable |
| `/admin` | Panel privado: solicitudes y pedidos, precios, destacados y archivado, datos del negocio, historial y exportación CSV |

## Arquitectura

- **Next.js 16 (App Router) + TypeScript**, CSS propio con variables de diseño, fuentes Manrope e Inter autoalojadas.
- **Una sola fuente de datos**: `data-source/*.json` (extracción del catálogo con página y folio) → `npm run data` → `src/data/catalog.json` y `src/data/lite.json`.
- **Supabase** (proyecto `dsn-dental-supply-norte`): tablas `requests`, `prices`, `product_flags`, `settings`, `audit_log`, `admins`, `app_secrets`, todas con RLS. El público solo escribe mediante las funciones `submit_quote` y `submit_order`, que validan datos, evitan duplicados con una clave de idempotencia y calculan el total del pedido con los precios de la base. Migración en `supabase/migrations/`.
- **Pagos**: Mercado Pago Checkout Pro. Sin `MERCADOPAGO_ACCESS_TOKEN`, los pedidos se registran como «pendiente de pago» y DSN envía instrucciones; nunca se simula un cobro. El webhook consulta el pago directamente en Mercado Pago antes de registrarlo.
- **Modo local**: si faltan las variables de Supabase, las solicitudes se guardan en `.data/store.json` con las mismas reglas (solo para desarrollo).

## Puesta en marcha

```bash
npm install
cp .env.example .env.local   # completa las variables
npm run dev                   # http://localhost:3000
npm run build && npm start    # producción
BASE=http://localhost:3000 npm run e2e   # pruebas de aceptación con Playwright
```

## Variables de entorno

| Variable | Uso |
|---|---|
| `NEXT_PUBLIC_SITE_URL` | Dominio público (canónicas, sitemap, regreso de pagos) |
| `NEXT_PUBLIC_SUPABASE_URL`, `NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY` | Conexión a Supabase. La clave publicable es pública por diseño; la seguridad la da RLS |
| `PAYMENT_WEBHOOK_SECRET` | Debe coincidir con `app_secrets.webhook_secret` en Supabase |
| `MERCADOPAGO_ACCESS_TOKEN` | Credencial de producción de Mercado Pago (opcional) |

## Administración

1. Entra a `/admin` y crea tu cuenta con el correo dado de alta como administrador; confirma el correo.
2. Para agregar otro administrador, en Supabase → SQL: `insert into admins(email) values ('correo@dominio.com');`
3. En **Precios** captura el precio en MXN de cada artículo. Sin precio, el artículo solo se cotiza.
4. En **Datos del negocio** captura WhatsApp, teléfono, correo, ciudad y horario. Un campo vacío oculta ese canal.

Las especificaciones se editan en `data-source/` y se publican con un nuevo despliegue, para conservar la trazabilidad de cada dato con su página del catálogo.

## Pendientes que dependen del negocio

- Precios y disponibilidad (panel → Precios).
- Datos de contacto (panel → Datos del negocio).
- Credencial de Mercado Pago y URL de notificación `https://TU-DOMINIO/api/payments/mercadopago`.
- Envío de correos automáticos al recibir solicitudes (no configurado; las solicitudes se consultan en el panel).
- Aviso de privacidad: revisar con asesor legal y completar domicilio.
- Manuales de usuario y certificaciones: el catálogo no los incluye.
