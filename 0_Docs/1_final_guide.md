## `README.md`

```markdown
# Jibun

> The Senior Dev Learning Companion — a CLI agent that turns any project idea into a hands-on, guided build session.

[![Node.js](https://img.shields.io/badge/node-%3E%3D18.0.0-brightgreen)](https://nodejs.org/)
[![License: MIT](https://img.shields.io/badge/License-MIT-yellow.svg)](https://opensource.org/licenses/MIT)

## What is Jibun?

Jibun is a local CLI agent that sits beside you while you build. You describe a project idea in `IDEA.md`, and Jibun generates a step-by-step curriculum in `INSTRUCTION.md`. Then it watches your filesystem in real-time, validates your progress, and only unlocks the next step when you have earned it.

Stuck? Press `h` while watching and Jibun will give you a targeted hint and specific documentation links — never the answer.

Built for learners who want to **think** like a senior engineer, not copy-paste like a junior.

---

## Install

```bash
npm install -g jibun
```

Or use it without installing:

```bash
npx jibun <command>
```

---

## Quick Start

### 1. Describe your idea

```bash
mkdir my-project && cd my-project
echo "# My Project\n\nI want to build a real-time collaborative whiteboard." > IDEA.md
```

### 2. Generate the curriculum

```bash
jibun init
```

This reads `IDEA.md`, calls the Groq LLM API, and writes `INSTRUCTION.md` + `.jibun/state.json`.

### 3. Start building

```bash
jibun start
```

Jibun watches your project folder. Create the files each step asks for. When validation passes, the next step unlocks automatically.

**Keyboard shortcuts while watching:**

| Key | Action |
|-----|--------|
| `h` | Get a hint for the current step |
| `r` | Re-show the current step |
| `q` | Quit gracefully |

### 4. Get a hint anytime

```bash
jibun hint
```

---

## How It Works

```
User runs: jibun init
  ↓
Jibun reads IDEA.md → calls Groq → generates INSTRUCTION.md
  ↓
User runs: jibun start
  ↓
Jibun watches PROJECT_NAME/ → validates after every file change
  ↓
Step passes validation → unlocks Step N+1
  ↓
User deletes a completed file → regression detected → state rolls back
  ↓
User stuck for 10 min → auto-intervention fires with hint + docs
```

---

## Architecture

```text
jibun/
├── bin/jibun.js              # CLI entry point (commander)
├── src/commands/
│   ├── init.js               # Reads IDEA.md, scaffolds curriculum
│   ├── start.js              # Watch mode + validation + keyboard input
│   └── hint.js               # Manual hint command
├── src/core/
│   ├── planner.js            # Groq integration + retry logic
│   ├── validator.js          # Parses steps, validates files/folders/usage
│   ├── watcher.js            # chokidar file system watcher
│   └── intervention.js       # Auto-hint after 10 min of no progress
├── src/utils/
│   ├── docsResolver.js       # Maps concepts → exact MDN/Node.js URLs
│   └── logger.js             # Colored CLI output
└── templates/
    └── instruction.md.hbs    # Handlebars template for INSTRUCTION.md
```

---

## Tech Stack

| Layer | Choice |
|-------|--------|
| Runtime | Node.js 18+ (ESM) |
| CLI Framework | `commander` |
| File Watcher | `chokidar` |
| LLM API | Groq SDK (`groq-sdk`) |
| Config / State | JSON in `.jibun/state.json` |
| Validation | Regex + file existence + text search |
| Templates | `handlebars` |
| Styling | `chalk` |

---

## Configuration

Create a `.env` file in the `jibun` installation directory (or wherever `bin/jibun.js` lives):

```env
GROQ_API_KEY=gsk_xxxxxxxxxxxxxxxxxxxxxxxx
```

Get your key at [console.groq.com/keys](https://console.groq.com/keys).

---

## Philosophy

- **No copy-paste solutions.** Jibun explains the *why*, not just the *what*.
- **Docs-first help.** Every hint includes 2 specific documentation URLs (MDN, Node.js, Can I Use).
- **Validation gates.** You cannot skip steps. Each one builds on the last.
- **Regression awareness.** Delete a file from a completed step and Jibun rolls your state back.
- **Auto-intervention.** Stuck for 10 minutes? Jibun proactively nudges you.
- **Vanilla by default.** Unless you explicitly ask otherwise, the curriculum uses HTML, CSS, and vanilla JavaScript — no frameworks, no build tools.

---

## License

MIT
```

---

## `INTERVIEW_GUIDE.md`

