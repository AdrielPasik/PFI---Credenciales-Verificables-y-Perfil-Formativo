# Checklist de publicación (no ejecutado)

Cada paso requiere autorización explícita de Adriel. Nada de esto se hizo todavía.

## 1. Proyecto Vercel nuevo
- [ ] Crear un proyecto **nuevo** en Vercel importando el repositorio (no reutilizar proyectos existentes).
- [ ] Root Directory: `apps/landing`. Framework: Next.js. Install: `npm ci` (desde la raíz del monorepo). Build: `npm run build`. Output: lo maneja Next (`output: 'export'` → `out/`).
- [ ] Variable `NEXT_PUBLIC_SITE_URL` = URL final con protocolo (define `og:image` y la canónica). Sin ella se usa `https://scopeedu.technology`.
- [ ] Primer deploy en la URL `*.vercel.app`; revisar el sitio, la navegación por pasos y `/<url>/opengraph-image` (debe responder `image/png`; lo fija `vercel.json`).
- [ ] Validar la tarjeta con el Post Inspector de LinkedIn sobre la URL de preview.

## 2. DID Documents públicos (preservación)
El DID del emisor es `did:web:api.scopeedu.technology:did:issuers:055bb876-b98d-4925-a38c-e7e65aeea535`, que resuelve a
`https://api.scopeedu.technology/did/issuers/055bb876-b98d-4925-a38c-e7e65aeea535/did.json`.
- [ ] Copiar el `did.json` archivado (`Scope-Archivo/publico/did/055bb876-…/did.json`, sha256 `c4f5c055…`) sin modificar ni un byte.
- [ ] Servirlo desde el mismo host `api.scopeedu.technology` y la misma ruta: agregar ese subdominio al proyecto Vercel (o a un proyecto estático mínimo separado) con el archivo en `public/did/issuers/<id>/did.json` y `Content-Type: application/did+json` o `application/json`.
- [ ] Verificar: el hash del archivo servido coincide con el archivado, y el test `historical.test.ts` sigue pasando.
- [ ] Viable solo mientras el dominio siga bajo control de Adriel. Las verificaciones on-chain en Base Sepolia no dependen de AWS.

## 3. Dominio
- [ ] Antes de apagar AWS: bajar el TTL de los registros DNS de `scopeedu.technology` y `api.scopeedu.technology` (p. ej. 300 s) con 24 h de anticipación.
- [ ] Agregar `scopeedu.technology` (y `www`) al proyecto Vercel; copiar los registros que Vercel indique (A/CNAME y verificación TXT).
- [ ] Cambiar los registros en el proveedor DNS; esperar emisión del certificado; comprobar HTTPS en ambos hosts.
- [ ] Redirecciones de rutas viejas de la app (`/login`, `/wallet`, `/verify`, `/issuer/*`) hacia `/` o `/#recorrido-verificacion`, en `vercel.json`.
- [ ] Recién entonces apagar el ALB/ECS. Mantener el respaldo del archivo.

## 4. Verificación posterior
- [ ] Sitio, tema claro/oscuro y móvil en el dominio final.
- [ ] `og:image` absoluta apuntando al dominio final; LinkedIn Post Inspector refrescado.
- [ ] El DID resuelve y la autoría de la credencial sigue comprobándose en el navegador.
