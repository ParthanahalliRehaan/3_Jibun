import Groq from 'groq-sdk'
import { config } from 'dotenv'
import { join, dirname } from 'path'
import { fileURLToPath } from 'url'

const __dirname = dirname(fileURLToPath(import.meta.url))
config({ path: join(__dirname, '../../.env') })
const groq = new Groq({
  apiKey: process.env.GROQ_API_KEY
})

// Streaming chat — for the chat interface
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

// One-shot generation — for explanations, fixes, etc.
export async function generateFix(prompt: string): Promise<string> {
  const completion = await groq.chat.completions.create({
    model: 'llama-3.3-70b-versatile',
    messages: [{ role: 'user', content: prompt }],
    temperature: 0.2,
    max_tokens: 2048
  })
  return completion.choices[0].message.content || ''
}