```markdown
# Jibun — Interview Study Guide

> Everything you need to know to explain how you built Jibun, why you made each decision, and what technical concepts it covers.

---

## Table of Contents

1. [Project Overview](#1-project-overview)
2. [Architecture & Design Decisions](#2-architecture--design-decisions)
3. [Node.js Concepts Covered](#3-nodejs-concepts-covered)
4. [CLI Development](#4-cli-development)
5. [File System & Watching](#5-file-system--watching)
6. [LLM Integration](#6-llm-integration)
7. [Validation & State Management](#7-validation--state-management)
8. [Error Handling & Resilience](#8-error-handling--resilience)
9. [ESM vs CommonJS](#9-esm-vs-commonjs)
10. [Interview Q&A Cheat Sheet](#10-interview-qa-cheat-sheet)

---

## 1. Project Overview

### What is Jibun?

Jibun is a **local CLI agent** that acts as a senior developer mentor. It takes a project idea, generates a step-by-step curriculum via an LLM (Groq), then watches the learner's filesystem in real-time to validate progress, detect regressions, and offer hints when stuck.

### Why did you build this?

Most tutorials hand you code. Jibun forces you to **build** it. It validates your work, explains trade-offs, and only unlocks the next step when you have earned it. It is designed for **active learning**, not passive consumption.

### Key Differentiators

| Feature | Why It Matters |
|---------|----------------|
| Real-time file watching | Immediate feedback loop — no manual checking |
| Regression detection | Teaches maintainability — you can't break old work |
| Auto-rollback | State rewinds when you delete completed files |
| Docs-first hints | Teaches self-sufficiency, not dependency on the tool |
| Auto-intervention | Detects when you're stuck and nudges you proactively |
| Vanilla JS default | Learners master fundamentals before frameworks |

---

## 2. Architecture & Design Decisions

### 2.1 Why a CLI tool and not a web app?

- **Local filesystem access** — Jibun needs to read, write, and watch files. A browser can't do this securely.
- **No UI overhead** — The learner is already in their code editor. A CLI stays out of the way.
- **Familiar workflow** — Developers live in terminals. `npm install`, `git`, `node` — CLI is natural.

### 2.2 Why ESM (`"type": "module"`) and not CommonJS?

- **Top-level `await`** — cleaner async code without IIFEs.
- **Static analysis** — ESM imports are analyzable at parse time (better tree-shaking, bundling).
- **Future-proof** — Node.js is moving toward ESM as the default. CommonJS is legacy.
- **Groq SDK uses ESM** — avoids `createRequire` hacks.

Trade-off: Must add `.js` to every import. No `__dirname`/`__filename` without `import.meta.url`.

### 2.3 Why Groq and not OpenAI/Claude?

- **Speed** — Groq is optimized for inference speed (tokens/sec).
- **Cost** — Competitive pricing for high-throughput use.
- **Llama 3.3 70B** — Open-weight model, no vendor lock-in.
- **JSON mode support** — Structured output for hints without fragile regex parsing.

### 2.4 Why `chokidar` over Node's built-in `fs.watch`?

| `fs.watch` | `chokidar` |
|------------|------------|
| Unreliable on macOS (uses `kqueue`, has EMFILE issues) | Cross-platform, battle-tested |
| No recursive watching | Recursive by default |
| No debouncing | Built-in debouncing |
| Different behavior per OS | Consistent API across Windows/macOS/Linux |

`chokidar` is what VS Code, Webpack, and Vite use under the hood.

### 2.5 Why JSON for state instead of a database?

- **Zero dependencies** — No SQLite, no MongoDB, no setup.
- **Human-readable** — `.jibun/state.json` is inspectable and debuggable.
- **Git-friendly** — Can be committed to track learning progress.
- **Fast enough** — State is tiny (< 1KB). No query complexity.

### 2.6 Why regex-based validation instead of AST parsing?

- **Simplicity** — Checking `file exists && text contains X` covers 90% of cases.
- **Speed** — No parsing overhead. Works for HTML, CSS, JS, JSON without separate parsers.
- **Extensibility** — Can add AST checks later (e.g., `acorn` for JS) without breaking existing validators.

Trade-off: Can't validate semantic correctness (e.g., "does this function actually work?"). But that's intentional — Jibun is a guide, not a test runner.

---

## 3. Node.js Concepts Covered

### 3.1 `fs` Module (File System)

```js
fs.readFileSync(path, 'utf-8')   // Read IDEA.md, INSTRUCTION.md
fs.writeFileSync(path, data)      // Write state.json, INSTRUCTION.md
fs.existsSync(path)               // Check if file/folder exists
fs.mkdirSync(path)                // Create .jibun/ directory
fs.readdirSync(dir)               // Recursively scan project for files
fs.statSync(path)                 // Check if path is file or directory
```

**Concepts:** Synchronous vs async I/O, file descriptors, encoding, permissions, recursive directory traversal.

### 3.2 `path` Module

```js
path.join(__dirname, '../.env')      // Cross-platform path construction
path.resolve('file.txt')              // Absolute path from relative
path.relative(process.cwd(), file)    // Relative path for display
path.basename('src/app.js')           // 'app.js'
path.dirname('src/app.js')            // 'src'
path.extname('src/app.js')            // '.js'
```

**Concepts:** Cross-platform path separators (`/` vs `\`), path normalization, absolute vs relative paths.

### 3.3 `process` Object

```js
process.cwd()           // Current working directory (user's project)
process.env.GROQ_API_KEY // Environment variables
process.exit(0)         // Graceful shutdown
process.on('SIGINT', ...) // Handle Ctrl+C
process.stdin.isTTY     // Check if stdin is interactive terminal
process.stdin.setRawMode(true) // Read single keypresses without Enter
```

**Concepts:** Process lifecycle, environment isolation, signal handling, TTY detection.

### 3.4 `url` Module (for ESM)

```js
import { fileURLToPath } from 'url';
const __filename = fileURLToPath(import.meta.url);
const __dirname = dirname(__filename);
```

**Concepts:** `import.meta.url` is the ESM equivalent of `__filename`. You must derive `__dirname` manually in ESM.

### 3.5 Streams & Buffers

- `process.stdin` is a readable stream.
- `fs.readFileSync` returns a Buffer or string depending on encoding.
- `JSON.parse()` on a Buffer auto-coerces to string in modern Node.

---

## 4. CLI Development

### 4.1 `commander` — CLI Framework

```js
const program = new Command();
program
  .name('jibun')
  .description('The Senior Dev Learning Companion')
  .version('0.1.0');

