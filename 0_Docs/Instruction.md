# 🎯 Jibun — Local-First AI Study Companion (NPM Package)

> **Architecture:** CLI → Hono backend (local) → Electron/Tauri shell → Groq API + Supabase pgvector (optional remote vector DB only)

---

## 🏗️ Why This Architecture?

| Decision | Reason |
|----------|--------|
| **No Vercel AI SDK** | You're running local. Use direct Groq API calls with `fetch` + `ReadableStream` for streaming. |
| **No deployed frontend** | Electron/Tauri wraps a local Next.js build. Everything runs on `localhost` inside the desktop shell. |
| **No Cloudflare Workers** | Cron triggers are handled by `node-cron` inside the Hono backend. You're running on your own PC. |
| **Supabase pgvector stays** | Vector search needs a DB. This is the *only* remote dependency — code embeddings, not user data. |
| **Local filesystem only** | All user notes, streaks, config live in `notes/` folder inside the user's project. Zero user data in Supabase. |

---

## 📁 Updated Folder Structure

```
jibun/
├── package.json              # CLI entry: bin/jibun.js
├── bin/
│   └── jibun.js              # `npx jibun start` — launches backend + desktop shell
├── backend/                  # Hono server (local)
│   ├── src/
│   │   ├── index.ts          # Hono app + HTTP server + cron
│   │   ├── agents/
│   │   │   ├── scanner.ts    # File system scan + error detection
│   │   │   ├── explainer.ts  # Documentation-only explanations
│   │   │   ├── verifier.ts   # Check user explanation quality
│   │   │   ├── antiCheat.ts  # Detect AI-generated code
│   │   │   ├── streak.ts     # Read/write streaks from notes/ metadata
│   │   │   └── motivation.ts # Burnout detection + nudges
│   │   ├── routes/
│   │   │   ├── scan.ts       # POST /api/scan
│   │   │   ├── explain.ts    # POST /api/explain
│   │   │   ├── verify.ts     # POST /api/verify
│   │   │   ├── chat.ts       # POST /api/chat (streaming via raw fetch)
│   │   │   └── streak.ts     # GET /api/streak
│   │   ├── lib/
│   │   │   ├── groq.ts       # Direct Groq API client (no AI SDK)
│   │   │   ├── embeddings.ts # BGE embedding generation
│   │   │   ├── supabase.ts   # Vector search ONLY (no user data)
│   │   │   └── fileWriter.ts # Writes to notes/ folder
│   │   └── types.ts
│   └── package.json
├── frontend/                 # Next.js app (built, then loaded by Electron)
│   ├── app/
│   │   ├── page.tsx          # Floating dashboard
│   │   └── api/              # (optional) local API routes if needed
│   ├── components/
│   │   ├── FloatingWindow.tsx
│   │   ├── ScanButton.tsx
│   │   ├── DocViewer.tsx
│   │   ├── CodeVerify.tsx
│   │   ├── StreakCard.tsx
│   │   └── ChatInterface.tsx # Streaming via EventSource/fetch
│   └── package.json
├── desktop/                  # Electron shell
│   ├── main.js               # Electron main process
│   ├── preload.js            # IPC bridge
│   └── package.json
├── shared/
│   └── src/
│       └── index.ts          # Common types
└── README.md
```

---

## 🛠️ Step-by-Step Build Instructions

### ✅ STEP 1: Initialize Root Monorepo

```bash
mkdir jibun
cd jibun
npm init -y
```

**Why:** Single npm package. The `bin/jibun.js` script is what users run after `npm install -g jibun`.

---

### ✅ STEP 2: Set Up the Hono Backend

```bash
mkdir backend
cd backend
npm init -y
npm install hono @hono/node-server groq-sdk node-cron
npm install -D typescript @types/node @types/node-cron tsx
npx tsc --init
```

**Why:**
- `hono` + `@hono/node-server` → Lightweight HTTP server running locally on a port (e.g., 8765).
- `groq-sdk` → Official Groq client. No Vercel AI SDK needed.
- `node-cron` → Local cron jobs for reminders (replaces Cloudflare Workers).

**`backend/tsconfig.json`:**
```json
{
  "compilerOptions": {
    "target": "ES2022",
    "module": "NodeNext",
    "moduleResolution": "NodeNext",
    "outDir": "./dist",
    "rootDir": "./src",
    "strict": true,
    "esModuleInterop": true,
    "skipLibCheck": true
  }
}
```

