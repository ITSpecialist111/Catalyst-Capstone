import { mkdir, readdir, writeFile } from 'node:fs/promises';
import path from 'node:path';
import type { GenerationPlan } from './types.js';

export async function writeGenerationPlan(plan: GenerationPlan, outputRoot: string): Promise<void> {
  if (plan.blueprint.fluxCore) {
    await mkdir(outputRoot, { recursive: true });
    if ((await readdir(outputRoot)).length) {
      throw new Error('Generate a Flux core into a new or empty folder; existing operator files are never replaced.');
    }
  }
  for (const file of plan.files) {
    const target = path.join(outputRoot, file.path);
    await mkdir(path.dirname(target), { recursive: true });
    await writeFile(target, file.content, { encoding: 'utf8', flag: plan.blueprint.fluxCore ? 'wx' : 'w' });
  }

  await writeFile(path.join(outputRoot, 'templates.lock.json'), JSON.stringify(plan.lock, null, 2), 'utf8');
  // Portable outputs contain only the selected definition, never legacy deployment metadata.
  if (plan.blueprint.fluxCore) return;
  await writeFile(
    path.join(outputRoot, 'blueprint.generated.json'),
    JSON.stringify({ blueprint: plan.blueprint, files: plan.files.map((file) => file.path) }, null, 2),
    'utf8'
  );
}
