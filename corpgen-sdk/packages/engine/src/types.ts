import type { BlueprintDefinition } from '@morgan-blueprint/schemas';

export interface GeneratedFile {
  path: string;
  content: string;
}

export interface GenerationPlan {
  blueprint: BlueprintDefinition;
  files: GeneratedFile[];
  lock: {
    generatedAt: string;
    blueprintVersion: string;
    templatePacks: Array<{ id: string; version: string }>;
    integrations: string[];
  };
}

export interface MorganInventoryOptions {
  sourceRoot: string;
  maxFileSizeBytes?: number;
}

export interface MorganInventory {
  sourceRoot: string;
  scannedAt: string;
  filesScanned: number;
  sourceFiles: string[];
  endpoints: Array<{ method: string; path: string; file: string }>;
  envVars: Array<{ name: string; file: string }>;
  roleBoundTerms: Array<{ term: string; file: string }>;
  ignoredDirectories: string[];
}

export interface CapabilityTrace {
  id: string;
  capability: string;
  category: string;
  morganSources: string[];
  schema: string;
  templatePack: string;
  wizardStep: string;
  generatedFiles: string[];
  verification: string;
}

export interface NothingLostRow extends CapabilityTrace {
  observedSources: string[];
  missingSources: string[];
  coverage: 'observed' | 'partial' | 'missing';
}
