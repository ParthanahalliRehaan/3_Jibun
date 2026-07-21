import { readdir, readFile, stat } from 'fs/promises'
import { join, relative } from 'path'

interface DetectedError {
  message: string
  file: string
  line: number
  type: 'syntax' | 'runtime' | 'type' | 'lint'
}

export async function scanProject(projectPath: string): Promise<DetectedError[]> {
  const errors: DetectedError[] = []
  const files = await getProjectFiles(projectPath)

  for (const file of files) {
    const content = await readFile(file, 'utf-8')
    const relPath = relative(projectPath, file)
    const lines = content.split('\n')

    // Detect hydration errors: browser API used without client check
    for (let i = 0; i < lines.length; i++) {
      const line = lines[i]
      if ((line.includes('window.') || line.includes('document.')) &&
          !content.includes('typeof window') &&
          !content.includes('use client')) {
        errors.push({
          message: `Potential hydration mismatch: browser API used without client check`,
          file: relPath,
          line: i + 1,
          type: 'runtime'
        })
        break // Only report once per file for this error type
      }
    }

    // Detect unhandled promises
    for (let i = 0; i < lines.length; i++) {
      const line = lines[i]
      if (line.includes('new Promise') &&
          !content.includes('.catch') &&
          !content.includes('try')) {
        errors.push({
          message: `Unhandled Promise rejection possible`,
          file: relPath,
          line: i + 1,
          type: 'runtime'
        })
        break
      }
    }
  }

  return errors
}

async function getProjectFiles(
  dir: string,
  extensions = ['.ts', '.tsx', '.js', '.jsx']
): Promise<string[]> {
  const files: string[] = []
  const entries = await readdir(dir, { withFileTypes: true })

  for (const entry of entries) {
    const fullPath = join(dir, entry.name)
    if (entry.isDirectory() && !entry.name.startsWith('.') && entry.name !== 'node_modules') {
      files.push(...await getProjectFiles(fullPath, extensions))
    } else if (entry.isFile() && extensions.some(ext => entry.name.endsWith(ext))) {
      files.push(fullPath)
    }
  }

  return files
}