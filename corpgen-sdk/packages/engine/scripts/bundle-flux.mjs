import { copyFile, mkdir } from 'node:fs/promises';

// Keep dist sufficient for the production Studio image; never copy a package tree.
const bundled = new URL('../dist/flux-runtime/', import.meta.url);
await mkdir(bundled, { recursive: true });
for (const name of ['index.cjs', 'index.d.ts', 'package.json']) {
  await copyFile(new URL(`../../flux-runtime/${name}`, import.meta.url), new URL(name, bundled));
}

const templates = new URL('../dist/flux-templates/', import.meta.url);
await mkdir(templates, { recursive: true });
for (const name of ['run.cjs', 'bindings.cjs', 'facilities-bindings.cjs', 'facilities.json', 'README.md']) {
  await copyFile(new URL(`../templates/flux/${name}`, import.meta.url), new URL(name, templates));
}
