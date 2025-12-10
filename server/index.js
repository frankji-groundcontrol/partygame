/**
 * References:
 *  - LangChain JS Overview: https://docs.langchain.com/oss/javascript/langchain/overview
 *  - Express streaming
 * Overview:
 *  HTTP server exposes endpoints for topic/tone generation and streaming question/comment using LangChain + OpenAI.
 * Security:
 *  Reads API key from environment; no secrets in client. Validates inputs.
 */
import express from 'express'
import cors from 'cors'
import dotenv from 'dotenv'
import { ChatOpenAI } from '@langchain/openai'

dotenv.config()

const app = express()
app.use(cors())
app.use(express.json())

app.get('/', (req, res) => {
  res.send(`
    <html>
      <head>
        <title>PartyGame Server</title>
        <style>
          body { background: #111; color: #fff; font-family: sans-serif; display: flex; align-items: center; justify-content: center; height: 100vh; margin: 0; }
          .container { text-align: center; padding: 20px; border: 1px solid #333; border-radius: 8px; background: #222; }
          a { color: #4ade80; }
        </style>
      </head>
      <body>
        <div class="container">
          <h1>PartyGame API Server</h1>
          <p>The server is running successfully.</p>
          <p>Please visit the frontend app (usually port 5173 or 5174).</p>
        </div>
      </body>
    </html>
  `)
})

function getModel(modelName) {
  const apiKey = process.env.VITE_OPENAI_API_KEY || process.env.OPENAI_API_KEY
  const baseURL = process.env.VITE_OPENAI_BASE_URL || process.env.OPENAI_BASE_URL
  const model = modelName || process.env.VITE_OPENAI_MODEL || process.env.OPENAI_MODEL
  
  console.log(`[Model] Init: ${model}, BaseURL: ${baseURL || '(default)'}, Key: ${apiKey ? '***' + apiKey.slice(-4) : 'MISSING'}`)
  
  if (!apiKey) throw new Error('Missing API key')
  
  // Ensure configuration is passed correctly for compatible APIs
  return new ChatOpenAI({ 
    apiKey, 
    model, 
    configuration: {
      baseURL: baseURL,
    },
    // Also pass top-level for safety in some versions
    baseURL: baseURL,
    temperature: 0.7,
  })
}

app.post('/api/generate/topics', async (req, res) => {
  try {
    const { prompt = '', count = 5, model, lang = 'en' } = req.body || {}
    const c = Math.max(1, Math.min(50, Number(count) || 5))
    const lc = getModel(model)
    const sys = `You are an assistant that returns comma-separated single-word topics. No numbering, no bullets, no extra text. Return in language: ${lang === 'cn' ? 'Chinese' : 'English'}.`
    const user = `Generate ${c} topics based on: ${prompt || 'general fun'}`
    console.log(`[Topics] Request: ${user}, Lang: ${lang}`)
    const msg = await lc.invoke([ { role: 'system', content: sys }, { role: 'user', content: user } ])
    const text = (msg?.content?.[0]?.text) || (msg?.content || '')
    console.log(`[Topics] Raw response: ${text}`)
    // Remove numbers like "1." and newlines, then split
    const cleanText = text.replace(/\d+\.?\s*/g, '').replace(/\n/g, ',')
    const topics = cleanText.split(/[,，、]/).map(s=>s.trim()).filter(Boolean).slice(0,c)
    console.log(`[Topics] Parsed: ${JSON.stringify(topics)}`)
    res.json({ topics })
  } catch (e) {
    console.error('[Topics] Error:', e)
    res.status(400).json({ error: String(e.message || e) })
  }
})

