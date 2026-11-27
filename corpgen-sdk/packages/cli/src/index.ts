#!/usr/bin/env node
import path from 'node:path';
import {
  assessProductionReadiness,
  createGenerationPlan,
  inventoryMorgan,
  loadBlueprint,
  renderNothingLostMatrix,
  writeGenerationPlan,
  writeInventoryArtifacts
} from '@morgan-blueprint/engine';

const [command, ...args] = process.argv.slice(2);
const invocationRoot = process.env.INIT_CWD ?? process.env.npm_config_local_prefix ?? process.cwd();

async function main(): Promise<void> {
  switch (command) {
    case 'validate': {
      const blueprintPath = requireArg(args[0], 'blueprint path');
      const blueprint = await loadBlueprint(resolveCliPath(blueprintPath));
      console.log(JSON.stringify({ ok: true, name: blueprint.name, features: blueprint.features }, null, 2));
      return;
    }
    case 'plan': {
      const blueprintPath = requireArg(args[0], 'blueprint path');
      const blueprint = await loadBlueprint(resolveCliPath(blueprintPath));
      const plan = createGenerationPlan(blueprint);
      console.log(JSON.stringify({ files: plan.files.map((file) => file.path), lock: plan.lock }, null, 2));
      return;
    }
    case 'generate': {
      const blueprintPath = requireArg(args[0], 'blueprint path');
      const outputRoot = requireArg(args[1], 'output root');
      const resolvedOutputRoot = resolveCliPath(outputRoot);
      const blueprint = await loadBlueprint(resolveCliPath(blueprintPath));
      const plan = createGenerationPlan(blueprint);
      await writeGenerationPlan(plan, resolvedOutputRoot);
      console.log(JSON.stringify({ ok: true, outputRoot: resolvedOutputRoot, files: plan.files.length }, null, 2));
      return;
    }
    case 'production-readiness': {
      const blueprintPath = requireArg(args[0], 'blueprint path');
      const blueprint = await loadBlueprint(resolveCliPath(blueprintPath));
      console.log(JSON.stringify(assessProductionReadiness(blueprint), null, 2));
      return;
    }
    case 'inventory-morgan': {
      const sourceRoot = requireArg(args[0], 'Morgan source root');
      const inventory = await inventoryMorgan({ sourceRoot: resolveCliPath(sourceRoot) });
      console.log(JSON.stringify(inventory, null, 2));
      return;
    }
    case 'matrix': {
      const sourceRoot = requireArg(args[0], 'Morgan source root');
      const inventory = await inventoryMorgan({ sourceRoot: resolveCliPath(sourceRoot) });
      console.log(renderNothingLostMatrix(inventory));
      return;
    }
    case 'export-morgan-inventory': {
      const sourceRoot = requireArg(args[0], 'Morgan source root');
      const outputRoot = requireArg(args[1], 'output root');
      const resolvedOutputRoot = resolveCliPath(outputRoot);
      const inventory = await inventoryMorgan({ sourceRoot: resolveCliPath(sourceRoot) });
      await writeInventoryArtifacts(inventory, resolvedOutputRoot);
      console.log(
        JSON.stringify(
          {
            ok: true,
            outputRoot: resolvedOutputRoot,
            filesScanned: inventory.filesScanned,
            endpoints: inventory.endpoints.length,
            envVars: inventory.envVars.length
          },
          null,
          2
        )
      );
      return;
    }
    default:
      printHelp();
  }
}

function requireArg(value: string | undefined, label: string): string {
  if (!value) {
    throw new Error(`Missing ${label}.`);
  }
  return value;
}

function resolveCliPath(value: string): string {
  return path.resolve(invocationRoot, value);
}

function printHelp(): void {
  console.log(`Morgan Agent Blueprint CLI

Commands:
  validate <blueprint.json>
  plan <blueprint.json>
  generate <blueprint.json> <output-root>
  production-readiness <blueprint.json>
  inventory-morgan <morgan-source-root>
  matrix <morgan-source-root>
  export-morgan-inventory <morgan-source-root> <output-root>
`);
}

main().catch((error: unknown) => {
  console.error(error instanceof Error ? error.message : String(error));
  process.exitCode = 1;
});
