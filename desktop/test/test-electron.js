import fs from 'fs'
import path from 'path'
import { fileURLToPath } from 'url'

const __dirname = path.dirname(fileURLToPath(import.meta.url))

const checks = [
  { name: 'main.js exists', path: path.join(__dirname, '..', 'main.js') },
  { name: 'preload.js exists', path: path.join(__dirname, '..', 'preload.js') },
  { name: 'package.json exists', path: path.join(__dirname, '..', 'package.json') }
]

let allPass = true
for (const check of checks) {
  const exists = fs.existsSync(check.path)
  console.log(`${exists ? '✅' : '❌'} ${check.name}`)
  if (!exists) allPass = false
}

// Check main.js content
const mainContent = fs.readFileSync(path.join(__dirname, '..', 'main.js'), 'utf-8')
const mainChecks = [
  { name: 'Creates BrowserWindow', test: mainContent.includes('BrowserWindow') },
  { name: 'Starts backend process', test: mainContent.includes('spawn') },
  { name: 'Loads frontend', test: mainContent.includes('frontend') && mainContent.includes('index.html') },
  { name: 'IPC select-folder', test: mainContent.includes('select-folder') },
  { name: 'ES module imports', test: mainContent.includes('import { app') }
]

for (const check of mainChecks) {
  const pass = check.test
  console.log(`${pass ? '✅' : '❌'} main.js: ${check.name}`)
  if (!pass) allPass = false
}

// Check preload.js content
const preloadContent = fs.readFileSync(path.join(__dirname, '..', 'preload.js'), 'utf-8')
const preloadChecks = [
  { name: 'Exposes jibunAPI', test: preloadContent.includes('jibunAPI') },
  { name: 'Uses contextBridge', test: preloadContent.includes('contextBridge') },
  { name: 'ES module imports', test: preloadContent.includes('import {') }
]

for (const check of preloadChecks) {
  const pass = check.test
  console.log(`${pass ? '✅' : '❌'} preload.js: ${check.name}`)
  if (!pass) allPass = false
}

if (allPass) {
  console.log('\n✅ Electron setup is valid')
} else {
  console.log('\n❌ Some issues found')
  process.exit(1)
}