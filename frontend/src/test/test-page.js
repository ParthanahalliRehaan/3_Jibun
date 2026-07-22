// Test: Verify page.tsx and all component imports exist
import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';

const __dirname = path.dirname(fileURLToPath(import.meta.url));

const checks = [
  { name: 'page.tsx exists', path: path.join(__dirname, '..', 'app', 'page.tsx') },
  { name: 'ChatInterface.tsx exists', path: path.join(__dirname, '..', 'components', 'ChatInterface.tsx') },
  { name: 'ScanButton.tsx exists', path: path.join(__dirname, '..', 'components', 'ScanButton.tsx') },
  { name: 'StreakCard.tsx exists', path: path.join(__dirname, '..', 'components', 'StreakCard.tsx') }
];

let allExist = true;
for (const check of checks) {
  const exists = fs.existsSync(check.path);
  console.log(`${exists ? '✅' : '❌'} ${check.name}`);
  if (!exists) allExist = false;
}

// Check page.tsx imports
const pagePath = path.join(__dirname, '..', 'app', 'page.tsx');
const content = fs.readFileSync(pagePath, 'utf-8');

const importChecks = [
  { name: 'Imports ChatInterface', test: content.includes('ChatInterface') },
  { name: 'Imports ScanButton', test: content.includes('ScanButton') },
  { name: 'Imports StreakCard', test: content.includes('StreakCard') },
  { name: 'Has main layout', test: content.includes('min-h-screen') },
  { name: 'Dark theme bg', test: content.includes('bg-slate-950') }
];

for (const check of importChecks) {
  const pass = check.test;
  console.log(`${pass ? '✅' : '❌'} ${check.name}`);
  if (!pass) allExist = false;
}

if (allExist) {
  console.log('\n✅ Dashboard page structure is valid');
} else {
  console.log('\n❌ Some files or imports missing');
  process.exit(1);
}