---

### ✅ STEP 3: Create the Hono Entry Point

```bash
mkdir -p backend/src/routes backend/src/agents backend/src/lib
touch backend/src/index.ts
```

**`backend/src/index.ts`:**
```typescript
import { Hono } from 'hono'
import { serve } from '@hono/node-server'
import { cors } from 'hono/cors'
import cron from 'node-cron'

const app = new Hono()

app.use('/*', cors({
  origin: '*', // Local only, safe
  allowMethods: ['GET', 'POST', 'OPTIONS'],
  allowHeaders: ['Content-Type', 'Authorization']
}))

// Routes (will create files next)
app.get('/api/health', (c) => c.json({ status: 'ok', jibun: 'local' }))

// Cron: Daily reminder at 9 AM
cron.schedule('0 9 * * *', () => {
  console.log('[Jibun Cron] Daily study reminder triggered')
  // TODO: Run scheduler agent
})

// Cron: Burnout check every 6 hours
cron.schedule('0 */6 * * *', () => {
  console.log('[Jibun Cron] Burnout check triggered')
})

const port = 8765
console.log(`🎯 Jibun backend running at http://localhost:${port}`)
serve({ fetch: app.fetch, port })
```

**Why:** Hono runs as a local Node.js server. Cron jobs run in the same process. No external scheduler needed.

---

### ✅ STEP 4: Create the Groq Client (No AI SDK)

```bash
touch backend/src/lib/groq.ts
```

**`backend/src/lib/groq.ts`:**
```typescript
import Groq from 'groq-sdk'

const groq = new Groq({
  apiKey: process.env.GROQ_API_KEY
})

export async function* streamChat(messages: Array<{role: string, content: string}>) {
  const stream = await groq.chat.completions.create({
    model: 'llama-3.3-70b-versatile',
    messages: messages as any,
    temperature: 0.3,
    max_tokens: 2048,
    stream: true
  })

  for await (const chunk of stream) {
    const content = chunk.choices[0]?.delta?.content || ''
    if (content) yield content
  }
}

export async function generateFix(prompt: string): Promise<string> {
  const completion = await groq.chat.completions.create({
    model: 'llama-3.3-70b-versatile',
    messages: [{ role: 'user', content: prompt }],
    temperature: 0.2,
    max_tokens: 2048
  })
  return completion.choices[0].message.content || ''
}
```

**Why:** Direct Groq SDK. No abstraction layers. You own the streaming logic.

---

### ✅ STEP 5: Create the Streaming Chat Route

```bash
touch backend/src/routes/chat.ts
```

**`backend/src/routes/chat.ts`:**
```typescript
import { Hono } from 'hono'
import { streamChat } from '../lib/groq.js'

const chat = new Hono()

chat.post('/', async (c) => {
  const { messages } = await c.req.json()

  const stream = new ReadableStream({
    async start(controller) {
      try {
        for await (const chunk of streamChat(messages)) {
          controller.enqueue(new TextEncoder().encode(`data: ${JSON.stringify({ content: chunk })}\n\n`))
        }
        controller.close()
      } catch (err) {
        controller.error(err)
      }
    }
  })

  return new Response(stream, {
    headers: {
      'Content-Type': 'text/event-stream',
      'Cache-Control': 'no-cache',
      'Connection': 'keep-alive'
    }
  })
})

export default chat
```

**Wire it up in `backend/src/index.ts`:**
```typescript
import chat from './routes/chat.js'
app.route('/api/chat', chat)
```

**Why:** Raw SSE (Server-Sent Events) streaming. No Vercel AI SDK needed. The frontend connects via `EventSource`.

---

### ✅ STEP 6: Create the File Scanner Agent

```bash
touch backend/src/agents/scanner.ts
```

**`backend/src/agents/scanner.ts`:**
```typescript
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

    // Detect hydration errors
    if (content.includes('window.') || content.includes('document.')) {
      if (!content.includes('typeof window') && !content.includes('use client')) {
        const line = content.split('\n').findIndex(l => l.includes('window.') || l.includes('document.')) + 1
        errors.push({
          message: `Potential hydration mismatch: browser API used without client check`,
          file: relPath,
          line,
          type: 'runtime'
        })
      }
    }

    // Detect unhandled promises
    if (content.includes('new Promise') && !content.includes('.catch') && !content.includes('try')) {
      const line = content.split('\n').findIndex(l => l.includes('new Promise')) + 1
      errors.push({
        message: `Unhandled Promise rejection possible`,
        file: relPath,
        line,
        type: 'runtime'
      })
    }
  }

  return errors
}

