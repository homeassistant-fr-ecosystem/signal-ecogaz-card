import { readFileSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';

const localesDir = join(dirname(fileURLToPath(import.meta.url)), '..', 'src', 'locales');

function readKeys(file) {
  const data = JSON.parse(readFileSync(join(localesDir, file), 'utf8'));
  return new Set(Object.keys(data));
}

const en = readKeys('en.json');
const fr = readKeys('fr.json');

const onlyEn = [...en].filter((key) => !fr.has(key)).sort();
const onlyFr = [...fr].filter((key) => !en.has(key)).sort();

if (onlyEn.length || onlyFr.length) {
  if (onlyEn.length) {
    console.error(`Keys only in en.json: ${onlyEn.join(', ')}`);
  }
  if (onlyFr.length) {
    console.error(`Keys only in fr.json: ${onlyFr.join(', ')}`);
  }
  console.error('Locale files are out of sync.');
  process.exit(1);
}

console.log(`Locale keys are in sync (${en.size} keys).`);
