# Sensitive Sync

Use the sensitive sync scripts when a second PC needs private local state that should not be committed as plaintext.

## Create a Bundle

```powershell
pwsh ./scripts/create-sensitive-sync-bundle.ps1
```

The script prompts for a passphrase unless `-PassphraseFile` is supplied. It writes an encrypted `.enc` file and a non-secret manifest under `.sensitive-sync/`.

## Restore a Bundle

```powershell
pwsh ./scripts/restore-sensitive-sync-bundle.ps1 -BundlePath ./.sensitive-sync/<bundle>.enc
```

The restore script decrypts the bundle and overlays the captured local files back into the repo and VS Code user storage paths.

## What Is Included

- `.env` and `.env.*` files found under the repo.
- `.generated` local output, excluding dependency/build/cache folders such as `node_modules`, `.venv`, `dist`, coverage, and TypeScript build info files.
- Azure `.azure` local state under generated cloud folders.
- VS Code `GitHub.copilot-chat` workspace storage folders under the current Windows user profile.

## What Is Not Included

- Dependency folders and virtual environments.
- Raw plaintext secrets in Git.
- The recovery passphrase.

Keep the passphrase in a password manager. If the passphrase is committed with the bundle, encryption no longer protects the contents.