/**
 * Runs every example (except the server and the URL one, which need a port / internet).
 * Run: npm run examples
 */
const { execFileSync } = require('child_process');
const fs = require('fs');
const path = require('path');

const skip = new Set(['run-all.js', '02-from-url.js', '09-http-server.js']);
const files = fs.readdirSync(__dirname).filter((f) => /^\d+.*\.(m?js)$/.test(f) && !skip.has(f)).sort();
fs.mkdirSync(path.join(__dirname, 'output'), { recursive: true });

let failed = 0;
for (const f of files) {
  process.stdout.write(`\n▶ ${f}\n`);
  try {
    execFileSync(process.execPath, [path.join(__dirname, f)], { stdio: 'inherit' });
  } catch {
    failed += 1;
  }
}
console.log(`\n${files.length - failed}/${files.length} examples succeeded.`);
process.exit(failed ? 1 : 0);
