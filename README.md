## `README.md`

```markdown
╔════════════════════════════════════════════════════════════════════════╗
║                                                                        ║
║   ██╗██╗██████╗ ██╗   ██╗███╗   ██╗    ██████╗ ██╗   ██╗████████╗██╗   ║
║   ██║██║██╔══██╗██║   ██║████╗  ██║    ██╔══██╗██║   ██║╚══██╔══╝██║   ║
║   ██║██║██████╔╝██║   ██║██╔██╗ ██║    ██████╔╝██║   ██║   ██║   ██║   ║
║   ╚═╝██║██╔══██╗██║   ██║██║╚██╗██║    ██╔══██╗██║   ██║   ██║   ╚═╝   ║
║   ██╗██║██████╔╝╚██████╔╝██║ ╚████║    ██████╔╝╚██████╔╝   ██║   ██╗   ║
║   ╚═╝╚═╝╚═════╝  ╚═════╝ ╚═╝  ╚═══╝    ╚═════╝  ╚═════╝    ╚═╝   ╚═╝   ║
║                                                                        ║
║        The Senior Dev Learning Companion — Build to Learn.             ║
║                                                                        ║
╚════════════════════════════════════════════════════════════════════════╝

┌────────────────────────────────────────────────────────────────────────┐
│  WHAT IS JIBUN?                                                        │
├────────────────────────────────────────────────────────────────────────┤
│                                                                        │
│  Jibun is a CLI agent that sits beside you while you build.            │
│                                                                        │
│  1. Write your idea in IDEA.md                                         │
│  2. Run `jibun init` → Groq generates your curriculum                  │
│  3. Run `jibun start` → Jibun watches your files in real-time          │
│  4. Complete each step → next one unlocks automatically                │
│  5. Get stuck? Press `h` for a hint + docs — never the answer          │
│                                                                        │
│  No copy-paste. No skipping. Earn every step.                          │
│                                                                        │
└────────────────────────────────────────────────────────────────────────┘

┌────────────────────────────────────────────────────────────────────────┐
│  QUICK START                                                           │
├────────────────────────────────────────────────────────────────────────┤
│                                                                        │
│   Step 1 — Describe your idea                                          │
│   ──────────────────────────────────────────────────────────────────   │
│   mkdir my-project && cd my-project                                    │
│   echo "# My Project\n\nI want to build a real-time collaborative      │
│   whiteboard." > IDEA.md                                               │
┌────────────────────────────────────────────────────────────────────────┐
│  INSTALL                                                               │
├────────────────────────────────────────────────────────────────────────┤
│                                                                        │
│   npm install -g 3_jibun                                               │
│                                                                        │
│   # Or use without installing:                                         │
│   npx 3_jibun <command>                                                │
│                                                                        │
└────────────────────────────────────────────────────────────────────────┘
│   Step 2 — Generate curriculum                                         │
│   ──────────────────────────────────────────────────────────────────   │
│   jibun init                                                           │
│                                                                        │
│   Step 3 — Start building                                              │
│   ──────────────────────────────────────────────────────────────────   │
│   jibun start                                                          │
│                                                                        │
│   Keyboard shortcuts while watching:                                   │
│   ┌─────┬─────────────────────────────────────────────────────────┐    │
│   │  h  │  Get a hint for the current step (calls Groq)           │    │
│   │  r  │  Re-show the current step instructions                  │    │
│   │  q  │  Quit gracefully                                        │    │
│   └─────┴─────────────────────────────────────────────────────────┘    │
│                                                                        │
│   Step 4 — Get a hint anytime                                          │
│   ──────────────────────────────────────────────────────────────────   │
│   jibun hint                                                           │
│                                                                        │
└────────────────────────────────────────────────────────────────────────┘

┌────────────────────────────────────────────────────────────────────────┐
│  ARCHITECTURE                                                          │
├────────────────────────────────────────────────────────────────────────┤
│                                                                        │
│   3_Jibun/                                                             │
│   ├── bin/                                                             │
│   │   └── jibun.js          CLI entry point (commander)                │
│   ├── src/commands/                                                    │
│   │   ├── init.js           Reads IDEA.md, scaffolds curriculum        │
│   │   ├── start.js          Watch mode + validation + keyboard input   │
│   │   └── hint.js           Manual "I'm stuck" command                 │
│   ├── src/core/                                                        │
│   │   ├── planner.js        Groq integration + exponential retry       │
│   │   ├── validator.js      Parses steps, validates files/folders      │
│   │   ├── watcher.js        chokidar file system watcher               │
│   │   └── intervention.js   Auto-hint after 10 min of no progress      │
│   ├── src/utils/                                                       │
│   │   ├── docsResolver.js   Maps concepts → exact MDN/Node.js URLs     │
│   │   └── logger.js         Colored CLI output (chalk)                 │
│   └── templates/                                                       │
│       └── instruction.md.hbs  Handlebars template for INSTRUCTION.md   │
│                                                                        │
└────────────────────────────────────────────────────────────────────────┘

┌────────────────────────────────────────────────────────────────────────┐
│  TECH STACK                                                            │
├────────────────────────────────────────────────────────────────────────┤
│                                                                        │
│   ┌─────────────────┬──────────────────────────────────────────────┐   │
│   │ Runtime         │  Node.js 18+ (ESM only, zero CommonJS)       │   │
│   │ CLI Framework   │  commander                                   │   │
│   │ File Watcher    │  chokidar (cross-platform, debounced)        │   │
│   │ LLM API         │  Groq SDK — llama-3.3-70b-versatile          │   │
│   │ State Storage   │  JSON in .jibun/state.json                   │   │
│   │ Validation      │  Regex + file existence + text search        │   │
│   │ Templates       │  handlebars                                  │   │
│   │ CLI Styling     │  chalk                                       │   │
│   └─────────────────┴──────────────────────────────────────────────┘   │
│                                                                        │
└────────────────────────────────────────────────────────────────────────┘

┌────────────────────────────────────────────────────────────────────────┐
│  PHILOSOPHY                                                            │
├────────────────────────────────────────────────────────────────────────┤
│                                                                        │
│   -  No copy-paste solutions. Jibun explains the WHY, not just WHAT.   │
│   -  Docs-first help. Every hint includes 2 specific MDN/Node URLs.    │ 
│   -  Validation gates. You cannot skip steps. Earn every unlock.       │
│   -  Regression awareness. Break old work? State rolls back.           │
│   -  Auto-intervention. Stuck 10+ min? Jibun nudges you proactively.   │
│   -  Vanilla by default. HTML + CSS + JS. No frameworks unless asked.  │
│                                                                        │
│   Built for learners who want to THINK like a senior engineer,         │
│   not copy-paste like a junior.                                        │
│                                                                        │
└────────────────────────────────────────────────────────────────────────┘

┌────────────────────────────────────────────────────────────────────────┐
│  LICENSE                                                               │
├────────────────────────────────────────────────────────────────────────┤
│                                                                        │
│   MIT — Build freely. Learn deeply.                                    │
│                                                                        │
│   Built with 💻 + ☕ + Groq by a developer who believes the best      │
│   way to learn is by building.                                         │
│                                                                        │
╚════════════════════════════════════════════════════════════════════════╝
```
