# 🎯 Jibun — Build Your Own AI-Powered Study Companion

> **Role:** You are a student developer. I am your teacher. I will tell you **what** to build and **why**, but **not how**. Every time you need to write code, I will point you to the official documentation. You read it, understand it, and build it yourself. That is how real developers grow.

---

## 🧠 What You Will Build

A full-stack application that acts as your **personal AI study companion**. It doesn't teach you — it *unlocks* you. Jibun monitors your coding projects, detects errors, retrieves relevant context from your codebase, generates personalized fixes, tracks your study streaks, and nudges you with motivation tailored to your burnout patterns.

### Core Capabilities

1. **Smart Reminders & Streak Tracking** — Tracks your daily coding/study habits and sends scheduled review prompts via Cloudflare cron triggers.
2. **File Monitor & Error Detection** — Watches your project folder for new errors, log changes, and file modifications.
3. **RAG-Powered Fix Generation** — Uses embeddings of your actual codebase (stored in Supabase pgvector) to retrieve relevant files and generate context-aware fixes via Groq API.
4. **Motivational Agent** — Detects burnout patterns from your study history and injects personalized nudges (Roasting / Encouraging / Zen modes).
5. **Streaming Chat Interface** — Real-time AI responses via Vercel AI SDK in a Next.js dashboard.
6. **Multi-Agent Orchestration** — LangGraph coordinates file monitoring, error retrieval, fix generation, motivation, and scheduling as a unified agentic workflow.

---

## 🛠️ Tech Stack (Non-Negotiable)

| Layer                    | Technology                          | Why It Wins |
|--------------------------|-------------------------------------|-------------|
| **Orchestration**        | **LangGraph**                       | Agents *remember* your last error and follow up intelligently. Stateful, graph-based workflows beat simple cron + static UI. |
| **Frontend**             | **Vercel AI SDK + Next.js**         | Streaming AI responses, type-safe, App Router, server components. The gold standard for AI apps in 2026. |
| **Database**             | **Supabase (Postgres + pgvector)**  | Embeddings + relational data in one place. No separate vector DB. Cheaper, simpler, zero vendor lock-in. |
| **Backend / Scheduling** | **Cloudflare Workers**              | Edge-deployed, serverless, cron triggers for reminders. Runs close to users, cheap, fast cold starts. |
| **LLM Inference**        | **Groq API**                        | Blazing fast inference (tokens/ms). Perfect for streaming real-time fixes and motivation messages. |
| **Embeddings**           | **BAAI/bge-large-en-v1.5**          | Free, high-quality, 1024-dimensional embeddings. Industry standard for semantic search in 2026. |

---

## 📁 Project Folder Structure

Create this exact structure. Every file has a purpose. Do not skip any.

```
jibun/
├── frontend/                          # Next.js app (Vercel)
│   ├── app/
│   │   ├── layout.tsx                 # Root layout with providers
│   │   ├── page.tsx                   # Main dashboard: streak, chat, graph
│   │   ├── api/
│   │   │   └── chat/
│   │   │       └── route.ts           # Streaming chat API route
│   │   └── globals.css                # Tailwind + custom styles
│   ├── components/
│   │   ├── ChatInterface.tsx          # Streaming chat UI
│   │   ├── StreakCard.tsx             # Study streak visualization
│   │   ├── ErrorFeed.tsx              # Recent errors + fixes
│   │   ├── MotivationBadge.tsx        # Gamification badges
│   │   └── GraphViewer.tsx            # LangGraph state visualization
│   ├── lib/
│   │   ├── supabase.ts                # Supabase client init
│   │   └── utils.ts                   # Helpers
│   ├── hooks/
│   │   ├── useChat.ts                 # Vercel AI SDK chat hook wrapper
│   │   └── useStreak.ts               # Real-time streak subscription
│   ├── types/
│   │   └── index.ts                   # TypeScript interfaces
│   ├── public/
│   │   └── assets/                    # Icons, images
│   ├── next.config.js                 # Next.js config
│   ├── tailwind.config.ts             # Tailwind theme
│   ├── tsconfig.json                  # TypeScript config
│   └── package.json                   # Frontend dependencies
│
├── backend/                           # Cloudflare Workers
│   ├── src/
│   │   ├── index.ts                   # Worker entry — fetch + scheduled handlers
│   │   ├── langgraph/
│   │   │   ├── graph.ts               # LangGraph state graph definition
│   │   │   ├── nodes/
│   │   │   │   ├── fileMonitor.ts     # Detects file changes / errors
│   │   │   │   ├── errorContext.ts    # Retrieves relevant code via pgvector
│   │   │   │   ├── fixGenerator.ts    # Groq API streaming fix generation
│   │   │   │   ├── motivation.ts      # Burnout detection + nudge injection
│   │   │   │   └── scheduler.ts       # Cron-based reminder orchestration
│   │   │   └── state.ts               # Shared LangGraph state schema
│   │   ├── embeddings.ts              # BGE embedding generation
│   │   ├── supabase.ts                # Supabase client + vector queries
│   │   ├── groq.ts                    # Groq API client
│   │   └── github.ts                  # Optional: repo ingestion (from Cognex)
│   ├── wrangler.toml                  # Worker config + cron triggers
│   └── package.json                   # Worker dependencies
│
├── supabase/
│   └── migrations/
│   │   └── 001_init.sql               # Schema: users, streaks, errors, embeddings, reminders
│   └── functions/
│       └── generate-embedding/        # Supabase Edge Function (optional)
│           └── index.ts               # Async embedding generation
│
└── README.md                          # Your project notes
```

