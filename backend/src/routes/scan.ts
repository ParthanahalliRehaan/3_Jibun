import { Hono } from 'hono'
import { scanProject } from '../agents/scanner.js'
import { writeSessionNotes } from '../lib/fileWriter.js'

const scan = new Hono()

scan.post('/', async (c) => {
  const { projectPath, sessionId } = await c.req.json()

  const errors = await scanProject(projectPath)

  await writeSessionNotes(projectPath, {
    sessionId: sessionId || 0,
    projectPath,
    errors,
    timestamp: new Date().toISOString()
  })

  return c.json({
    sessionId: sessionId || 0,
    errorCount: errors.length,
    errors,
    notesPath: `${projectPath}/notes/${sessionId || 0}/`
  })
})

export default scan