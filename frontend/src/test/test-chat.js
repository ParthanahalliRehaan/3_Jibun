// Test: Verify ChatInterface component exists and has required exports
import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';

const __dirname = path.dirname(fileURLToPath(import.meta.url));

const componentPath = path.join(__dirname, '..', 'components', 'ChatInterface.tsx');

if (!fs.existsSync(componentPath)) {
  console.log('❌ ChatInterface.tsx not found');
  process.exit(1);
}

const content = fs.readFileSync(componentPath, 'utf-8');

const checks = [
  { name: 'useState import', test: content.includes('useState') },
  { name: 'handleSubmit function', test: content.includes('handleSubmit') },
  { name: 'fetch to localhost:8765', test: content.includes('localhost:8765/api/chat') },
  { name: 'ReadableStream reader', test: content.includes('getReader()') },
  { name: 'SSE data parsing', test: content.includes('startsWith(\'data: \')') },
  { name: 'TextDecoder usage', test: content.includes('TextDecoder') }
];

let allPass = true;
for (const check of checks) {
  const pass = check.test;
  console.log(`${pass ? '✅' : '❌'} ${check.name}`);
  if (!pass) allPass = false;
}

if (allPass) {
  console.log('\n✅ ChatInterface component structure is valid');
} else {
  console.log('\n❌ Some required patterns missing');
  process.exit(1);
}