async function getProjectFiles(dir: string, extensions = ['.ts', '.tsx', '.js', '.jsx']): Promise<string[]> {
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
```

---

### ✅ STEP 7: Create the File Writer (notes/ folder)

```bash
touch backend/src/lib/fileWriter.ts
```

**`backend/src/lib/fileWriter.ts`:**
```typescript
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

  // errors.md
  const errorsMd = `# Errors Detected — Session ${session.sessionId}

| # | Error | File | Line | Status |
|---|-------|------|------|--------|
${session.errors.map((e, i) => `| ${i + 1} | ${e.message} | ${e.file} | ${e.line} | Open |`).join('\n')}

Detected at: ${session.timestamp}
Project: ${session.projectPath}
`
  await writeFile(join(notesDir, 'errors.md'), errorsMd)

  // solutions.md (documentation ONLY, no raw code)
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

  // mistakes.md
  const mistakesMd = `# Mistakes — Session ${session.sessionId}

## ${session.errors[0]?.message || 'General'}

**What you did:** [Description]

**Why it's wrong:** [Explanation]

**How to avoid:** [Pattern to watch for]

---
`
  await writeFile(join(notesDir, 'mistakes.md'), mistakesMd)

  // metadata.json for streak tracking
  await writeFile(join(notesDir, 'metadata.json'), JSON.stringify({
    sessionId: session.sessionId,
    timestamp: session.timestamp,
    errorCount: session.errors.length,
    streakDay: 0 // calculated by streak agent
  }, null, 2))
}
```

---

### ✅ STEP 8: Create the Scan Route

```bash
touch backend/src/routes/scan.ts
```

**`backend/src/routes/scan.ts`:**
```typescript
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
```

**Wire it up:**
```typescript
import scan from './routes/scan.js'
app.route('/api/scan', scan)
```

---

### ✅ STEP 9: Set Up the Next.js Frontend (Local Build)

```bash
cd ..
npx create-next-app@latest frontend --typescript --tailwind --eslint --app --src-dir --no-turbopack
cd frontend
npm install lucide-react
```

**Why:** Next.js builds to static HTML that Electron loads. No deployment needed.

---

### ✅ STEP 10: Build the Chat Interface (No AI SDK)

**`frontend/components/ChatInterface.tsx`:**
```tsx
'use client'

import { useState, useRef, useEffect } from 'react'

export function ChatInterface() {
  const [messages, setMessages] = useState<Array<{role: string, content: string}>>([])
  const [input, setInput] = useState('')
  const [isLoading, setIsLoading] = useState(false)
  const bottomRef = useRef<HTMLDivElement>(null)

  useEffect(() => {
    bottomRef.current?.scrollIntoView({ behavior: 'smooth' })
  }, [messages])

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    if (!input.trim() || isLoading) return

    const userMsg = { role: 'user', content: input }
    setMessages(prev => [...prev, userMsg])
    setInput('')
    setIsLoading(true)

    const assistantMsg = { role: 'assistant', content: '' }
    setMessages(prev => [...prev, assistantMsg])

    try {
      const res = await fetch('http://localhost:8765/api/chat', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ messages: [...messages, userMsg] })
      })

      const reader = res.body?.getReader()
      const decoder = new TextDecoder()

      if (!reader) return

      let accumulated = ''
      while (true) {
        const { done, value } = await reader.read()
        if (done) break

        const chunk = decoder.decode(value)
        const lines = chunk.split('\n\n')

        for (const line of lines) {
          if (line.startsWith('data: ')) {
            try {
              const data = JSON.parse(line.slice(6))
              accumulated += data.content
              setMessages(prev => {
                const next = [...prev]
                next[next.length - 1] = { role: 'assistant', content: accumulated }
                return next
              })
            } catch {
              // ignore parse errors
            }
          }
        }
      }
    } catch (err) {
      setMessages(prev => [...prev, { role: 'assistant', content: 'Error: Could not reach Jibun backend.' }])
    } finally {
      setIsLoading(false)
    }
  }

  return (
    <div className="bg-slate-900 rounded-xl border border-slate-800 p-4 h-[400px] flex flex-col">
      <div className="flex-1 overflow-y-auto space-y-3">
        {messages.map((m, i) => (
          <div key={i} className={`flex ${m.role === 'user' ? 'justify-end' : 'justify-start'}`}>
            <div className={`max-w-[80%] rounded-lg px-3 py-2 text-sm ${
              m.role === 'user' ? 'bg-blue-600 text-white' : 'bg-slate-800 text-slate-200'
            }`}>
              {m.content}
            </div>
          </div>
        ))}
        {isLoading && <div className="text-slate-500 text-sm">Jibun is thinking...</div>}
        <div ref={bottomRef} />
      </div>

      <form onSubmit={handleSubmit} className="mt-3 flex gap-2">
        <input
          value={input}
          onChange={(e) => setInput(e.target.value)}
          placeholder="Ask about your code..."
          className="flex-1 bg-slate-800 border border-slate-700 rounded-lg px-3 py-2 text-sm text-white focus:outline-none focus:border-blue-500"
        />
        <button type="submit" className="bg-blue-600 hover:bg-blue-700 text-white px-4 py-2 rounded-lg text-sm font-medium">
          Send
        </button>
      </form>
    </div>
  )
}
```

**Why:** Raw `fetch` + `ReadableStream`. Parses SSE events manually. No AI SDK abstraction.

---

### ✅ STEP 11: Build the Main Dashboard Page

**`frontend/app/page.tsx`:**
```tsx
import { ChatInterface } from '@/components/ChatInterface'
import { ScanButton } from '@/components/ScanButton'
import { StreakCard } from '@/components/StreakCard'

