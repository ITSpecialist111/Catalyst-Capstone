import { cp, mkdir, rm } from 'node:fs/promises';
import path from 'node:path';

const repoRoot = process.cwd();
const outputRoot = path.resolve(process.argv[2] || '.generated/dashboard-context');

await rm(outputRoot, { recursive: true, force: true });
await mkdir(outputRoot, { recursive: true });

const entries = [
  'package.json',
  'package-lock.json',
  'tsconfig.base.json',
  'Dockerfile.dashboard',
  '.dockerignore',
  'DESIGN.md',
  'examples',
  'templates',
  'packages/schemas',
  'packages/engine',
  'packages/flux-runtime/index.cjs',
  'packages/flux-runtime/index.d.ts',
  'packages/flux-runtime/package.json',
  'packages/cli',
  'packages/wizard',
  'packages/wizard-server'
];

for (const entry of entries) {
  await cp(path.join(repoRoot, entry), path.join(outputRoot, entry), {
    recursive: true,
    filter: (source) => {
      const normalized = source.replace(/\\/g, '/');
      return !/\/(node_modules|dist|\.turbo|\.vite)(\/|$)/.test(normalized) && !normalized.endsWith('.tsbuildinfo');
    }
  });
}

console.log(JSON.stringify({ ok: true, outputRoot }, null, 2));
