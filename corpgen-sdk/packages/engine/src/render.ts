import type { BlueprintDefinition } from '@morgan-blueprint/schemas';
import { createBlueprintFiles } from './generatorTemplates.js';
import { renderFluxCore } from './fluxCore.js';
import type { GenerationPlan } from './types.js';

export function createGenerationPlan(blueprint: BlueprintDefinition): GenerationPlan {
  if (blueprint.fluxCore !== undefined) {
    const { files, version } = renderFluxCore(blueprint.fluxCore);
    return {
      blueprint, files,
      lock: {
        generatedAt: new Date().toISOString(), blueprintVersion: blueprint.version,
        templatePacks: [{ id: 'flux-runtime', version }], integrations: []
      }
    };
  }
  const activeIntegrations = Object.entries(blueprint.integrations)
    .filter(([, enabled]) => enabled)
    .map(([name]) => name)
    .sort();

  return {
    blueprint,
    files: createBlueprintFiles(blueprint),
    lock: {
      generatedAt: new Date().toISOString(),
      blueprintVersion: blueprint.version,
      templatePacks: [
        { id: 'platform', version: '0.1.0' },
        { id: blueprint.role.id, version: '0.1.0' }
      ],
      integrations: activeIntegrations
    }
  };
}