export default function Home() {
  return (
    <main className="min-h-screen bg-slate-950 text-white p-4">
      <div className="max-w-md mx-auto space-y-4">
        <h1 className="text-2xl font-bold text-center">🎯 Jibun</h1>
        <StreakCard />
        <ScanButton />
        <ChatInterface />
      </div>
    </main>
  )
}
```

---

### ✅ STEP 12: Create the Scan Button Component

**`frontend/components/ScanButton.tsx`:**
```tsx
'use client'

import { useState } from 'react'
import { Scan, Loader2 } from 'lucide-react'

export function ScanButton() {
  const [scanning, setScanning] = useState(false)
  const [result, setResult] = useState<string | null>(null)

  const handleScan = async () => {
    setScanning(true)
    try {
      // In real app, get project path from user input or file picker
      const projectPath = '/path/to/user/project' // TODO: get from IPC or input

      const res = await fetch('http://localhost:8765/api/scan', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ projectPath, sessionId: 0 })
      })

      const data = await res.json()
      setResult(`Found ${data.errorCount} errors. Notes written to ${data.notesPath}`)
    } catch (err) {
      setResult('Scan failed. Is the backend running?')
    } finally {
      setScanning(false)
    }
  }

  return (
    <div className="bg-slate-900 rounded-xl border border-slate-800 p-4">
      <button
        onClick={handleScan}
        disabled={scanning}
        className="w-full flex items-center justify-center gap-2 bg-emerald-600 hover:bg-emerald-700 disabled:opacity-50 text-white py-2 rounded-lg font-medium"
      >
        {scanning ? <Loader2 className="w-4 h-4 animate-spin" /> : <Scan className="w-4 h-4" />}
        {scanning ? 'Scanning...' : 'Scan Project'}
      </button>
      {result && <p className="mt-2 text-sm text-slate-400">{result}</p>}
    </div>
  )
}
```

---

### ✅ STEP 13: Set Up Electron Shell

```bash
cd ..
mkdir desktop
cd desktop
npm init -y
npm install electron
npm install -D @electron/rebuild
```

**`desktop/package.json`:**
```json
{
  "name": "jibun-desktop",
  "version": "1.0.0",
  "main": "main.js",
  "scripts": {
    "start": "electron .",
    "build": "electron-builder"
  }
}
```

**`desktop/main.js`:**
```javascript
const { app, BrowserWindow, ipcMain, dialog } = require('electron')
const { spawn } = require('child_process')
const path = require('path')

let mainWindow
let backendProcess

function createWindow() {
  mainWindow = new BrowserWindow({
    width: 400,
    height: 700,
    alwaysOnTop: true,
    frame: false,
    transparent: true,
    resizable: true,
    webPreferences: {
      nodeIntegration: false,
      contextIsolation: true,
      preload: path.join(__dirname, 'preload.js')
    }
  })

  // Load the built Next.js static files
  mainWindow.loadFile(path.join(__dirname, '../frontend/dist/index.html'))

  // Or in dev, load localhost
  // mainWindow.loadURL('http://localhost:3000')
}

