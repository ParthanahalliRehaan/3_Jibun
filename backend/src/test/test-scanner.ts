import { scanProject } from '../agents/scanner.js'

async function main() {
  // Scan the backend folder itself as a test
  const errors = await scanProject(process.cwd())
  
  console.log('\n=== SCAN RESULTS ===\n')
  console.log(`Total errors found: ${errors.length}\n`)
  
  for (const err of errors) {
    console.log(`[${err.type.toUpperCase()}] ${err.message}`)
    console.log(`  → ${err.file}:${err.line}\n`)
  }
  
  if (errors.length === 0) {
    console.log('No errors detected. Scanner is working!')
  }
}

main().catch(console.error)