program
  .command('init')
  .description('Read IDEA.md and scaffold')
  .action(init);
```

**Concepts:** Subcommands, option parsing, help text generation, action handlers.

### 4.2 `chalk` — Terminal Styling

```js
chalk.blue('ℹ ')      // Info prefix
chalk.green('✔ ')     // Success prefix
chalk.red('✖ ')       // Error prefix
chalk.cyan(`▸ Step ${num}`)  // Step header
```

**Concepts:** ANSI escape codes, terminal color support detection, cross-platform compatibility.

### 4.3 Shebang (`#!/usr/bin/env node`)

```js
#!/usr/bin/env node
```

Tells the OS to execute the file with Node.js. Required for `npm link` to work as a global binary.

### 4.4 `npm link` — Local Development

```bash
npm link        # Makes `jibun` available globally
npm unlink -g jibun  # Removes global link
```

**Concepts:** Symbolic links, global vs local packages, `bin` field in `package.json`.

### 4.5 Keyboard Input in Raw Mode

```js
process.stdin.setRawMode(true);
process.stdin.on('data', (key) => {
  if (key === '\u0003') process.exit(0); // Ctrl+C
  if (key === 'h') showHint();
});
```

**Concepts:** Raw mode vs cooked mode, keypress events, signal handling, TTY streams.

---

## 5. File System & Watching

### 5.1 `chokidar` Configuration

```js
chokidar.watch(projectPath, {
  ignored: [
    /(^|[\\/])\../,        // dotfiles
    '**/node_modules/**',   // npm packages
    '**/.jibun/**',         // internal state
  ],
  persistent: true,         // Keep process alive
  ignoreInitial: true,      // Don't fire on startup
  depth: 99,                // Watch nested folders
  awaitWriteFinish: {       // Wait for file writes to settle
    stabilityThreshold: 100,
    pollInterval: 50
  },
});
```

**Concepts:** Debouncing, file-locking (Windows), ignore patterns, recursive watching, polling vs native watchers.

### 5.2 Debouncing Validation

```js
clearTimeout(debounceTimer);
debounceTimer = setTimeout(() => runFullValidation(), 300);
```

When a user creates a folder with 10 files inside, `chokidar` fires 10 `add` events. Debouncing collapses them into a single validation pass.

**Concepts:** Event coalescing, timer management, race conditions.

### 5.3 Recursive File Search

```js
function getAllFiles(dir, exclude) {
  let results = [];
  const list = fs.readdirSync(dir);
  for (const file of list) {
    if (exclude.includes(file)) continue;
    const fullPath = path.join(dir, file);
    const stat = fs.statSync(fullPath);
    if (stat.isDirectory()) {
      results = results.concat(getAllFiles(fullPath, exclude));
    } else {
      results.push(fullPath);
    }
  }
  return results;
}
```

