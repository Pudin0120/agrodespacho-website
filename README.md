# Agrodespacho — AGRO / NEXUS

Sitio comercial estático, independiente del ERP `Pudin0120/agrodespacho`. No contiene credenciales, información de clientes ni conexiones a Supabase. El laboratorio es una simulación en memoria. No es el ERP de producción.

## Desarrollo

Requiere Node.js 20+ y Python 3 para el servidor local. No hay dependencias de ejecución.

```sh
npm test
npm run build
npm run dev
```

Abrir `http://localhost:8080`. Para comprobar la versión compilada: `python3 -m http.server 8080 --directory dist`.

## Publicación independiente

**Dominio de producción:** https://agrodespacho-website.pepeel0120.workers.dev/. El proyecto está conectado a Cloudflare Workers Static Assets desde `main`; `wrangler.jsonc` sirve `dist`. Build: `npm run build`; deploy: `npx wrangler deploy`. El origen canónico se configura automáticamente durante la compilación; `PUBLIC_SITE_URL` permite sustituirlo si se cambia de dominio.

El repositorio público `Pudin0120/agrodespacho-website` aloja únicamente este sitio comercial. Para una nueva instalación, crear un repositorio vacío. No inicializar con README si se va a importar este historial. Desde el proyecto:

```sh
git remote add origin https://github.com/Pudin0120/agrodespacho-website.git
git push -u origin main
```

Si se recibió el archivo `.bundle`, recuperar primero el repositorio con `git clone agrodespacho-website.bundle agrodespacho-website`.

Cloudflare Pages con Git: conectar el repositorio nuevo, rama `main`, preset None, comando `npm run build`, salida `dist`, raíz `/`. Si Cloudflare ofrece Workers Static Assets como opción predeterminada para proyectos nuevos, también se puede publicar `dist` mediante ese flujo. Mantener HTTPS y comprobar la URL asignada. Para SEO, configurar `PUBLIC_SITE_URL` con el origen HTTPS confirmado y volver a construir: el build genera canonical, hreflang, sitemap y URL absoluta de la imagen social. No se presupone que el subdominio `agrodespacho-website.pages.dev` esté disponible.

Alternativamente, utilizar Direct Upload con el ZIP de producción en un proyecto nuevo compatible. Cloudflare Pages no permite convertir posteriormente un proyecto Direct Upload en uno con Git integrado; elegir Git desde el principio si se desea la actualización automática.

## Contenido y alcance

- Landing responsive, SVG cartográfico original, tarjetas de capacidades, sectores, calculadora hipotética, proceso de implementación, preguntas frecuentes y contacto.
- Demo: inventario por lote, reservas, registro de salida y entrega, indicadores, trazabilidad y venta/transportes. Los datos no persisten. No genera facturas ni transmite al RNDC.
- El formulario prepara enlaces de correo y WhatsApp después del consentimiento. No se envían mensajes automáticamente; los datos no se guardan en el sitio. Se reutilizan los datos de contacto comerciales conocidos de Joseff, que deben ratificarse antes de publicación pública.
- Página comercial en inglés; laboratorio en español. No se promete integración fiscal ni certificaciones.
- CSP y otros encabezados para Cloudflare Pages (`public/_headers`). No se utilizan fuentes, librerías o analítica externas.

## Verificación

`npm test` comprueba consistencia de cantidades, ciclo de despacho, validación de entradas, cálculo de impacto y estructura. `npm run build` prepara `dist`. Para navegador: `pip install playwright`, `python -m playwright install chromium`, `npm run build`, `SCREENSHOT_DIR=. python tests/browser_check.py`. La prueba abre un servidor local, salvo `OFFLINE_DOM=1`, que carga HTML/CSS/JS directamente en el DOM para pruebas aisladas; esta opción no valida HTTP, módulos servidos ni CSP. No se ha realizado Lighthouse de producción. Las pruebas no certifican accesibilidad, integración productiva ni cumplimiento normativo.

## Referentes investigados

- AGRIVI: especialización y segmentación de clientes, https://www.agrivi.com/products/farm-management-software
- Aptean: ERP de productos frescos, trazabilidad, inventario perecedero, https://www.aptean.com/en-US/solutions/erp/fresh-produce-erp
- Produce Pro: integración ERP y gestión de almacenes, https://producepro.com/software/
- project44: visibilidad y narrativa de cadena de suministro, https://www.project44.com/platform/visibility/

El sitio no copia recursos, marcas ni diseños de estas empresas. El enfoque diferencial se basa en el contexto de despacho y comercialización agrícola colombiano.
