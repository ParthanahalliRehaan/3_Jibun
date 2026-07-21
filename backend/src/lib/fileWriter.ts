import { mkdir, writeFile } from 'fs/promises'
import { join } from 'path'

export interface SessionNotes {
  sessionId: number
  projectPath: string
  errors: Array<{ message: string; file: string; line: number; type: string }>
  timestamp: string
}

export async function writeSessionNotes(projectPath: string, session: SessionNotes) {
  const notesDir = join(projectPath, 'notes', String(session.sessionId))
  await mkdir(notesDir, { recursive: true })

  // errors.md — table of all errors
  const errorsMd = `# Errors Detected — Session ${session.sessionId}

| # | Error | File | Line | Status |
|---|-------|------|------|--------|
${session.errors.map((e, i) => `| ${i + 1} | ${e.message} | ${e.file} | ${e.line} | Open |`).join('\n')}

Detected at: ${session.timestamp}
Project: ${session.projectPath}
`
  await writeFile(join(notesDir, 'errors.md'), errorsMd)

  // solutions.md — documentation ONLY, no raw code
  const solutionsMd = `# Solutions — Session ${session.sessionId}

## Error: ${session.errors[0]?.message || 'No errors'}

### What's Happening
[Conceptual explanation here]

### Conceptual Fix
[High-level approach, no code]

### Official Docs
- [Link to docs]

### Related Mistakes
See [mistakes.md](./mistakes.md)

---
`
  await writeFile(join(notesDir, 'solutions.md'), solutionsMd)

  // mistakes.md — what went wrong and why
  const mistakesMd = `# Mistakes — Session ${session.sessionId}

## ${session.errors[0]?.message || 'General'}

**What you did:** [Description]

**Why it's wrong:** [Explanation]

**How to avoid:** [Pattern to watch for]

---
`
  await writeFile(join(notesDir, 'mistakes.md'), mistakesMd)

  // metadata.json — for streak tracking
  await writeFile(join(notesDir, 'metadata.json'), JSON.stringify({
    sessionId: session.sessionId,
    timestamp: session.timestamp,
    errorCount: session.errors.length,
    streakDay: 0 // calculated later by streak agent
  }, null, 2))
}