**Concepts:** Depth-first search, directory traversal, permission error handling (`try/catch`), exclusion filtering.

---

## 6. LLM Integration

### 6.1 Groq SDK

```js
import Groq from 'groq-sdk';
const groq = new Groq({ apiKey: process.env.GROQ_API_KEY });

const chatCompletion = await groq.chat.completions.create({
  messages: [
    { role: 'system', content: SYSTEM_PROMPT },
    { role: 'user', content: ideaContent }
  ],
  model: 'llama-3.3-70b-versatile',
  temperature: 0.7,
  max_tokens: 4096,
  response_format: { type: 'json_object' }  // Structured output
});
```

**Concepts:** Chat completions API, system vs user prompts, temperature (creativity vs determinism), token limits, JSON mode.

### 6.2 Prompt Engineering

**System prompt design principles:**
- **Role priming** — "You are Jibun, a patient senior software engineer mentor."
- **Output format constraints** — Exact markdown structure, no conversational text.
- **Guardrails** — "Tech stack is HTML, CSS, vanilla JavaScript ONLY."
- **Examples in prompt** — "Write `folder/file.js`, NEVER just `file.js`."
- **Tone rules** — "Never say 'just' or 'simply'."

**Why this matters:** LLMs are stochastic. Without strict formatting rules, output varies wildly. The validation parser depends on consistent `INSTRUCTION.md` structure.

### 6.3 JSON Mode for Hints

```js
response_format: { type: 'json_object' }
```

Forces the LLM to return valid JSON:
```json
{
  "hint": "...",
  "docs": ["url1", "url2"],
  "question": "..."
}
```

**Concepts:** Structured generation, schema enforcement, parsing safety.

---

## 7. Validation & State Management

### 7.1 State Machine

```
State: { currentStep: 0, totalSteps: 8 }

Step 1 passes validation → currentStep: 1
Step 2 passes validation → currentStep: 2
Delete Step 1 file → regression detected → currentStep: 0
```

**Concepts:** State machines, idempotency, rollback strategies, event-driven state transitions.

### 7.2 Validation Pipeline

```
File change detected
  ↓
Debounce (300ms)
  ↓
Validate ALL steps up to current + 1
  ↓
Check regressions (steps ≤ currentStep that now fail)
  ↓
If regressions → rollback to first broken step
  ↓
If no regressions and current step passes → advance
```

**Concepts:** Pipeline architecture, batch validation, defensive programming.

### 7.3 Regex Parsing of Markdown

```js
const allSteps = [...content.matchAll(/###\s*Step\s*(\d+)[\s:]*(.+)/g)];
```

**Concepts:** Greedy vs lazy matching, capture groups, global flag, `matchAll` iterator.

---

## 8. Error Handling & Resilience

### 8.1 Exponential Backoff Retry

```js
const MAX_RETRIES = 3;
const BASE_DELAY_MS = 2000;

async function callGroqWithRetry(makeRequest, attempt = 1) {
  try {
    return await makeRequest();
  } catch (err) {
    const isRetryable = err.status === 429 || err.status >= 500;
    if (!isRetryable || attempt > MAX_RETRIES) throw err;
    
    const delay = BASE_DELAY_MS * Math.pow(2, attempt - 1); // 2s, 4s, 8s
    await new Promise(r => setTimeout(r, delay));
    return callGroqWithRetry(makeRequest, attempt + 1);
  }
}
```

**Concepts:** Exponential backoff, jitter (could add), circuit breaker pattern, idempotency.

### 8.2 Graceful Degradation

If Groq fails during auto-intervention:
```js
try {
  const hint = await getHintFromGroq(stepContent);
} catch (err) {
  // Fallback: use local docs resolver
  const concepts = extractConcepts(stepContent);
  const docs = resolveDocs(concepts);
}
```

**Concepts:** Fallback strategies, graceful degradation, offline-first thinking.

### 8.3 Windows EPERM Handling

```js
watcher.on('error', error => {
  if (error.code === 'EPERM') return; // Silently ignore Windows permission errors
  logger.error(`Watcher error: ${error.message}`);
});
```

**Concepts:** Platform-specific error codes, defensive error handling, fail-soft vs fail-hard.

---

## 9. ESM vs CommonJS

### 9.1 Key Differences

