# Morgan Inventory Export

The inventory exporter scans Morgan D-CFO as a read-only source and writes the first traceability artifacts for the blueprint loop.

## Command

```bash
npm run inventory:morgan
```

The command resolves `../Morgan-D-CFO` from the blueprint repository and writes artifacts to `.generated/morgan-inventory`.

## Output Artifacts

- `morgan-inventory.json` - full scan output, including source files, endpoints, env vars, role-bound terms, and ignored directories.
- `endpoint-catalog.json` - detected Express route catalog.
- `env-catalog.json` - detected environment variable catalog grouped by name.
- `role-bound-terms.json` - files containing Morgan/CFO/CorpGen/finance-specific language to parameterize.
- `nothing-lost-matrix.md` - human-readable capability traceability matrix.
- `nothing-lost-matrix.json` - machine-readable matrix rows.

## Ignore Policy

The scanner ignores build and dependency output by default:

- `.git`
- `.deploy`
- `dist`
- `node_modules`
- `coverage`

This prevents stale compiled files from double-counting Morgan capabilities.

## Coverage Loop

1. Export the inventory.
2. Review missing or partial rows in `nothing-lost-matrix.md`.
3. Add schema/template/wizard/verification coverage for missing rows.
4. Generate the COO proof repo.
5. Verify the generated repo.
6. Repeat until selected Morgan capabilities are observed and covered.
