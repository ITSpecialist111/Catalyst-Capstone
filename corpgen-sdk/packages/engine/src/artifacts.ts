import { mkdir, writeFile } from 'node:fs/promises';
import path from 'node:path';
import { createNothingLostRows } from './capabilities.js';
import type { GeneratedFile, MorganInventory } from './types.js';

export function createInventoryArtifacts(inventory: MorganInventory): GeneratedFile[] {
  const rows = createNothingLostRows(inventory);
  return [
    {
      path: 'morgan-inventory.json',
      content: JSON.stringify(inventory, null, 2)
    },
    {
      path: 'endpoint-catalog.json',
      content: JSON.stringify(sortByPath(inventory.endpoints), null, 2)
    },
    {
      path: 'env-catalog.json',
      content: JSON.stringify(sortEnvCatalog(inventory.envVars), null, 2)
    },
    {
      path: 'role-bound-terms.json',
      content: JSON.stringify(inventory.roleBoundTerms, null, 2)
    },
    {
      path: 'nothing-lost-matrix.md',
      content: renderNothingLostMatrix(inventory)
    },
    {
      path: 'nothing-lost-matrix.json',
      content: JSON.stringify(rows, null, 2)
    }
  ];
}

export async function writeInventoryArtifacts(inventory: MorganInventory, outputRoot: string): Promise<void> {
  for (const artifact of createInventoryArtifacts(inventory)) {
    const target = path.join(outputRoot, artifact.path);
    await mkdir(path.dirname(target), { recursive: true });
    await writeFile(target, artifact.content, 'utf8');
  }
}

export function renderNothingLostMatrix(inventory: MorganInventory): string {
  const rows = createNothingLostRows(inventory);
  const lines = [
    '# Morgan Nothing-Lost Matrix',
    '',
    `Scanned: ${inventory.scannedAt}`,
    `Source: ${inventory.sourceRoot}`,
    `Files scanned: ${inventory.filesScanned}`,
    '',
    '| Status | Capability | Category | Morgan source | Blueprint schema | Template pack | Wizard step | Generated file | Verification |',
    '| --- | --- | --- | --- | --- | --- | --- | --- | --- |'
  ];

  for (const row of rows) {
    lines.push(
      [
        row.coverage,
        row.capability,
        row.category,
        row.morganSources.join('<br>'),
        row.schema,
        row.templatePack,
        row.wizardStep,
        row.generatedFiles.join('<br>'),
        row.verification
      ]
        .map(escapeMarkdownCell)
        .join(' | ')
        .replace(/^/, '| ')
        .replace(/$/, ' |')
    );
  }

  lines.push('', '## Missing Source Follow-Up', '');
  const missing = rows.filter((row) => row.missingSources.length > 0);
  if (missing.length === 0) {
    lines.push('All canonical Morgan source files were observed in this scan.');
  } else {
    for (const row of missing) {
      lines.push(`- ${row.id}: ${row.missingSources.join(', ')}`);
    }
  }

  return `${lines.join('\n')}\n`;
}

function sortByPath<T extends { path: string; method?: string }>(items: T[]): T[] {
  return [...items].sort((left, right) => `${left.path}:${left.method ?? ''}`.localeCompare(`${right.path}:${right.method ?? ''}`));
}

function sortEnvCatalog(items: Array<{ name: string; file: string }>): Array<{ name: string; files: string[] }> {
  const byName = new Map<string, Set<string>>();
  for (const item of items) {
    const files = byName.get(item.name) ?? new Set<string>();
    files.add(item.file);
    byName.set(item.name, files);
  }

  return Array.from(byName.entries())
    .map(([name, files]) => ({ name, files: Array.from(files).sort() }))
    .sort((left, right) => left.name.localeCompare(right.name));
}

function escapeMarkdownCell(value: string): string {
  return value.replaceAll('|', '\\|').replaceAll('\n', '<br>');
}
