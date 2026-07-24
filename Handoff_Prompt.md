## Handoff Prompt for Tomorrow

Copy-paste this into your chat to resume exactly where we left off:

---

**Continue building `jibun` — the Senior Dev Learning Companion CLI agent.**

**Current state:**
- Folder: `3_Jibun/` (ESM, Node 18+, `type: "module" in package.json`)
- `bin/jibun.js` — CLI entry with `commander`, loads `.env` from tool root
- `src/utils/logger.js` — colored CLI output
- `src/core/planner.js` — Groq integration, generates `INSTRUCTION.md` from `IDEA.md`
- `src/core/validator.js` — parses steps, validates files/directories/usage, checks regressions across all completed steps
- `src/core/watcher.js` — `chokidar` watching files + directories (`addDir`, `unlinkDir`)
- `src/commands/init.js` — reads `IDEA.md`, calls Groq, writes `INSTRUCTION.md` + `.jibun/state.json`
- `src/commands/start.js` — watch mode, debounced full validation, shows current step, detects regressions, auto-advances
- `src/commands/hint.js` — stub (not yet implemented)

**What's working:**
- `jibun init` generates curriculum via Groq
- `jibun start` watches filesystem, validates current step, auto-advances on completion
- **Regression detection** — deleting files from completed steps triggers a warning
- **Directory watching** — folders are tracked, not just files

**What's NOT yet built:**
- `jibun hint` command — manual "I'm stuck" that reads current step and calls Groq for a hint + doc links
- `docsResolver.js` — mapping concepts to specific documentation URLs
- Handlebars template for `INSTRUCTION.md`
- The "stuck for >10 min" auto-intervention logic
- Graceful error handling for network failures, rate limits
- The actual curriculum content quality tuning (prompt engineering)

**Next priority:** Implement `jibun hint` — when the user runs it, read `.jibun/state.json`, find the current step in `INSTRUCTION.md`, send the step content to Groq with a "senior dev hint" prompt, and return a hint + 2 specific doc links. Do NOT give the answer.

**Tech constraints:** ESM only, `.js` extensions on all imports, Groq API key lives in `3_Jibun/.env`, CommonJS `require` is banned.

---

**Say "nxt" when you're back and we'll build the `hint` command.**