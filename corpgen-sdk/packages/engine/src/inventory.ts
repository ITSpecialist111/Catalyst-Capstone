import { readdir, readFile, stat } from 'node:fs/promises';
import path from 'node:path';
import type { MorganInventory, MorganInventoryOptions } from './types.js';

const ignoredDirectories = new Set(['.git', '.deploy', 'dist', 'node_modules', 'coverage']);
const sourceExtensions = new Set(['.ts', '.js', '.json', '.md', '.template', '.yml', '.yaml', '.html', '.cjs', '.ps1']);
const envRegex = /process\.env\.([A-Z0-9_]+)|\b([A-Z][A-Z0-9_]{2,})=/g;
const endpointRegex = /app\.(get|post|put|delete|patch)\(['"`]([^'"`]+)['"`]/g;
const roleTerms = ['CFO', 'CorpGen', 'Morgan', 'finance', 'financial'];

async function walk(root: string, files: string[]): Promise<void> {
  const entries = await readdir(root, { withFileTypes: true });
  for (const entry of entries) {
    const fullPath = path.join(root, entry.name);
    if (entry.isDirectory()) {
      if (!ignoredDirectories.has(entry.name)) {
        await walk(fullPath, files);
      }
      continue;
    }

    if (sourceExtensions.has(path.extname(entry.name))) {
      files.push(fullPath);
    }
  }
}

export async function inventoryMorgan(options: MorganInventoryOptions): Promise<MorganInventory> {
  const files: string[] = [];
  await walk(options.sourceRoot, files);

  const maxFileSizeBytes = options.maxFileSizeBytes ?? 750_000;
  const endpoints: MorganInventory['endpoints'] = [];
  const envVars: MorganInventory['envVars'] = [];
  const roleBoundTerms: MorganInventory['roleBoundTerms'] = [];
  const sourceFiles: string[] = [];

  for (const file of files) {
    const relativeFile = path.relative(options.sourceRoot, file).replaceAll('\\', '/');
    sourceFiles.push(relativeFile);

    const fileStat = await stat(file);
    if (fileStat.size > maxFileSizeBytes) {
      continue;
    }

    const content = await readFile(file, 'utf8');

    for (const match of content.matchAll(endpointRegex)) {
      endpoints.push({ method: match[1].toUpperCase(), path: match[2], file: relativeFile });
    }

    for (const match of content.matchAll(envRegex)) {
      const name = match[1] ?? match[2];
      if (name && name.length > 2) {
        envVars.push({ name, file: relativeFile });
      }
    }

    for (const term of roleTerms) {
      if (content.toLowerCase().includes(term.toLowerCase())) {
        roleBoundTerms.push({ term, file: relativeFile });
      }
    }
  }

  return {
    sourceRoot: options.sourceRoot,
    scannedAt: new Date().toISOString(),
    filesScanned: files.length,
    sourceFiles: sourceFiles.sort(),
    endpoints,
    envVars: dedupeByNameAndFile(envVars),
    roleBoundTerms: dedupeByNameAndFile(roleBoundTerms),
    ignoredDirectories: Array.from(ignoredDirectories).sort()
  };
}

function dedupeByNameAndFile<T extends { name?: string; term?: string; file: string }>(items: T[]): T[] {
  const seen = new Set<string>();
  return items.filter((item) => {
    const key = `${item.name ?? item.term}:${item.file}`;
    if (seen.has(key)) {
      return false;
    }
    seen.add(key);
    return true;
  });
}
