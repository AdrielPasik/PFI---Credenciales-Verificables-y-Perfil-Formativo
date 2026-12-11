# Publicación de la landing en el Vercel existente

La landing se publica en **https://scopeedu.technology/landing** desde el proyecto de Vercel que ya
sirve el dominio (`pfi-credenciales-verificables-y-perfil-formativo`, Root Directory `apps/web`).
No se crea otro proyecto.

## Cómo funciona
- `apps/landing` sigue siendo una app independiente: export estático de Next con `basePath: '/landing'`.
- `apps/web` tiene un `prebuild` (`scripts/embed-landing.mjs`) que compila la landing y copia `out/` en
  `apps/web/public/landing/` (no versionado). Cada `npm run build` de la web, en Vercel o local, la regenera.
- `apps/web/next.config.ts` reescribe `/landing` → `/landing/index.html` y la imagen OG se publica como `/landing/og.png`.
- La landing no llama a la API, a la base, al servicio de IA ni a la red blockchain: funciona con AWS apagado.

## Publicar (cuando se autorice)
1. Mergear `landing/showcase` en `main` (o hacer un deploy de producción de esa rama desde Vercel).
2. Vercel compila `apps/web` como siempre; el `prebuild` incorpora la landing. No hay cambios de configuración.
3. Verificar `https://scopeedu.technology/landing`, `/landing#recorrido-objetivo` y `/landing/og.png`.
4. Refrescar la tarjeta en LinkedIn Post Inspector.

## Apagado de AWS
- En Vercel → Environment Variables (Production) agregar `SCOPE_ARCHIVE_MODE=true` y redeployar. Redirige (307,
  reversible) `/`, `/login`, `/register`, `/wallet/*`, `/issuer/*`, `/verify/*`, `/share/*`, `/admin/*` y
  recuperación de contraseña a `/landing`, con el paso del recorrido correspondiente. `/_next/*`, `/icon.png` y
  `/landing/*` no se tocan.
- Sin esa variable, la app original sigue funcionando igual que hoy.

## DID del emisor (`api.scopeedu.technology`)
- El DID archivado está en `apps/web/public/did-archive/issuers/055bb876-…/did.json`, idéntico byte a byte
  (sha256 `c4f5c055…`) al que sirve hoy la API.
- `next.config.ts` lo sirve **solo** cuando el host es `api.scopeedu.technology`, en la ruta original
  `/did/issuers/<id>/did.json`, con `Content-Type: application/did+ld+json`.
- Para activarlo, al apagar AWS: agregar el dominio `api.scopeedu.technology` a este mismo proyecto de Vercel y
  cambiar su registro DNS (hoy apunta al ALB de AWS) al CNAME que indique Vercel. Hasta entonces no tiene efecto.

## Pendiente para el dominio (no ejecutado)
- [ ] Merge o deploy de producción (`/landing` publicada).
- [ ] `SCOPE_ARCHIVE_MODE=true` en Production al apagar AWS.
- [ ] Agregar `api.scopeedu.technology` al proyecto y cambiar su DNS (bajar antes el TTL).
- [ ] Comprobar que el DID resuelve con el mismo sha256 desde Vercel.
- [ ] Recién entonces apagar ALB/ECS.