---

## 🔧 Step-by-Step Build Instructions

---

### ✅ STEP 1: Initialize the Root Project Folder

**What to do:**

```bash
mkdir jibun
cd jibun
```

**Why:** This is your monorepo. Everything lives here. Keeping frontend and backend separate but in one root folder makes deployment and mental model clean.

---

### ✅ STEP 2: Set Up the Next.js Frontend

**What to do:**

```bash
npx create-next-app@latest frontend --typescript --tailwind --eslint --app --src-dir --no-turbopack
```

**Why:** Next.js App Router with TypeScript and Tailwind is the industry standard for AI-powered dashboards in 2026. The Vercel AI SDK is built for this stack.

**Go read this first:**
- 📖 [Next.js App Router — Getting Started](https://nextjs.org/docs/app)
- 📖 [Vercel AI SDK — Streaming Quickstart](https://sdk.vercel.ai/docs/getting-started) citeweb_search:9#5

**Then install dependencies:**

```bash
cd frontend
npm install ai @ai-sdk/react @ai-sdk/groq @supabase/supabase-js zod
npm install -D @types/node
```

**Why:**
- `ai` + `@ai-sdk/react` → Vercel AI SDK core + React hooks for streaming.
- `@ai-sdk/groq` → Groq provider adapter for the AI SDK.
- `@supabase/supabase-js` → Talk to your Supabase database.
- `zod` → Schema validation for AI tool calls and form inputs.

---

### ✅ STEP 3: Set Up the Cloudflare Worker (Backend)

**What to do:**

```bash
cd ..
mkdir backend
cd backend
npm create cloudflare@latest -- jibun-worker
```

During setup, choose:
- **What would you like to start with?** → `Hello World example`
- **Which template?** → `Worker only`
- **Which language?** → `TypeScript`
- **Use git?** → `Yes`
- **Deploy now?** → `No`

```bash
cd jibun-worker
```

**Why:** Cloudflare Workers run your backend logic at the edge. You need both `fetch` handlers (for API requests) and `scheduled` handlers (for cron reminders). This is unique to Workers — most serverless platforms only do HTTP.

**Go read this first:**
- 📖 [Cloudflare Workers — Get Started Guide (CLI)](https://developers.cloudflare.com/workers/get-started/guide/)
- 📖 [Cloudflare Workers Cron Triggers](https://developers.cloudflare.com/workers/configuration/cron-triggers/) citeweb_search:9#7

**Then install dependencies:**

```bash
npm install langgraph @langchain/groq @supabase/supabase-js
npm install -D @cloudflare/workers-types typescript
```

**Why:**
- `langgraph` → The orchestration engine. Defines stateful agent workflows as graphs.
- `@langchain/groq` → LangChain Groq integration for LLM calls inside LangGraph nodes.
- `@supabase/supabase-js` → Database client from the Worker.

**Important note on Cron Triggers:** Cloudflare free plan allows **3 cron triggers per worker**. Paid plan ($5/month) allows **5**. If you need more scheduled tasks, split across workers or use an external HTTP scheduler. citeweb_search:9#1

---

### ✅ STEP 4: Configure Your Worker (`wrangler.toml`)

**What to do:**

Open `wrangler.toml` in your backend folder.

```toml
name = "jibun-worker"
main = "src/index.ts"
compatibility_date = "2026-07-15"

# Node.js compatibility (needed for LangGraph + crypto)
compatibility_flags = ["nodejs_compat"]

# Cron triggers for reminders (UTC time)
# Daily study reminder at 9 AM UTC
# Weekly review every Monday at 10 AM UTC
# Burnout check every 6 hours
[triggers]
crons = ["0 9 * * *", "0 10 * * 1", "0 */6 * * *"]

[vars]
# These will be injected as env vars
# SUPABASE_URL = "your-supabase-url"
# SUPABASE_ANON_KEY = "your-supabase-anon-key"
# GROQ_API_KEY = "your-groq-api-key"

# For secrets, use: wrangler secret put <KEY_NAME>
```

**Why:** `wrangler.toml` is the single source of truth. The `nodejs_compat` flag is critical because LangGraph and some npm packages need Node.js APIs. Cron triggers define your reminder schedule.

---

### ✅ STEP 5: Set Up Supabase + pgvector (Database)

**What to do:**

1. Go to [supabase.com](https://supabase.com) and create a new project.
2. Once created, go to the **SQL Editor** in the dashboard.
3. Run the migration file you are about to create.

Create this file:

```bash
mkdir -p ../supabase/migrations
touch ../supabase/migrations/001_init.sql
```

**Why:** Supabase gives you Postgres + pgvector in one place. Your embeddings, study streaks, error history, and reminders all live in the same database. No separate vector DB needed.

**Go read this first to understand pgvector:**
- 📖 [Supabase pgvector — Embeddings and Vector Similarity](https://supabase.com/docs/guides/database/extensions/pgvector) citeweb_search:9#6
- 📖 [Supabase Vector Columns Guide](https://supabase.com/docs/guides/ai/vector-columns)
- 📖 [Automatic Embeddings with Supabase](https://supabase.com/docs/guides/ai/automatic-embeddings) citeweb_search:9#0

**Then write your `001_init.sql` to create:**

1. Enable the `vector` extension.
2. A `users` table with:
   - `id` (uuid, primary key)
   - `email` (text, unique)
   - `created_at` (timestamptz)
   - `config` (jsonb) — motivation_style, reminder_frequency, error_sensitivity, context_depth
3. A `study_sessions` table with:
   - `id` (uuid, primary key)
   - `user_id` (uuid) → references users
   - `started_at` (timestamptz)
   - `ended_at` (timestamptz)
   - `project_path` (text)
   - `errors_encountered` (int)
   - `fixes_applied` (int)
4. A `streaks` table with:
   - `id` (uuid, primary key)
   - `user_id` (uuid) → references users
   - `current_streak` (int)
   - `longest_streak` (int)
   - `last_study_date` (date)
   - `total_sessions` (int)
5. An `errors` table with:
   - `id` (uuid, primary key)
   - `user_id` (uuid) → references users
   - `error_message` (text)
   - `file_path` (text)
   - `line_number` (int)
   - `stack_trace` (text)
   - `created_at` (timestamptz)
   - `status` (text) — open, investigating, fixed, ignored
6. A `code_chunks` table with:
   - `id` (uuid, primary key)
   - `user_id` (uuid) → references users
   - `file_path` (text)
   - `content` (text) — the raw code snippet
   - `metadata` (jsonb) — language, project, chunk_index
   - `embedding` (vector(1024)) — BAAI/bge-large-en-v1.5 outputs 1024 dimensions
7. A `reminders` table with:
   - `id` (uuid, primary key)
   - `user_id` (uuid) → references users
   - `type` (text) — daily, weekly, burnout_check, review
   - `message` (text)
   - `scheduled_for` (timestamptz)
   - `sent_at` (timestamptz)
   - `status` (text) — pending, sent, dismissed
8. A Postgres function `match_code_chunks` that takes a query embedding and returns the top-N most similar code chunks using cosine similarity.

**How to write the SQL? Read:**
- 📖 [Semantic Search using Supabase Vector — OpenAI Cookbook](https://developers.openai.com/cookbook/examples/vector_databases/supabase/semantic-search)
- 📖 [A Guide to Embeddings and pgvector](https://dev.to/googleai/a-guide-to-embeddings-and-pgvector-df0) citeweb_search:9#4

**After creating the tables, grab your Supabase URL and Anon Key** from Project Settings → API. You will need them in Step 8.

**Enable Row Level Security (RLS):**

```sql
-- Enable RLS on all tables
alter table users enable row level security;
alter table study_sessions enable row level security;
alter table streaks enable row level security;
alter table errors enable row level security;
alter table code_chunks enable row level security;
alter table reminders enable row level security;

-- Create policies so users can only see their own data
create policy "Users can only access their own data" on users
  for all using (auth.uid() = id);

create policy "Users can only access their own study sessions" on study_sessions
  for all using (auth.uid() = user_id);

-- Repeat for all tables...
```

**Why RLS matters:** Users must never see each other's code, errors, or study history. Supabase RLS enforces this at the database level.

---

### ✅ STEP 6: Build the LangGraph State Schema (`state.ts`)

**What to do:**

Create `backend/jibun-worker/src/langgraph/state.ts`.

**Why:** LangGraph is stateful. Every node in your graph reads from and writes to a shared state object. Defining this schema upfront prevents bugs and makes your graph predictable.

**Your `state.ts` must define:**

```typescript
import { Annotation } from "@langchain/core/langgraph";

// The shared state that flows through every node in the graph
export const JibunState = Annotation.Root({
  // User identity
  userId: Annotation<string>,

  // Current study context
  projectPath: Annotation<string>,
  currentFile: Annotation<string>,

  // Error detection
  detectedError: Annotation<string | null>,
  errorFilePath: Annotation<string | null>,
  errorLineNumber: Annotation<number | null>,

  // RAG retrieval
  relevantCodeChunks: Annotation<Array<{ file_path: string; content: string; similarity: number }>>,

  // Fix generation
  generatedFix: Annotation<string | null>,
  fixConfidence: Annotation<number>,

  // Motivation
  motivationMessage: Annotation<string | null>,
  motivationStyle: Annotation<"roasting" | "encouraging" | "zen">,
  burnoutRisk: Annotation<number>, // 0.0 to 1.0

  // Streak data
  currentStreak: Annotation<number>,
  longestStreak: Annotation<number>,
  lastStudyDate: Annotation<string | null>,

  // Reminders
  reminderType: Annotation<"daily" | "weekly" | "burnout_check" | "review" | null>,
  reminderMessage: Annotation<string | null>,

  // Streaming response
  streamingResponse: Annotation<string>,

  // Graph control
  nextNode: Annotation<string | null>,
  shouldStop: Annotation<boolean>,
});

export type JibunStateType = typeof JibunState.State;
```

**How?** Read the LangGraph docs:
- 📖 [LangGraph — State Management](https://langchain-ai.github.io/langgraph/concepts/state/)
- 📖 [LangGraph — Build a Basic Chatbot](https://langchain-ai.github.io/langgraph/tutorials/introduction/)

---

### ✅ STEP 7: Build the File Monitor Node (`fileMonitor.ts`)

**What to do:**

Create `backend/jibun-worker/src/langgraph/nodes/fileMonitor.ts`.

**Why:** This node watches the user's project for changes. It can be triggered by:
- A webhook from a file-watching service
- A periodic poll from the Cloudflare Worker cron trigger
- A manual push from the frontend when the user hits an error

**Your `fileMonitor.ts` must:**

```typescript
import { JibunStateType } from "../state";

export async function fileMonitorNode(state: JibunStateType): Promise<Partial<JibunStateType>> {
  // 1. Read the user's project files (via GitHub API, local file upload, or webhook)
  // 2. Parse error logs, build output, or lint errors
  // 3. Extract: error message, file path, line number, stack trace
  // 4. If no error detected, set shouldStop = true
  // 5. Return updated state with detectedError, errorFilePath, etc.
}
```

**Error detection logic:**
- Watch for files like `error.log`, `.next/error.log`, `npm-debug.log`
- Parse common error patterns: React hydration errors, TypeScript type errors, build failures
- Use regex to extract file paths and line numbers from stack traces

**How to parse errors?** Read:
- 📖 [Node.js Error Stack Traces](https://nodejs.org/api/errors.html#errorstack)
- 📖 [React Error Boundaries](https://react.dev/reference/react/Component#catching-rendering-errors-with-an-error-boundary)

---

### ✅ STEP 8: Build the Error Context Retrieval Node (`errorContext.ts`)

**What to do:**

Create `backend/jibun-worker/src/langgraph/nodes/errorContext.ts`.

**Why:** When an error is detected, the agent needs to find the relevant code. This is where RAG (Retrieval-Augmented Generation) shines. You embed the error message, search pgvector for similar code chunks, and return the most relevant files.

**Your `errorContext.ts` must:**

```typescript
import { JibunStateType } from "../state";

export async function errorContextNode(state: JibunStateType, env: Env): Promise<Partial<JibunStateType>> {
  // 1. Generate embedding for the detected error message
  // 2. Query Supabase match_code_chunks function with the error embedding
  // 3. Fetch top-N most similar code chunks (files related to the error)
  // 4. Also fetch recent errors from the same user for pattern detection
  // 5. Return relevantCodeChunks in state
}
```

**Embedding generation:**
- Use `BAAI/bge-large-en-v1.5` via Transformers.js or a Supabase Edge Function
- Prepend `"Represent this sentence for searching relevant passages: "` to the error text
- Pooling: `mean`, normalize: `true`

**How to generate embeddings?** Read:
- 📖 [Supabase pgvector — Storing vectors with Transformers.js](https://supabase.com/docs/guides/database/extensions/pgvector) citeweb_search:9#6
- 📖 [Hugging Face Transformers.js Docs](https://huggingface.co/docs/transformers.js/)

---

### ✅ STEP 9: Build the Fix Generator Node (`fixGenerator.ts`)

**What to do:**

Create `backend/jibun-worker/src/langgraph/nodes/fixGenerator.ts`.

**Why:** This is the core AI node. It takes the error + relevant code context and asks Groq to generate a fix. The response is streamed back to the user in real-time.

**Your `fixGenerator.ts` must:**

```typescript
import { ChatGroq } from "@langchain/groq";
import { JibunStateType } from "../state";

export async function fixGeneratorNode(state: JibunStateType, env: Env): Promise<Partial<JibunStateType>> {
  // 1. Build a rich system prompt with:
  //    - The detected error
  //    - Relevant code chunks (trimmed to fit context window)
  //    - User's past errors (for pattern recognition)
  //    - Project context (framework, dependencies)
  //
  // 2. Call Groq API via LangChain ChatGroq
  //    - Model: llama-3.3-70b-versatile or mixtral-8x7b-32768
  //    - Temperature: 0.2 (factual, not creative)
  //    - Max tokens: 2048
  //
  // 3. Stream the response (or accumulate and return)
  // 4. Store the generated fix in the errors table
  // 5. Return generatedFix and fixConfidence
}
```

**System prompt template:**

```
You are Jibun, an expert coding assistant that fixes errors based on actual codebase context.

The user is working on a {framework} project at {projectPath}.

--- DETECTED ERROR ---
{errorMessage}
File: {errorFilePath}:{errorLineNumber}

--- RELEVANT CODE CHUNKS ---
{relevantCodeChunks}

--- USER'S ERROR HISTORY ---
{recentErrors}

Generate a precise fix. Include:
1. Root cause analysis (2-3 sentences)
2. The exact code change needed
3. Explanation of why this fixes it
4. Prevention tips for next time

Be concise. Cite specific file paths and line numbers.
```

**How to use Groq with LangChain?** Read:
- 📖 [Groq API Quickstart](https://console.groq.com/docs/quickstart)
- 📖 [LangChain Groq Integration](https://js.langchain.com/docs/integrations/chat/groq/)

---

### ✅ STEP 10: Build the Motivation Node (`motivation.ts`)

**What to do:**

Create `backend/jibun-worker/src/langgraph/nodes/motivation.ts`.

**Why:** This node makes Jibun feel personal. It analyzes the user's study streak, recent error frequency, and time since last session to detect burnout risk. Then it injects a motivation message in the user's chosen style.

**Your `motivation.ts` must:**

```typescript
import { JibunStateType } from "../state";

export async function motivationNode(state: JibunStateType, env: Env): Promise<Partial<JibunStateType>> {
  // 1. Fetch user's streak data from Supabase
  // 2. Calculate burnout risk:
  //    - High error rate in last 3 sessions = +0.3
  //    - No break in 5+ days = +0.4
  //    - Late-night coding (10 PM - 6 AM) = +0.2
  //    - Dropping streak = +0.3
  // 3. If burnoutRisk > 0.6, generate a nudge
  // 4. Style the nudge based on user's motivation_style config:
  //    - "roasting": "3rd hydration bug this week — you're mastering this pattern. One more and you unlock the 'Hydration Hero' badge."
  //    - "encouraging": "You're building real skills here. That error? It's just your brain leveling up."
  //    - "zen": "Breathe. The bug is temporary. Your growth is permanent."
  // 5. Return motivationMessage and burnoutRisk
}
```

**Burnout detection heuristics:**
- Track `errors_encountered` per session in `study_sessions`
- Track session duration and time-of-day
- Compare current streak vs. historical average
- Flag if user has >10 errors in a single day

**How to make it feel human?** Read:
- 📖 [Gamification in Education](https://en.wikipedia.org/wiki/Gamification_of_learning)
- 📖 [Burnout Detection Patterns](https://www.who.int/news-room/fact-sheets/detail/burn-out)

---

### ✅ STEP 11: Build the Scheduler Node (`scheduler.ts`)

**What to do:**

Create `backend/jibun-worker/src/langgraph/nodes/scheduler.ts`.

**Why:** This node runs during Cloudflare cron triggers. It checks which reminders are due, generates personalized messages, and inserts them into the `reminders` table.

**Your `scheduler.ts` must:**

```typescript
import { JibunStateType } from "../state";

export async function schedulerNode(state: JibunStateType, env: Env): Promise<Partial<JibunStateType>> {
  // 1. Check current time and determine reminder type
  //    - Daily: "Time for your coding session!"
  //    - Weekly: "Weekly review: You fixed 12 bugs this week."
  //    - Burnout check: "You've been grinding hard. Take a 10-min break?"
  //    - Review: "Review: hydration patterns flashcard"
  //
  // 2. For each active user, check if reminder is due
  // 3. Generate personalized reminder message using Groq (lightweight call)
  // 4. Insert into reminders table with status = 'pending'
  // 5. Return reminderType and reminderMessage
}
```

**Cron schedule mapping:**
- `0 9 * * *` → Daily study reminder
- `0 10 * * 1` → Weekly review (Mondays)
- `0 */6 * * *` → Burnout check (every 6 hours)

**How to handle cron in Workers?** Read:
- 📖 [Cloudflare Workers — Scheduled Events](https://developers.cloudflare.com/workers/runtime-apis/scheduled-event/)
- 📖 [Cron Triggers Configuration](https://developers.cloudflare.com/workers/configuration/cron-triggers/) citeweb_search:9#7

---

### ✅ STEP 12: Wire the LangGraph Together (`graph.ts`)

**What to do:**

Create `backend/jibun-worker/src/langgraph/graph.ts`.

**Why:** This is the brain of Jibun. You define the flow: file monitor → error context → fix generator → motivation → output. LangGraph handles state persistence, conditional branching, and parallel execution.

**Your `graph.ts` must:**

```typescript
import { StateGraph, END } from "@langchain/langgraph";
import { JibunState } from "./state";
import { fileMonitorNode } from "./nodes/fileMonitor";
import { errorContextNode } from "./nodes/errorContext";
import { fixGeneratorNode } from "./nodes/fixGenerator";
import { motivationNode } from "./nodes/motivation";
import { schedulerNode } from "./nodes/scheduler";

// Build the graph
const workflow = new StateGraph(JibunState)
  .addNode("fileMonitor", fileMonitorNode)
  .addNode("errorContext", errorContextNode)
  .addNode("fixGenerator", fixGeneratorNode)
  .addNode("motivation", motivationNode)
  .addNode("scheduler", schedulerNode);

// Define edges
workflow
  .addEdge("__start__", "fileMonitor")
  .addConditionalEdges("fileMonitor", (state) => {
    // If error detected, go to error context retrieval
    // If no error, go to motivation check
    return state.detectedError ? "errorContext" : "motivation";
  })
  .addEdge("errorContext", "fixGenerator")
  .addEdge("fixGenerator", "motivation")
  .addEdge("motivation", END);

// Compile the graph
export const jibunGraph = workflow.compile();

// Separate graph for cron triggers (scheduler only)
const schedulerWorkflow = new StateGraph(JibunState)
  .addNode("scheduler", schedulerNode)
  .addEdge("__start__", "scheduler")
  .addEdge("scheduler", END);

export const schedulerGraph = schedulerWorkflow.compile();
```

**How to build LangGraph workflows?** Read:
- 📖 [LangGraph — Build an Agent](https://langchain-ai.github.io/langgraph/tutorials/agent/)
- 📖 [LangGraph — Conditional Edges](https://langchain-ai.github.io/langgraph/concepts/edges/)

---

### ✅ STEP 13: Build the Worker Entry Point (`index.ts`)

**What to do:**

Create `backend/jibun-worker/src/index.ts`.

**Why:** This is the front door of your backend. It handles both HTTP requests (from the frontend) and scheduled cron events (for reminders).

**Your `index.ts` must handle:**

```typescript
import { jibunGraph, schedulerGraph } from "./langgraph/graph";

export interface Env {
  SUPABASE_URL: string;
  SUPABASE_ANON_KEY: string;
  GROQ_API_KEY: string;
}

export default {
  async fetch(request: Request, env: Env, ctx: ExecutionContext): Promise<Response> {
    const url = new URL(request.url);
    const corsHeaders = {
      "Access-Control-Allow-Origin": "*",
      "Access-Control-Allow-Methods": "GET, POST, OPTIONS",
      "Access-Control-Allow-Headers": "Content-Type, Authorization",
    };

    if (request.method === "OPTIONS") {
      return new Response(null, { headers: corsHeaders });
    }

    // Route: POST /api/ingest
    // Body: { projectPath: "...", files: [...] }
    // Action: Index user's codebase into Supabase pgvector

    // Route: POST /api/detect-error
    // Body: { userId: "...", errorLog: "..." }
    // Action: Run fileMonitor → errorContext → fixGenerator → motivation graph

    // Route: POST /api/chat
    // Body: { messages: [...], userId: "..." }
    // Action: General chat with RAG context from user's codebase

    // Route: GET /api/streak?userId=...
    // Action: Return user's current streak data

    // Route: GET /api/reminders?userId=...
    // Action: Return pending reminders
  },

  async scheduled(controller: ScheduledController, env: Env, ctx: ExecutionContext): Promise<void> {
    // This runs on cron triggers
    // 1. Fetch all active users
    // 2. For each user, run schedulerGraph
    // 3. Insert generated reminders into Supabase
    console.log("Cron triggered:", controller.cron);
  },
};
```

**How to route in a Worker?** You can use simple `if/else` on `url.pathname`, or use **Hono** for cleaner routing.

**If you want Hono:**
- 📖 [Hono — Cloudflare Workers](https://hono.dev/docs/getting-started/cloudflare-workers)

---

### ✅ STEP 14: Build the Supabase Client Module (`supabase.ts`)

**What to do:**

Create `backend/jibun-worker/src/supabase.ts`.

**Why:** Centralize all database operations. You'll talk to Supabase from multiple nodes (file monitor, error context, motivation, scheduler).

**Your `supabase.ts` must expose:**

```typescript
import { createClient } from "@supabase/supabase-js";

export function getSupabaseClient(env: Env) {
  return createClient(env.SUPABASE_URL, env.SUPABASE_ANON_KEY);
}

export async function storeCodeChunk(supabase, userId, filePath, content, metadata, embedding) { ... }
export async function matchCodeChunks(supabase, queryEmbedding, userId, matchThreshold = 0.5, matchCount = 5) { ... }
export async function storeError(supabase, userId, errorData) { ... }
export async function getUserStreak(supabase, userId) { ... }
export async function updateStreak(supabase, userId, sessionData) { ... }
export async function storeReminder(supabase, userId, reminderData) { ... }
export async function getPendingReminders(supabase, userId) { ... }
export async function getRecentErrors(supabase, userId, limit = 10) { ... }
```

**How?** Read the Supabase JS client docs:
- 📖 [Supabase JavaScript Client Docs](https://supabase.com/docs/reference/javascript/)

---

### ✅ STEP 15: Build the Embedding Pipeline (`embeddings.ts`)

**What to do:**

Create `backend/jibun-worker/src/embeddings.ts`.

**Why:** Every code chunk from the user's project needs to be embedded as a 1024-dimensional vector for semantic search. `BAAI/bge-large-en-v1.5` is free and high-quality.

**You have two options. Pick one:**

**Option A: Transformers.js (runs inside the Worker)**
- Use `@xenova/transformers` or `@huggingface/transformers`.
- Runs the model directly in the Worker using ONNX Runtime Web.
- **Pros:** No external service needed.
- **Cons:** Cold start can be slow; model size is ~1.3GB.

**Option B: Supabase Edge Function (recommended)**
- Create a Supabase Edge Function that loads the model.
- Your Cloudflare Worker calls this function via HTTP.
- **Pros:** Faster, cleaner separation, handles retries.
- **Cons:** Slightly more complex setup.

**For this project, use Option A to keep everything serverless.**

**Your `embeddings.ts` must expose:**

```typescript
export async function generateEmbedding(text: string): Promise<number[]> {
  // 1. Import pipeline from Transformers.js
  // 2. Load BAAI/bge-large-en-v1.5 model
  // 3. Prepend query prefix: "Represent this sentence for searching relevant passages: "
  // 4. Run feature-extraction with pooling: 'mean', normalize: true
  // 5. Convert output to plain JS array
  // 6. Return 1024-dimensional float array
}

export async function chunkCode(files: Array<{ path: string; content: string }>): Promise<Array<{ path: string; chunk: string }>> {
  // Split files into overlapping chunks (e.g., 512 tokens with 50-token overlap)
  // Return array of { path, chunk }
}
```

**How?** Read:
- 📖 [Hugging Face Transformers.js Docs](https://huggingface.co/docs/transformers.js/)
- 📖 [Supabase pgvector — Transformers.js Example](https://supabase.com/docs/guides/database/extensions/pgvector) citeweb_search:9#6

---

### ✅ STEP 16: Set Up Environment Secrets

**What to do:**

Your API keys must NEVER be hardcoded. Use Wrangler secrets:

```bash
cd backend/jibun-worker
npx wrangler secret put SUPABASE_URL
# Paste your Supabase URL

npx wrangler secret put SUPABASE_ANON_KEY
# Paste your Supabase anon key

npx wrangler secret put GROQ_API_KEY
# Paste your Groq API key

npx wrangler secret put GITHUB_TOKEN
# Paste your GitHub personal access token (optional, for repo ingestion)
```

**Why:** Secrets are encrypted and only available at runtime. They are not visible in your code or git history.

**For the frontend, create a `.env.local`:**

```bash
cd frontend
# .env.local
NEXT_PUBLIC_SUPABASE_URL=your-supabase-url
NEXT_PUBLIC_SUPABASE_ANON_KEY=your-supabase-anon-key
```

**Why `.env.local`?** Next.js automatically loads this file in development. Never commit it.

---

### ✅ STEP 17: Build the Next.js Frontend

**What to do:**

Create the frontend files in `frontend/`.

**Your frontend must include:**

#### `app/page.tsx` — Main Dashboard

```tsx
import { ChatInterface } from "@/components/ChatInterface";
import { StreakCard } from "@/components/StreakCard";
import { ErrorFeed } from "@/components/ErrorFeed";
import { MotivationBadge } from "@/components/MotivationBadge";

export default function Home() {
  return (
    <main className="min-h-screen bg-slate-950 text-white p-6">
      <div className="max-w-7xl mx-auto grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Left column: Streak + Motivation */}
        <div className="space-y-6">
          <StreakCard />
          <MotivationBadge />
        </div>

        {/* Center column: Chat */}
        <div className="lg:col-span-2">
          <ChatInterface />
        </div>

        {/* Bottom: Error feed */}
        <div className="lg:col-span-3">
          <ErrorFeed />
        </div>
      </div>
    </main>
  );
}
```

#### `app/api/chat/route.ts` — Streaming API Route

```typescript
import { groq } from "@ai-sdk/groq";
import { streamText } from "ai";

export const maxDuration = 30;

export async function POST(req: Request) {
  const { messages, userId } = await req.json();

  // Fetch user's code context from Supabase
  // Build system prompt with RAG context

  const result = streamText({
    model: groq("llama-3.3-70b-versatile"),
    system: `You are Jibun, a personal AI study companion...`,
    messages,
    temperature: 0.3,
    maxTokens: 2048,
  });

  return result.toDataStreamResponse();
}
```

**How to stream with Vercel AI SDK?** Read:
- 📖 [Vercel AI SDK — Streaming Quickstart](https://sdk.vercel.ai/docs/getting-started) citeweb_search:9#5
- 📖 [Vercel AI SDK — Groq Provider](https://sdk.vercel.ai/providers/ai-sdk-providers/groq)

#### `components/ChatInterface.tsx` — Streaming Chat UI

```tsx
"use client";

import { useChat } from "@ai-sdk/react";

export function ChatInterface() {
  const { messages, input, handleInputChange, handleSubmit, isLoading } = useChat({
    api: "/api/chat",
  });

  return (
    <div className="bg-slate-900 rounded-xl border border-slate-800 p-4 h-[600px] flex flex-col">
      <div className="flex-1 overflow-y-auto space-y-4">
        {messages.map((m) => (
          <div key={m.id} className={`flex ${m.role === "user" ? "justify-end" : "justify-start"}`}>
            <div className={`max-w-[80%] rounded-lg px-4 py-2 ${
              m.role === "user" ? "bg-blue-600" : "bg-slate-800"
            }`}>
              {m.content}
            </div>
          </div>
        ))}
        {isLoading && <div className="text-slate-500">Jibun is thinking...</div>}
      </div>

      <form onSubmit={handleSubmit} className="mt-4 flex gap-2">
        <input
          value={input}
          onChange={handleInputChange}
          placeholder="Ask about your code, your streak, or anything..."
          className="flex-1 bg-slate-800 border border-slate-700 rounded-lg px-4 py-2 text-white"
        />
        <button type="submit" className="bg-blue-600 hover:bg-blue-700 px-4 py-2 rounded-lg">
          Send
        </button>
      </form>
    </div>
  );
}
```

---

### ✅ STEP 18: Deploy the Backend

**What to do:**

```bash
cd backend/jibun-worker
npm run deploy
```

**Why:** This pushes your Worker to Cloudflare's global edge network. You will get a URL like `https://jibun-worker.your-subdomain.workers.dev`.

**Test it:**

```bash
curl -X POST https://jibun-worker.your-subdomain.workers.dev/api/detect-error \
  -H "Content-Type: application/json" \
  -d '{"userId": "...", "errorLog": "Error: Hydration failed..."}'
```

---

### ✅ STEP 19: Deploy the Frontend

**What to do:**

```bash
cd frontend
npm run build
npx vercel --prod
```

**Why:** Vercel is the native host for Next.js. It handles serverless functions, edge caching, and streaming automatically.

**Update your frontend environment variables** in the Vercel dashboard with your Supabase credentials.

---

### ✅ STEP 20: Test End-to-End

**What to do:**

1. Open your Vercel deployment URL.
2. Sign in (set up Supabase Auth or use a test user ID).
3. Upload/index a project folder via `POST /api/ingest`.
4. Simulate an error: paste a React hydration error into the chat.
5. Watch Jibun:
   - Detect the error
   - Retrieve relevant files from pgvector
   - Stream a fix suggestion
   - Inject a motivation message
   - Update your streak
6. Check your Supabase `reminders` table for scheduled review prompts.

**Debug tips:**
- Check Cloudflare Worker logs: `npx wrangler tail`
- Check Supabase Table Editor for inserted data.
- Check browser Network tab for API errors.
- Use `console.log` in LangGraph nodes to trace state flow.

---

## ⚙️ Configurable Parameters

Users can tune Jibun's behavior via the `config` JSONB column in the `users` table:

| Parameter | Type | Default | Description |
|-----------|------|---------|-------------|
| `reminder_frequency` | string | `"daily"` | How aggressive the nudges are: `hourly`, `daily`, `weekly`, `none` |
| `error_sensitivity` | number | `0.7` | File-monitor trigger threshold (0.0 = ignore everything, 1.0 = alert on every lint warning) |
| `motivation_style` | string | `"encouraging"` | `roasting`, `encouraging`, `zen` |
| `context_depth` | number | `5` | How many past errors/study sessions to include in LLM prompt (1-20) |
| `study_goal_minutes` | number | `60` | Daily coding goal in minutes |
| `burnout_threshold` | number | `0.6` | Burnout risk score that triggers intervention (0.0-1.0) |

---

## 📊 Example Use Case

**Input:** User coding a Next.js project, hits a hydration error.

**Flow:**
1. **File Monitor** detects `error.log` change → extracts: `Error: Hydration failed because the initial UI does not match what was rendered on the server.`
2. **Error Context** generates embedding for the error → queries pgvector → retrieves `page.tsx`, `layout.tsx`, `next.config.js`
3. **Fix Generator** (Groq) streams: *"Wrap your client component with `<Suspense>` and move the data fetch to a Server Component. The root cause is that `useEffect` is running before hydration completes."*
4. **Motivation** detects this is the 3rd hydration bug this week → injects: *"3rd hydration bug this week — you're mastering this pattern. One more and you unlock the 'Hydration Hero' badge."*
5. **Scheduler** inserts a reminder: *"Review hydration patterns flashcard — scheduled for tomorrow 9 AM."*
6. **Streak** updates: current streak = 12 days, total sessions = 45.

---

## 🧠 What You Will Learn (The Real Value)

By building this project, you will master:

1. **Multi-agent orchestration** — LangGraph state machines, conditional edges, parallel nodes.
2. **Vector databases** — How pgvector stores and searches embeddings at scale.
3. **RAG pipelines** — How to ground LLM answers in real code context.
4. **Streaming APIs** — Server-Sent Events and ReadableStreams with Vercel AI SDK.
5. **Edge computing** — Cloudflare Workers for cron + HTTP in one platform.
6. **Context engineering** — How to fit the right context into an LLM's window.
7. **Gamification** — Streaks, badges, and burnout detection heuristics.
8. **Security** — Supabase RLS, secret management, CORS.

---

## ⚠️ Common Pitfalls (Read Before You Start)

1. **LangGraph State Immutability** — Always return a NEW state object from nodes. Never mutate the input state directly.
2. **Cloudflare Worker Cold Starts** — Transformers.js models are heavy. Consider warming up or using a Supabase Edge Function for embeddings.
3. **Context Window Limits** — Groq models have token limits. Summarize long code files and trim stack traces to the most important frames.
4. **CORS Errors** — Your frontend (Vercel) and backend (Cloudflare) are on different domains. Always return CORS headers from the Worker.
5. **Supabase RLS** — Enable Row Level Security on ALL tables. Users must never see each other's code or errors.
6. **Embedding Dimensions** — `BAAI/bge-large-en-v1.5` outputs **1024** dimensions. Your Supabase vector column MUST match this exactly.
7. **Cron Trigger Limits** — Free plan: 3 triggers/worker. Paid: 5 triggers/worker. Plan your reminder schedule accordingly. citeweb_search:9#1
8. **Burnout Detection Accuracy** — Heuristics are not psychology. Jibun's burnout score is a rough indicator, not a clinical diagnosis. Add a disclaimer.

---

## 🚀 Suggested Roadmap

| Phase | Deliverable | Stack Focus |
|-------|-------------|-------------|
| **Phase 1** | Smart Reminders + Streak Tracker | Cloudflare cron + Supabase real-time + Next.js dashboard |
| **Phase 2** | File Monitor + Error Spotting | LangGraph agent + Groq + Supabase pgvector embeddings |
| **Phase 3** | Motivational Agent + Gamification | LangGraph multi-agent orchestration + Vercel AI SDK streaming UI |
| **Phase 4** | Multi-Project Support | Index multiple codebases, cross-project error pattern detection |
| **Phase 5** | Team Mode | Share streaks, compete on leaderboards, mentor matching |

---

## 🚀 Next Steps (After You Finish)

- Add **D3.js** or **Cytoscape.js** to visualize the LangGraph state machine in the frontend.
- Add **authentication** (Clerk, Auth0, or Supabase Auth) so users can save their data securely.
- Add **caching** with Cloudflare KV to avoid re-embedding unchanged files.
- Add **multi-repo comparison** — detect error patterns across different projects.
- Deploy a **landing page** explaining what Jibun does.
- Integrate with **GitHub Copilot** or **Cursor** for inline fix suggestions.

---

# Universal Learning Role Prompt
> **Teacher's Note**: I have given you the map, the compass, and the destination. The path is yours to walk. Every time you get stuck, do not ask "what code should I write?" — ask "what does the documentation tell?" That is the mindset of a senior developer. Now go build.
