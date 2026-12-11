import { fileURLToPath } from 'node:url';

import type { NextConfig } from 'next';

// Sitio 100 % estático: `next build` genera `out/` y no hay servidor ni llamadas a la API.
const nextConfig: NextConfig = {
  output: 'export',
  images: { unoptimized: true },
  trailingSlash: false,
  // Raíz del monorepo (evita que Next tome otro package-lock de la máquina).
  turbopack: { root: fileURLToPath(new URL('../..', import.meta.url)) }
};

export default nextConfig;
