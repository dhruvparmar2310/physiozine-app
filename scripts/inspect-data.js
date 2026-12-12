// Reports the structure of every JSON file in a folder.
// Usage: node scripts/inspect-data.js <path-to-website-data-folder>
const fs = require('fs');
const path = require('path');

function findJsonFiles(folder) {
  return fs.readdirSync(folder, { withFileTypes: true }).flatMap((entry) => {
    if (['node_modules', '.next', '.git'].includes(entry.name)) return [];
    const fullPath = path.join(folder, entry.name);
    if (entry.isDirectory()) return findJsonFiles(fullPath);
    return entry.name.endsWith('.json') ? [fullPath] : [];
  });
}

// Replaces values with their type. Arrays are merged so optional keys show up.
function describe(values) {
  const first = values[0];
  if (Array.isArray(first)) {
    const items = values.flat();
    return { count: items.length, item: items.length ? describe(items) : 'empty' };
  }
  if (first !== null && typeof first === 'object') {
    const objects = values.filter((v) => v && typeof v === 'object');
    const keys = [...new Set(objects.flatMap(Object.keys))];
    return Object.fromEntries(
      keys.map((key) => {
        const present = objects.filter((o) => key in o);
        const label = present.length < objects.length ? `${key} (optional)` : key;
        return [label, describe(present.map((o) => o[key]))];
      })
    );
  }
  const type = first === null ? 'null' : typeof first;
  return `${type}, e.g. ${String(first).slice(0, 80)}`;
}

const folder = process.argv[2];
if (!folder) {
  console.error('Usage: node scripts/inspect-data.js <data-folder>');
  process.exit(1);
}

const sections = findJsonFiles(folder).map((file) => {
  const name = path.relative(folder, file);
  try {
    const data = JSON.parse(fs.readFileSync(file, 'utf8'));
    return `## ${name}\n\n${JSON.stringify(describe([data]), null, 2)}`;
  } catch (error) {
    return `## ${name}\n\nCould not read: ${error.message}`;
  }
});

fs.writeFileSync('content-report.txt', sections.join('\n\n'));
console.log(`Checked ${sections.length} JSON files. See content-report.txt`);