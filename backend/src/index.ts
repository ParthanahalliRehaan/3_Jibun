import { config } from 'dotenv'
import { resolve } from 'path'
import { fileURLToPath } from 'url'

const __dirname = fileURLToPath(new URL('.', import.meta.url))
config({ path: resolve(__dirname, '../../.env') })

import { Hono } from 'hono'
import { serve } from '@hono/node-server'
import { cors } from 'hono/cors'
import cron from 'node-cron'

const app = new Hono()

app.use('/*', cors({
  origin: '*',
  allowMethods: ['GET', 'POST', 'OPTIONS'],
  allowHeaders: ['Content-Type', 'Authorization']
}))

app.get('/api/health', (c) => c.json({ status: 'ok', jibun: 'local' }))

cron.schedule('0 9 * * *', () => {
  console.log('[Jibun Cron] Daily study reminder triggered')
})

cron.schedule('0 */6 * * *', () => {
  console.log('[Jibun Cron] Burnout check triggered')
})

const port = 8765
console.log(`🎯 Jibun backend running at http://localhost:${port}`)
serve({ fetch: app.fetch, port })