app.post('/api/generate/tones', async (req, res) => {
  try {
    const { prompt = '', count = 5, model, lang = 'en' } = req.body || {}
    const c = Math.max(1, Math.min(50, Number(count) || 5))
    const lc = getModel(model)
    const sys = `You are an assistant that returns comma-separated tone keywords. No numbering, no bullets, no extra text. Return in language: ${lang === 'cn' ? 'Chinese' : 'English'}.`
    const user = `Generate ${c} tones based on: ${prompt || 'varied emotions'}`
    console.log(`[Tones] Request: ${user}, Lang: ${lang}`)
    const msg = await lc.invoke([ { role: 'system', content: sys }, { role: 'user', content: user } ])
    const text = (msg?.content?.[0]?.text) || (msg?.content || '')
    console.log(`[Tones] Raw response: ${text}`)
    const cleanText = text.replace(/\d+\.?\s*/g, '').replace(/\n/g, ',')
    const tones = cleanText.split(/[,，、]/).map(s=>s.trim()).filter(Boolean).slice(0,c)
    console.log(`[Tones] Parsed: ${JSON.stringify(tones)}`)
    res.json({ tones })
  } catch (e) {
    console.error('[Tones] Error:', e)
    res.status(400).json({ error: String(e.message || e) })
  }
})

app.post('/api/generate/styles', async (req, res) => {
  console.log('[Styles] Received request')
  try {
    const { prompt = '', count = 5, model, lang = 'en' } = req.body || {}
    console.log('[Styles] Body:', JSON.stringify(req.body))
    const c = Math.max(1, Math.min(50, Number(count) || 5))
    const lc = getModel(model)
    const sys = `You are an assistant that returns comma-separated style keywords (adjectives). No numbering, no bullets, no extra text. Return in language: ${lang === 'cn' ? 'Chinese' : 'English'}.`
    const user = `Generate ${c} comment styles based on: ${prompt || 'varied perspectives'}`
    console.log(`[Styles] Request: ${user}, Lang: ${lang}`)
    const msg = await lc.invoke([ { role: 'system', content: sys }, { role: 'user', content: user } ])
    const text = (msg?.content?.[0]?.text) || (msg?.content || '')
    console.log(`[Styles] Raw response: ${text}`)
    const cleanText = text.replace(/\d+\.?\s*/g, '').replace(/\n/g, ',')
    const styles = cleanText.split(/[,，、]/).map(s=>s.trim()).filter(Boolean).slice(0,c)
    console.log(`[Styles] Parsed: ${JSON.stringify(styles)}`)
    res.json({ styles })
  } catch (e) {
    console.error('[Styles] Error:', e)
    res.status(400).json({ error: String(e.message || e) })
  }
})

async function streamText(res, generator) {
  res.setHeader('Content-Type', 'text/plain; charset=utf-8')
  res.setHeader('Transfer-Encoding', 'chunked')
  for await (const chunk of generator) {
    const text = chunk?.content?.[0]?.text ?? chunk?.content ?? ''
    if (text) res.write(String(text))
  }
  res.end()
}

app.post('/api/generate/question', async (req, res) => {
  try {
    const { topic, tone, answerer, chooser, model, lang = 'en' } = req.body || {}
    if (!topic || !tone || !answerer) throw new Error('Missing topic/tone/answerer')
    const lc = getModel(model)
    const sys = `You produce a single concise question. Do not include any preface. Return in language: ${lang === 'cn' ? 'Chinese' : 'English'}.`
    const user = `Create one ${tone} question about "${topic}" for ${answerer}. The question should be chosen by ${chooser ?? 'the host'}.`
    const stream = await lc.stream([ { role: 'system', content: sys }, { role: 'user', content: user } ])
    await streamText(res, stream)
  } catch (e) {
    res.status(400).end(String(e.message || e))
  }
})

app.post('/api/generate/comment', async (req, res) => {
  try {
    const { answer, style = 'philosophical', model, lang = 'en' } = req.body || {}
    if (!answer) throw new Error('Missing answer')
    const lc = getModel(model)
    const sys = `You produce a short comment in the requested style. Return in language: ${lang === 'cn' ? 'Chinese' : 'English'}.`
    const user = `Comment on the answer below in a ${style} style. Keep it under 60 words.\n\nAnswer: ${answer}`
    const stream = await lc.stream([ { role: 'system', content: sys }, { role: 'user', content: user } ])
    await streamText(res, stream)
  } catch (e) {
    res.status(400).end(String(e.message || e))
  }
})

const port = Number(process.env.PORT || 3000)
app.listen(port, () => {
  console.log(`Server on http://localhost:${port}`)
})

