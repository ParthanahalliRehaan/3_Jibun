## 🎯 PROJECT PROMPT: JIBUN — AI Study Companion

### What It Is
A desktop GUI app (floating window on screen) that acts as a strict study companion for developers. It forces you to **learn by understanding**, not copy-pasting AI code. No data is stored in any database — everything lives in a local `notes/` folder inside the user's project.

---

### Core Behavior

**1. Project Scanning**
- User clicks the floating GUI → Jibun scans the current project directory
- Detects errors, code smells, anti-patterns in the codebase
- Creates/updates a `notes/` folder at project root with this structure:
  ```
  notes/
  └── 0/                          # Day 0 (increments per session)
      ├── errors.md               # All errors found in scan
      ├── solutions.md            # Documentation + links to official docs (NO raw code solutions)
      └── mistakes.md             # What the user did wrong + conceptual explanations
  └── 1/                          # Next session
      ├── errors.md
      ├── solutions.md
      └── mistakes.md
  ```

**2. Learning Flow (Strict Anti-AI)**
- **Phase 1 — Documentation Only:** Agent gives conceptual explanation + links to official docs. Zero code.
- User clicks "I read and understood" → 
- **Phase 2 — Code Verification:** Agent gives a minimal code snippet for user to verify/fix. User must explain what changed and why.
- Agent checks if explanation shows real understanding (not AI-generated fluff).

**3. Daily Challenges**
- Based on a study plan (e.g., Node.js 11-day plan from a YouTube course)
- Each day has specific topics, skip lists, and hands-on challenges
- Challenges have `forbiddenPatterns` — regex that detects AI-generated code
- If user passes cleanly: +points
- If AI detected: -points + roasting message

**4. Gamification**
- Streaks (consecutive days)
- Points system
- Burnout detection (too many errors, late night coding, dropping streak)
- Motivation modes: roasting / encouraging / zen

---

### Tech Stack (Non-Negotiable)

| Layer | Tech | Why |
|-------|------|-----|
| Backend API | **Hono** (not Express) | Lightweight, modern, built-in TypeScript, faster |
| Frontend | **Next.js + Vercel AI SDK** | Streaming chat, App Router |
| Desktop Shell | **Electron** or **Tauri** | Floating window on Windows |
| LLM | **Groq API** | Fast inference, streaming |
| Embeddings | **BAAI/bge-large-en-v1.5** | Free, 1024-dim, semantic search |
| Vector Store | **Supabase pgvector** | Only for code context retrieval, NOT user data |
| Data Storage | **Local filesystem only** (`notes/` folder) | Zero database for user data |
| Orchestration | **LangGraph** | Multi-agent workflow: scan → retrieve → explain → verify |

---

### File Structure

```
jibun/
├── backend/                    # Hono server
│   ├── src/
│   │   ├── index.ts            # Hono app entry
│   │   ├── agents/
│   │   │   ├── scanner.ts      # File system scan + error detection
│   │   │   ├── explainer.ts    # Generate docs-only explanations
│   │   │   ├── verifier.ts     # Check if user explanation is real
│   │   │   ├── antiCheat.ts    # Detect AI-generated code
│   │   │   ├── streak.ts       # Track streaks from notes/ metadata
│   │   │   └── motivation.ts   # Burnout detection + nudges
│   │   ├── routes/
│   │   │   ├── scan.ts         # POST /api/scan
│   │   │   ├── explain.ts      # POST /api/explain
│   │   │   ├── verify.ts       # POST /api/verify
│   │   │   ├── chat.ts         # POST /api/chat (streaming)
│   │   │   └── streak.ts       # GET /api/streak
│   │   ├── lib/
│   │   │   ├── groq.ts         # Groq API client
│   │   │   ├── embeddings.ts   # BGE embedding generation
│   │   │   ├── supabase.ts     # Vector search only (no user data)
│   │   │   └── fileWriter.ts   # Writes to notes/ folder
│   │   └── types.ts            # Internal types
│   └── package.json
│
├── frontend/                   # Next.js app (Electron shell)
│   ├── app/
│   │   ├── page.tsx            # Floating dashboard
│   │   └── api/chat/route.ts   # Streaming chat
│   ├── components/
│   │   ├── FloatingWindow.tsx  # The GUI frame
│   │   ├── ScanButton.tsx      # Trigger project scan
│   │   ├── DocViewer.tsx       # Read solutions.md
│   │   ├── CodeVerify.tsx      # Phase 2 verification UI
│   │   ├── StreakCard.tsx      # Streak display
│   │   └── ChatInterface.tsx   # AI chat
│   └── package.json
│
├── cli/                        # npm package entry
│   └── bin/
│       └── jibun.js            # `npx jibun start`
│
└── shared/                     # Common types
    └── src/
        └── index.ts
```