function startBackend() {
  const backendPath = path.join(__dirname, '../backend/dist/index.js')
  backendProcess = spawn('node', [backendPath], {
    env: { ...process.env, GROQ_API_KEY: process.env.GROQ_API_KEY },
    stdio: 'inherit'
  })
  console.log('🎯 Jibun backend started')
}

app.whenReady().then(() => {
  startBackend()
  // Wait a sec for backend to boot
  setTimeout(createWindow, 1500)
})

app.on('window-all-closed', () => {
  if (backendProcess) backendProcess.kill()
  if (process.platform !== 'darwin') app.quit()
})

// IPC: Open folder dialog
ipcMain.handle('select-folder', async () => {
  const result = await dialog.showOpenDialog(mainWindow, {
    properties: ['openDirectory']
  })
  return result.filePaths[0]
})
```

**`desktop/preload.js`:**
```javascript
const { contextBridge, ipcRenderer } = require('electron')

contextBridge.exposeInMainWorld('jibunAPI', {
  selectFolder: () => ipcRenderer.invoke('select-folder')
})
```

---

### ✅ STEP 14: Build the CLI Entry Point

**`bin/jibun.js`:**
```javascript
#!/usr/bin/env node

const { spawn } = require('child_process')
const path = require('path')

const args = process.argv.slice(2)
const command = args[0]

if (command === 'start') {
  const desktopPath = path.join(__dirname, '..', 'desktop')
  const electron = require('electron')

  const child = spawn(electron, [desktopPath], {
    stdio: 'inherit',
    env: process.env
  })

  child.on('close', (code) => {
    process.exit(code)
  })
} else {
  console.log(`
🎯 Jibun — AI Study Companion

Usage:
  jibun start     Launch the floating desktop companion
  jibun --help    Show this help message

Environment:
  GROQ_API_KEY    Required. Set your Groq API key.
  SUPABASE_URL    Optional. For vector search features.
  SUPABASE_KEY    Optional. For vector search features.
  `)
}
```

**Root `package.json`:**
```json
{
  "name": "jibun",
  "version": "1.0.0",
  "description": "AI-powered study companion for developers",
  "bin": {
    "jibun": "./bin/jibun.js"
  },
  "scripts": {
    "build": "cd backend && npx tsc && cd ../frontend && npm run build",
    "postinstall": "cd backend && npm install && cd ../frontend && npm install && cd ../desktop && npm install"
  },
  "keywords": ["ai", "study", "companion", "developer", "learning"],
  "license": "MIT"
}
```

---

### ✅ STEP 15: Build & Ship

```bash
# 1. Build backend TypeScript
cd backend
npx tsc

# 2. Build frontend (static export)
cd ../frontend
# Update next.config.js:
echo "module.exports = { output: 'export', distDir: 'dist' }" > next.config.js
npm run build

# 3. Test locally
cd ..
npm link
jibun start

# 4. Publish to npm
npm login
npm publish
```

---

## ⚙️ User Installation

```bash
npm install -g jibun

# Set env vars
export GROQ_API_KEY="gsk_..."
export SUPABASE_URL="https://..."
export SUPABASE_KEY="..."

# Run
jibun start
```

---

## 🔄 What Changed vs Original Plan

| Original | Updated |
|----------|---------|
| Vercel AI SDK | Raw `fetch` + `ReadableStream` + Groq SDK |
| Deployed Next.js on Vercel | Static build loaded by Electron |
| Cloudflare Workers | `node-cron` inside Hono backend |
| Hono as API layer | Hono + `node-server` as local HTTP server |
| `npx jibun start` launches backend + Electron shell | Same, but everything local |

---

## 🧩 Remaining Agents to Build

1. **`verifier.ts`** — Takes user explanation + original error, asks Groq if explanation shows understanding.
2. **`antiCheat.ts`** — Regex + AST analysis of submitted code.
3. **`streak.ts`** — Reads `notes/*/metadata.json`, calculates streaks.
4. **`motivation.ts`** — Burnout heuristics from session metadata.
5. **`explainer.ts`** — Generates `solutions.md` content (docs-only, no code).