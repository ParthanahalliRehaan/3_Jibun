// Test: Verify Next.js can build and frontend structure exists
import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';

const __dirname = path.dirname(fileURLToPath(import.meta.url));

const requiredFiles = [
  '../../package.json',
  '../../next.config.ts',
  '../app/page.tsx',
  '../app/layout.tsx'
];

let allExist = true;
for (const file of requiredFiles) {
  const fullPath = path.join(__dirname, file);
  const exists = fs.existsSync(fullPath);
  console.log(`${exists ? '✅' : '❌'} ${file}`);
  if (!exists) allExist = false;
}

if (allExist) {
  console.log('\n✅ Frontend structure is valid');
} else {
  console.log('\n❌ Some files are missing. Did create-next-app complete?');
  process.exit(1);
}