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

// Vercel instala solo las dependencias del Root Directory (apps/web). Si faltan las
// de la landing, se instalan desde el lockfile sin modificarlo.
const landingDir = join(repoRoot, 'apps', 'landing');
const installed = (name) =>
  [join(landingDir, 'node_modules', name), join(repoRoot, 'node_modules', name)].some((dir) => existsSync(join(dir, 'package.json')));
const missing = ['@noble/secp256k1', '@noble/hashes', 'lucide-react', 'next', '@tailwindcss/postcss'].filter((name) => !installed(name));
if (missing.length) {
  console.log(`[landing] instalando dependencias de la landing (faltan: ${missing.join(', ')})…`);
  execSync('npm install --workspace @credential-intelligence/landing --no-save --no-audit --no-fund --include=dev', {
    cwd: repoRoot,
    stdio: 'inherit'
  });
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
