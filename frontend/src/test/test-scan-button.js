// Test: Verify ScanButton component has real API integration
import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';

const __dirname = path.dirname(fileURLToPath(import.meta.url));

const componentPath = path.join(__dirname, '..', 'components', 'ScanButton.tsx');

if (!fs.existsSync(componentPath)) {
  console.log('❌ ScanButton.tsx not found');
  process.exit(1);
}

const content = fs.readFileSync(componentPath, 'utf-8');

const checks = [
  { name: 'useState hook', test: content.includes('useState') },
  { name: 'handleScan function', test: content.includes('handleScan') },
  { name: 'fetch to /api/scan', test: content.includes('/api/scan') },
  { name: 'POST method', test: content.includes("method: 'POST'") },
  { name: 'projectPath in body', test: content.includes('projectPath') },
  { name: 'sessionId in body', test: content.includes('sessionId') },
  { name: 'Loading state', test: content.includes('scanning') },
  { name: 'Result display', test: content.includes('result') },
  { name: 'Error handling', test: content.includes('catch') },
  { name: 'lucide-react icons', test: content.includes('lucide-react') }
];

let allPass = true;
for (const check of checks) {
  const pass = check.test;
  console.log(`${pass ? '✅' : '❌'} ${check.name}`);
  if (!pass) allPass = false;
}

if (allPass) {
  console.log('\n✅ ScanButton component structure is valid');
} else {
  console.log('\n❌ Some required patterns missing');
  process.exit(1);
}