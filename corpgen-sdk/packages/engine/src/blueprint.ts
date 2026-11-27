import { readFile } from 'node:fs/promises';
import { validateFluxCore } from './fluxCore.js';
import type { BlueprintDefinition } from '@morgan-blueprint/schemas';
import { isSupportedFeatureId, isSupportedIntegrationId, validateEphemeralWorkersContract } from '@morgan-blueprint/schemas';

export async function loadBlueprint(filePath: string): Promise<BlueprintDefinition> {
  const raw = await readFile(filePath, 'utf8');
  const value = JSON.parse(raw) as BlueprintDefinition;
  validateBlueprint(value);
  return value;
}

export function validateBlueprint(value: BlueprintDefinition): void {
  const missing = ['name', 'displayName', 'version', 'description', 'role', 'features', 'integrations'].filter(
    (field) => !(field in value)
  );

  if (missing.length > 0) {
    throw new Error(`Blueprint is missing required fields: ${missing.join(', ')}`);
  }

  for (const feature of value.features) {
    if (!isSupportedFeatureId(feature)) {
      throw new Error(`Unsupported feature: ${feature}`);
    }
  }

  for (const integration of Object.keys(value.integrations)) {
    if (!isSupportedIntegrationId(integration)) {
      throw new Error(`Unsupported integration: ${integration}`);
    }
  }

  if (value.ephemeralWorkers !== undefined) {
    validateEphemeralWorkersContract(value.ephemeralWorkers);
  }

  if (value.fluxCore !== undefined) {
    validateFluxCore(value.fluxCore);
  }
}
