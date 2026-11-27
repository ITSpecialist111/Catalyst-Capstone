# Private Artifacts

This repository is intended to contain the complete Morgan Agent Blueprint source workspace, including project dotfolders such as `.github`, `.foundry`, `.vscode`, and other non-secret configuration.

The following local artifacts are intentionally not committed as plaintext:

- `.env` and `.env.*` files, because they may contain tenant IDs, endpoints, secrets, or developer-specific configuration.
- `node_modules`, `dist`, coverage output, logs, and TypeScript incremental build cache files.
- `.generated` runtime output, because it can contain nested dependencies, generated `.env` files, deployment scratch state, and large reproducible artifacts.
- Raw VS Code workspaceStorage and Copilot transcript/debug-log files, because they may contain private prompts, tool output, authentication context, or copied secret material.

Use `.env.template`, GitHub Actions secrets, Azure App Service settings, or a secure secret manager for operational values. Generated agents and deployment proofs can be recreated from the checked-in blueprints and scripts.

For machine-to-machine recovery, encrypted sensitive-sync bundles can be committed under `.sensitive-sync/`. These bundles are protected with AES-256-GCM and require a passphrase that must be stored outside Git.