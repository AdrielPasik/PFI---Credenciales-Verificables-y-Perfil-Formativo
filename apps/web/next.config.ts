import type { NextConfig } from 'next';

/**
 * Modo archivo: cuando la infraestructura de AWS se apague, las pantallas que
 * dependen de la API (login, wallet, emisor, verificación) llevan a la landing.
 * Se activa con `SCOPE_ARCHIVE_MODE=true` en Vercel; por defecto no cambia nada.
 */
const archiveMode = process.env.SCOPE_ARCHIVE_MODE === 'true';

/** Host del DID técnico del emisor. Solo aplica si ese dominio se agrega a este proyecto. */
const DID_HOST = 'api.scopeedu.technology';

const nextConfig: NextConfig = {
  async headers() {
    return [
      {
        // El enlace de recuperacion lleva un secreto en el fragmento. El fragmento no
        // viaja al servidor, pero el navegador podria filtrarlo via `Referer` hacia
        // recursos o enlaces externos, y una copia en cache lo dejaria expuesto:
        // `no-referrer` y `no-store` se aplican SOLO a esta ruta, sin tocar el resto.
        source: '/reset-password',
        headers: [
          { key: 'Referrer-Policy', value: 'no-referrer' },
          { key: 'Cache-Control', value: 'no-store, max-age=0' }
        ]
      },
      {
        // La imagen Open Graph de la landing se exporta sin extensión.
        source: '/landing/opengraph-image',
        headers: [{ key: 'Content-Type', value: 'image/png' }]
      },
      {
        // DID Documents archivados, pedidos por la ruta original en el host del DID:
        // mismo tipo de contenido que servía la API.
        source: '/did/issuers/:issuer/did.json',
        has: [{ type: 'host', value: DID_HOST }],
        headers: [
          { key: 'Content-Type', value: 'application/did+ld+json; charset=utf-8' },
          { key: 'Access-Control-Allow-Origin', value: '*' }
        ]
      },
      {
        source: '/did-archive/:path*',
        headers: [
          { key: 'Content-Type', value: 'application/did+ld+json; charset=utf-8' },
          { key: 'Access-Control-Allow-Origin', value: '*' }
        ]
      }
    ];
  },

  async rewrites() {
    return {
      beforeFiles: [
        // did:web resuelve a https://api.scopeedu.technology/did/issuers/<id>/did.json.
        {
          source: '/did/issuers/:issuer/did.json',
          has: [{ type: 'host', value: DID_HOST }],
          destination: '/did-archive/issuers/:issuer/did.json'
        }
      ],
      afterFiles: [
        // La landing es un export estático en public/landing: su página es index.html.
        { source: '/landing', destination: '/landing/index.html' }
      ],
      fallback: []
    };
  },

  async redirects() {
    if (!archiveMode) return [];
    const toLanding = (source: string, hash = '') => ({ source, destination: `/landing${hash}`, permanent: false });
    return [
      toLanding('/'),
      toLanding('/login'),
      toLanding('/register'),
      toLanding('/forgot-password'),
      toLanding('/reset-password'),
      toLanding('/institutional-access-pending'),
      toLanding('/admin/:path*'),
      toLanding('/wallet', '#recorrido-wallet'),
      toLanding('/wallet/:path*', '#recorrido-wallet'),
      toLanding('/issuer', '#recorrido-emision'),
      toLanding('/issuer/:path*', '#recorrido-emision'),
      toLanding('/verify', '#recorrido-verificacion'),
      toLanding('/verify/:path*', '#recorrido-verificacion'),
      toLanding('/share/:path*')
    ];
  }
};

export default nextConfig;
