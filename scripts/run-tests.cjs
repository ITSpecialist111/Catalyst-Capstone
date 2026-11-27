'use strict';
// Runs the repository's own tests with Node's default discovery patterns, but skips the bundled CorpGen SDK:
// corpgen-sdk/ has its own install, build and `npm test`. Works on Node 20+ (no glob support needed).
const fs = require('node:fs'), path = require('node:path');
const { spawnSync } = require('node:child_process');
const root = path.resolve(__dirname, '..');
const skip = new Set(['node_modules', '.git', 'corpgen-sdk']);
const js = /\.(c|m)?js$/;
const named = /(^|[\\/])([^\\/]*[.\-_]test|test-[^\\/]*|test)\.(c|m)?js$/;
const files = [];
(function walk(dir, inTestDir) {
  for (const entry of fs.readdirSync(dir, { withFileTypes: true })) {
    if (skip.has(entry.name)) continue;
    const full = path.join(dir, entry.name);
    if (entry.isDirectory()) walk(full, inTestDir || entry.name === 'test');
    else if (js.test(entry.name) && (inTestDir || named.test(full))) files.push(path.relative(root, full));
  }
})(root, false);
const result = spawnSync(process.execPath, ['--test', ...files.sort()], { cwd: root, stdio: 'inherit' });
process.exit(result.status ?? 1);
