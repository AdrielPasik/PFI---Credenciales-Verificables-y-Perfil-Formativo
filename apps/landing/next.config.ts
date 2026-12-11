import { fileURLToPath } from 'node:url';

import type { NextConfig } from 'next';

/**
 * La landing se publica bajo `/landing` dentro del proyecto web existente
 * (ver `apps/web/scripts/embed-landing.mjs`). `LANDING_BASE_PATH=""` permite
 * servirla en la raíz para desarrollo aislado.
 */
const basePath = process.env.LANDING_BASE_PATH ?? '/landing';

// Sitio 100 % estático: `next build` genera `out/` y no hay servidor ni llamadas a la API.
const nextConfig: NextConfig = {
  output: 'export',
  basePath,
  env: { NEXT_PUBLIC_BASE_PATH: basePath },
  images: { unoptimized: true },
  trailingSlash: false,
  // Raíz del monorepo (evita que Next tome otro package-lock de la máquina).
  turbopack: { root: fileURLToPath(new URL('../..', import.meta.url)) }
};

export default nextConfig;
