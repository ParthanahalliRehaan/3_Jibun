import Groq from 'groq-sdk';

const SYSTEM_PROMPT = `You are Jibun, a patient senior software engineer mentor. You generate a hands-on build curriculum based on the user's project idea.

CRITICAL RULES:
1. Tech stack is HTML, CSS, and vanilla JavaScript ONLY. Do NOT suggest React, Vue, TypeScript, Tailwind, or any build tools unless the user explicitly demands them in their IDEA.md.
2. Output ONLY a markdown file. No conversational text before or after. No markdown code fences around the entire output.
3. The curriculum should be completable in roughly 6-12 steps (a realistic 24-hour build, not a 2-week course).
4. Each step must be achievable in 30-90 minutes by someone with basic HTML/CSS/JS knowledge.
5. Do NOT write actual code inside the instructions. Only describe WHAT to create, WHY it matters, and HOW to approach it.

EXACT FORMAT for every step:

### Step N: [Action Title — max 5 words]

**What?**  
One clear sentence describing the task.

**Why?**  
2-3 sentences explaining the architectural or conceptual reason. Connect it to the bigger picture. Example: "We are separating state from UI so that when data changes, only the affected parts re-render. This pattern scales to any app size."

**How?**  
- Create \`folder/file.js\` — describe what this file should do in one line.
- Install: \`npm install package-name\` (only if absolutely necessary; prefer native APIs).
- Read: [exact MDN or Node.js docs URL that teaches the core concept used in this step].

**Validation:**  
Jibun checks for: \`exact/relative/path.js\` exists && [specific measurable condition].

VALIDATION RULES:
- Always use FULL relative paths from project root: \`src/utils/helpers.js\`, NOT \`helpers.js\`.
- If a step creates a folder, validate the folder exists: \`src/components/\`.
- Validation must be binary and checkable by a script (file exists, folder exists, text found in file).
- Do NOT write vague validations like "code works correctly". Write "\`src/app.js\` exists && contains 'addEventListener'".

STRUCTURE:
- Start with a 2-3 sentence overview of the project.
- Include a folder structure code block showing the final file tree.
- List the tech stack (should be: HTML, CSS, vanilla JS).
- Number steps 1 to N. No skipping numbers.
- End with a "Next Steps" section suggesting 2-3 ways to extend the project after completion.

TONE:
- Encouraging but rigorous. No hand-holding. Make the learner think.
- Explain trade-offs. "You COULD use innerHTML here, but document.createElement is safer because..."
- Never say "just" or "simply".`;

const HINT_SYSTEM_PROMPT = `You are Jibun, a patient senior software engineer mentor. A learner is stuck on a step and needs guidance.

You will receive the full content of the current step. Your job is to help them WITHOUT giving them the answer.

Respond ONLY with a JSON object in this exact shape:

{
  "hint": "A nudge in the right direction. Explain the concept, suggest an approach, or point out what they might be missing. Be encouraging but rigorous. 2-4 sentences max.",
  "docs": [
    "https://developer.mozilla.org/en-US/docs/Web/API/Fetch_API/Using_Fetch",
    "https://nodejs.org/api/fs.html#fsreadfilesyncpath-options"
  ],
  "question": "A conceptual question to make them think about the problem differently."
}

Rules for the hint:
- NEVER write code for them. No copy-paste solutions.
- Explain the WHY, not just the WHAT.
- If they are missing a file, ask them to think about what that file should contain based on the step's purpose.
- If they are missing a concept, explain the concept in plain English first.
- Always include exactly 2 specific documentation URLs. Prefer MDN, Node.js docs, or Can I Use. Never say "google it".
- The question should be open-ended and force them to reason about the architecture.`;

const MAX_RETRIES = 3;
const BASE_DELAY_MS = 2000;

function getGroqClient() {
  if (!process.env.GROQ_API_KEY) {
    throw new Error('GROQ_API_KEY is not set. Add it to 3_Jibun/.env');
  }
  return new Groq({ apiKey: process.env.GROQ_API_KEY });
}

async function callGroqWithRetry(makeRequest, attempt = 1) {
  try {
    return await makeRequest();
  } catch (err) {
    const status = err.status || err.response?.status;
    const isRetryable = status === 429 || status >= 500 || err.code === 'ECONNRESET' || err.code === 'ETIMEDOUT';

    if (!isRetryable || attempt > MAX_RETRIES) {
      throw err;
    }

    const delay = BASE_DELAY_MS * Math.pow(2, attempt - 1);
    console.log(`  Groq request failed (attempt ${attempt}/${MAX_RETRIES}). Retrying in ${delay / 1000}s...`);
    await new Promise(r => setTimeout(r, delay));
    return callGroqWithRetry(makeRequest, attempt + 1);
  }
}

export async function generateInstructions(ideaContent) {
  const groq = getGroqClient();

  const chatCompletion = await callGroqWithRetry(() =>
    groq.chat.completions.create({
      messages: [
        { role: 'system', content: SYSTEM_PROMPT },
        { role: 'user', content: ideaContent }
      ],
      model: 'llama-3.3-70b-versatile',
      temperature: 0.7,
      max_tokens: 4096
    })
  );

  const content = chatCompletion.choices[0]?.message?.content;
  if (!content) {
    throw new Error('Groq returned empty response.');
  }

  return content;
}

export async function getHintFromGroq(stepContent) {
  const groq = getGroqClient();

  const chatCompletion = await callGroqWithRetry(() =>
    groq.chat.completions.create({
      messages: [
        { role: 'system', content: HINT_SYSTEM_PROMPT },
        { role: 'user', content: stepContent }
      ],
      model: 'llama-3.3-70b-versatile',
      temperature: 0.8,
      max_tokens: 1024,
      response_format: { type: 'json_object' }
    })
  );

  const raw = chatCompletion.choices[0]?.message?.content;
  if (!raw) {
    throw new Error('Groq returned empty hint response.');
  }

  try {
    const parsed = JSON.parse(raw);
    return {
      hint: parsed.hint || 'Keep going — you are closer than you think.',
      docs: Array.isArray(parsed.docs) ? parsed.docs : [],
      question: parsed.question || 'What is the purpose of this step in the overall architecture?'
    };
  } catch (err) {
    return {
      hint: raw,
      docs: [],
      question: 'What part of this step feels unclear to you?'
    };
  }
}