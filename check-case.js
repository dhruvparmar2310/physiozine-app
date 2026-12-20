// Run from the project root:  node check-case.js
// Finds import/require paths whose capital letters do not match the real file name.
// macOS ignores capitals, but the EAS build server (Linux) does not.
const fs = require('fs');
const path = require('path');

const skip = new Set(['node_modules', '.git', 'dist', '.expo', 'ios', 'android']);
const files = [];
(function walk(dir) {
  for (const name of fs.readdirSync(dir)) {
    if (skip.has(name)) continue;
    const full = path.join(dir, name);
    if (fs.statSync(full).isDirectory()) walk(full);
    else if (/\.(js|jsx|ts|tsx)$/.test(name)) files.push(full);
  }
})('.');

const exactExists = (p) => {
  const parts = path.resolve(p).split(path.sep);
  let cur = path.sep;
  for (const part of parts.slice(1)) {
    let entries;
    try { entries = fs.readdirSync(cur); } catch { return false; }
    if (!entries.includes(part)) return false;
    cur = path.join(cur, part);
  }
  return true;
};
const exts = ['', '.js', '.jsx', '.ts', '.tsx', '.json', '/index.js', '/index.jsx', '/index.ts', '/index.tsx'];
let problems = 0;
const re = /(?:from\s+|import\s+|require\()\s*['"](\.{1,2}\/[^'"]+)['"]/g;

for (const f of files) {
  const src = fs.readFileSync(f, 'utf8');
  let m;
  while ((m = re.exec(src))) {
    const target = path.join(path.dirname(f), m[1]);
    if (exts.some((e) => exactExists(target + e))) continue;
    const looseOk = exts.some((e) => fs.existsSync(target + e));
    problems++;
    console.log(`${looseOk ? 'CAPITALS MISMATCH' : 'FILE NOT FOUND   '}  ${f}  ->  ${m[1]}`);
  }
}
console.log(problems ? `\n${problems} problem(s) found.` : 'No problems found: every import path matches exactly.');