| Feature | CommonJS (`require`) | ESM (`import`) |
|---------|---------------------|----------------|
| Syntax | `const x = require('x')` | `import x from 'x'` |
| Loading | Synchronous, runtime | Asynchronous, parse-time |
| Top-level await | No | Yes |
| `__dirname` | Built-in | Must derive from `import.meta.url` |
| File extensions | Optional | Required (`.js`) |
| Tree-shaking | No | Yes |
| Dynamic imports | `require()` | `await import()` |

### 9.2 ESM Gotchas We Hit

```js
// In ESM, __dirname doesn't exist. Must do this:
import { fileURLToPath } from 'url';
const __filename = fileURLToPath(import.meta.url);
const __dirname = dirname(__filename);
```

```js
// All imports MUST have .js extension
import logger from '../utils/logger.js';  // ✅
import logger from '../utils/logger';     // ❌
```

---

## 10. Interview Q&A Cheat Sheet

### Q: "Why did you choose Node.js for this?"

> Node.js gives us direct filesystem access, a rich standard library (`fs`, `path`, `process`), and a massive npm ecosystem. Since Jibun is a CLI tool that watches files and spawns processes, Node is the natural choice. ESM support in Node 18+ also lets us use modern JavaScript without transpilers.

### Q: "How does the file watcher work?"

> We use `chokidar`, which abstracts OS-specific APIs (`FSEvents` on macOS, `ReadDirectoryChangesW` on Windows, `inotify` on Linux). It fires events when files are added, changed, or deleted. We debounce rapid events (e.g., creating a folder with 10 files) and run validation only after the filesystem settles.

### Q: "What happens if the user deletes a file from a completed step?"

> We validate **all** steps up to the current one on every change. If a previously completed step now fails, we detect a regression, roll the state back to before that step, and re-show the instructions. This teaches the learner that software is maintained, not just built once.

### Q: "How do you handle LLM failures?"

> Three layers: (1) Exponential backoff retry for rate limits and 5xx errors. (2) If Groq is completely unreachable during auto-intervention, we fall back to a local docs resolver that maps concepts to MDN/Node.js URLs. (3) JSON parsing of hints is wrapped in try/catch — if the LLM returns malformed JSON, we show the raw text instead of crashing.

### Q: "Why not use a database for state?"

> The state is tiny — just a step counter and timestamps. JSON on disk is zero-dependency, human-readable, and git-friendly. For a local CLI tool, adding SQLite or a database would be over-engineering. If we ever need multi-user support, we'd reconsider.

### Q: "How do you prevent the LLM from giving away answers?"

> The system prompt explicitly forbids writing code: "NEVER write code for them. No copy-paste solutions." We also use temperature 0.8 for hints (slightly creative but not random) and ask the model to explain concepts in plain English first. The validation layer ensures they still have to write the code themselves.

### Q: "What was the hardest bug you fixed?"

> On Windows, `chokidar` threw `EPERM` errors when trying to watch system-protected directories or reparse points (like OneDrive folders). The fix was to silently ignore `EPERM` errors in the watcher error handler and add `awaitWriteFinish` to handle Windows file-locking during saves.

### Q: "How would you scale this?"

> Short term: Add AST-based validation (e.g., `acorn` for JS) to check semantic correctness, not just file existence. Add a `jibun status` command for non-interactive progress checks.
> Long term: Package curricula as shareable templates, add a plugin system for custom validators, and support remote pair-programming via WebSocket collaboration.

### Q: "What design patterns did you use?"

> - **Command pattern** — Each CLI command (`init`, `start`, `hint`) is a separate module with a single responsibility.
> - **Observer pattern** — `chokidar` watches files; our callback reacts to events.
> - **State machine** — `currentStep` drives the entire flow. Transitions are validated before advancing.
> - **Pipeline** — Validation runs in stages: parse → check files → check regressions → advance or rollback.
> - **Strategy pattern** — Docs resolver uses exact-match first, then partial-match fallback.

---

## Bonus: Topics to Mention

- **Environment variable security** — `.env` is gitignored; API key never leaves the machine.
- **Cross-platform paths** — Always use `path.join()`, never string concatenation with `/`.
- **Memory management** — `setInterval` timers are cleaned up on SIGINT to prevent memory leaks.
- **Testing strategy** — Unit tests for validators, integration tests with mock filesystems (`mock-fs`), E2E tests with actual Groq calls behind a flag.
- **Accessibility** — CLI uses symbols (✔ ✖ ⚠) + color, but also text labels for screen readers.

---

## File Count

- **11 source files** (JS + templates)
- **~800 lines** of application code
- **0 runtime dependencies** for core logic (only CLI/LLM/watch utilities)
- **100% ESM**, zero CommonJS
