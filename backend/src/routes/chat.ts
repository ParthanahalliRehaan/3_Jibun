import { Hono } from 'hono'
import { streamChat } from '../lib/groq.js'

const chat = new Hono()

chat.post('/', async (c) => {
  const { messages } = await c.req.json()

  const stream = new ReadableStream({
    async start(controller) {
      try {
        for await (const chunk of streamChat(messages)) {
          controller.enqueue(
            new TextEncoder().encode(`data: ${JSON.stringify({ content: chunk })}\n\n`)
          )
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