---

### Critical Rules

1. **NO database for user data** — Everything goes to `notes/` folder as markdown
2. **Hono, NOT Express** for backend
3. **solutions.md must NEVER contain raw code fixes** — Only conceptual explanation + official doc links
4. **Anti-cheat must be aggressive** — Pattern matching + AST analysis + explanation quality check
5. **Streaming responses** — All AI interactions stream in real-time
6. **LangGraph orchestration** — Scanner → Retriever → Explainer → (user reads) → Verifier → StreakUpdate

---

### Example notes/0/solutions.md Output

```markdown
# Solutions — Session 0

## Error: Hydration mismatch in Next.js

### What's Happening
Your server-rendered HTML doesn't match what React expects on the client. This usually happens when you use browser-only APIs (like `window`, `document`) during server-side rendering.

### Conceptual Fix
You need to ensure the component that uses client-only APIs only runs on the client. Next.js provides a way to mark components as client-only.

### Official Docs
- [Next.js Client Components](https://nextjs.org/docs/app/building-your-application/rendering/client-components)
- [React Hydration](https://react.dev/reference/react-dom/client/hydrateRoot)

### Related Mistakes
See [mistakes.md](./mistakes.md#hydration-errors)

---

## Error: Unhandled Promise Rejection

### What's Happening
An async operation failed but you didn't catch the error with `.catch()` or `try/catch`.

### Conceptual Fix
Always wrap async operations in try/catch blocks or chain `.catch()` to promises.

### Official Docs
- [MDN: try...catch](https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Statements/try...catch)
- [Node.js Error Handling](https://nodejs.org/api/errors.html)

### Related Mistakes  
See [mistakes.md](./mistakes.md#unhandled-rejections)
```

---

### Example notes/0/mistakes.md Output

```markdown
# Mistakes — Session 0

## Hydration Errors

**What you did:** Used `window.innerWidth` directly in a component without checking if `window` exists.

**Why it's wrong:** During SSR, `window` is `undefined`. The server renders one thing, the client expects another.

**How to avoid:** Always check `typeof window !== 'undefined'` or use Next.js dynamic imports with `ssr: false`.

**Pattern to watch for:** Any direct browser API usage in components that render on server.
```

---

### Example notes/0/errors.md Output

```markdown
# Errors Detected — Session 0

| # | Error | File | Line | Status |
|---|-------|------|------|--------|
| 1 | Hydration failed | app/page.tsx | 15 | Open |
| 2 | UnhandledPromiseRejection | api/route.ts | 42 | Open |
| 3 | Type 'string' not assignable | components/Card.tsx | 8 | Open |

Detected at: 2026-07-20T11:05:00Z
Project: /home/user/my-next-app
```

---

### Anti-Cheat Detection

The `verifier.ts` agent checks:

```typescript
// Forbidden patterns that suggest AI copy-paste
const forbiddenPatterns = [
  /\/\/ Generated by AI/i,
  /\/\/ This code was generated/i,
  /Here is the (fixed|correct|updated) code/i,
  /```(?:typescript|javascript|tsx|jsx)\n\s*\/\/ Solution/i,
];

// AST-based checks
function detectAICode(code: string): number {
  let score = 0;
  if (hasPerfectErrorHandling(code)) score += 20; // Too perfect for beginner
  if (hasGenericVariableNames(code)) score += 15;  // data, result, temp
  if (hasNoComments(code)) score += 10;            // AI often skips comments
  if (hasAdvancedPatterns(code)) score += 25;      // Patterns beyond skill level
  return score; // > 50 = likely AI
}
```

---

### Build Instructions Needed

Give me step-by-step commands:
1. `mkdir` commands
2. `npm install` for each package
3. File creation order
4. One file at a time, not all at once

---

**That's the full spec.** Ready to build.