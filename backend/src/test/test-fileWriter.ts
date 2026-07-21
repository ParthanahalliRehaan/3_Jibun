import { writeSessionNotes } from '../lib/fileWriter.js'

async function main() {
  const testPath = process.cwd()
  
  await writeSessionNotes(testPath, {
    sessionId: 1,
    projectPath: testPath,
    errors: [
      { message: 'Test error', file: 'test.ts', line: 5, type: 'runtime' }
    ],
    timestamp: new Date().toISOString()
  })
  
  console.log('Notes written to:', `${testPath}/notes/1/`)
}

main().catch(console.error)