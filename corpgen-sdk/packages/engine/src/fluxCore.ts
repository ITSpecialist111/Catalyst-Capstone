import { readFileSync } from 'node:fs';
import { createRequire } from 'node:module';
import type { FluxCoreDefinition } from '@morgan-blueprint/schemas';
import type { GeneratedFile } from './types.js';

const require = createRequire(import.meta.url);
function runtime(): typeof import('../../flux-runtime/index.js') {
  return require('./flux-runtime/index.cjs');
}

export function validateFluxCore(value: unknown): asserts value is FluxCoreDefinition {
  if (!value || typeof value !== 'object' || Array.isArray(value) || Object.keys(value).length !== 2 ||
    !('manifest' in value) || !('packs' in value)) {
    throw new Error('fluxCore must contain exactly manifest and packs; operator bindings are separate.');
  }
  runtime().validateDefinition(value.manifest, value.packs);
  const { manifest, packs } = value as FluxCoreDefinition;
  if (packs.some(pack => !manifest.packIds.includes(pack.id))) {
    throw new Error('fluxCore.packs must contain only packs selected by manifest.packIds.');
  }
}

function asset(folder: 'flux-runtime' | 'flux-templates', name: string, path: string): GeneratedFile {
  return { path, content: readFileSync(new URL(`./${folder}/${name}`, import.meta.url), 'utf8') };
}

export function renderFluxCore(definition: FluxCoreDefinition): { version: string; files: GeneratedFile[] } {
  validateFluxCore(definition);
  const { manifest, packs } = definition;
  // Only these built-in connections have public demo fixtures. Grants are fixed in the operator template.
  const facilities = packs.some(p => p.capabilities.some(c => ['fixture-work-orders', 'fixture-contracts'].includes(c.connection)));
  return {
    version: runtime().VERSION,
    files: [
      { path: 'domain/manifest.json', content: JSON.stringify(manifest, null, 2) + '\n' },
      { path: 'domain/packs.json', content: JSON.stringify(packs, null, 2) + '\n' },
      asset('flux-templates', 'run.cjs', 'src/run.cjs'),
      asset('flux-templates', facilities ? 'facilities-bindings.cjs' : 'bindings.cjs', 'operator/bindings.cjs'),
      ...(facilities ? [asset('flux-templates', 'facilities.json', 'operator/facilities.json')] : []),
      asset('flux-templates', 'README.md', 'README.md'),
      ...['index.cjs', 'index.d.ts', 'package.json'].map(name => asset('flux-runtime', name, `vendor/flux-runtime/${name}`))
    ]
  };
}
