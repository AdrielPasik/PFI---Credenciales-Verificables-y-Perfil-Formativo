// Incorpora la landing estática (apps/landing) en el build de la web, bajo /landing.
// Se ejecuta como `prebuild`: en Vercel y en local, cada `npm run build` la regenera
// desde su fuente. La salida copiada no se versiona (ver .gitignore).
import { execSync } from 'node:child_process';
import { cpSync, existsSync, rmSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';

const webDir = join(dirname(fileURLToPath(import.meta.url)), '..');
const repoRoot = join(webDir, '..', '..');
const landingOut = join(repoRoot, 'apps', 'landing', 'out');
const target = join(webDir, 'public', 'landing');

if (process.env.SKIP_LANDING_EMBED === 'true') {
  console.log('[landing] SKIP_LANDING_EMBED=true: no se incorpora la landing.');
  process.exit(0);
}

console.log('[landing] compilando apps/landing con base /landing…');
execSync('npm run build --workspace @credential-intelligence/landing', {
  cwd: repoRoot,
  stdio: 'inherit',
  env: { ...process.env, LANDING_BASE_PATH: '/landing' }
});

if (!existsSync(join(landingOut, 'index.html'))) {
  throw new Error('[landing] el build no generó apps/landing/out/index.html');
}

rmSync(target, { recursive: true, force: true });
cpSync(landingOut, target, { recursive: true });
console.log(`[landing] incorporada en ${target}`);
