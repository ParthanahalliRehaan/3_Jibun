import fs from 'fs'
import path from 'path'
import { fileURLToPath } from 'url'

const __dirname = path.dirname(fileURLToPath(import.meta.url))
const rootDir = path.join(__dirname, '..')

const checks = [
  // Backend compiled
  { name: 'Backend dist exists', path: path.join(rootDir, 'backend', 'dist', 'index.js') },
  { name: 'Backend chat route compiled', path: path.join(rootDir, 'backend', 'dist', 'routes', 'chat.js') },
  { name: 'Backend scan route compiled', path: path.join(rootDir, 'backend', 'dist', 'routes', 'scan.js') },
  
  // Frontend built
  { name: 'Frontend dist exists', path: path.join(rootDir, 'frontend', 'dist', 'index.html') },
  
  // Desktop ready
  { name: 'Desktop main.js exists', path: path.join(rootDir, 'desktop', 'main.js') },
  { name: 'Desktop preload.js exists', path: path.join(rootDir, 'desktop', 'preload.js') },
  
  // CLI ready
  { name: 'CLI script exists', path: path.join(rootDir, 'bin', 'jibun.js') }
]

let allPass = true
for (const check of checks) {
  const exists = fs.existsSync(check.path)
  console.log(`${exists ? '✅' : '❌'} ${check.name}`)
  if (!exists) allPass = false
}

if (allPass) {
  console.log('\n✅ All builds complete. Ready to test with: jibun start')
} else {
  console.log('\n❌ Some build artifacts missing. Run build steps above.')
  process.exit(1)
}