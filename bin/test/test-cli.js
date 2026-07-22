import fs from 'fs'
import path from 'path'
import { fileURLToPath } from 'url'

const __dirname = path.dirname(fileURLToPath(import.meta.url))

const cliPath = path.join(__dirname, '..', 'jibun.js')

if (!fs.existsSync(cliPath)) {
  console.log('❌ bin/jibun.js not found')
  process.exit(1)
}

const content = fs.readFileSync(cliPath, 'utf-8')

const checks = [
  { name: 'Shebang line', test: content.startsWith('#!/usr/bin/env node') },
  { name: 'Handles start command', test: content.includes("command === 'start'") },
  { name: 'Spawns Electron', test: content.includes('spawn(') },
  { name: 'Help text', test: content.includes('--help') },
  { name: 'Mentions GROQ_API_KEY', test: content.includes('GROQ_API_KEY') },
  { name: 'ES module imports', test: content.includes('import { spawn }') }
]

let allPass = true
for (const check of checks) {
  const pass = check.test
  console.log(`${pass ? '✅' : '❌'} ${check.name}`)
  if (!pass) allPass = false
}

// Check root package.json has bin field
const rootPackagePath = path.join(__dirname, '..', '..', 'package.json')
const rootPackage = JSON.parse(fs.readFileSync(rootPackagePath, 'utf-8'))

const hasBin = rootPackage.bin && rootPackage.bin.jibun === './bin/jibun.js'
console.log(`${hasBin ? '✅' : '❌'} Root package.json has bin field`)

const hasTypeModule = rootPackage.type === 'module'
console.log(`${hasTypeModule ? '✅' : '❌'} Root package.json has type: module`)

if (allPass && hasBin && hasTypeModule) {
  console.log('\n✅ CLI entry point is valid')
} else {
  console.log('\n❌ Some issues found')
  process.exit(1)
}