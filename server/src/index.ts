import express from 'express'
import cors from 'cors'
import dotenv from 'dotenv'
import mongoose from 'mongoose'
import authRouter from './routes/auth'
import todosRouter from './routes/todos'
import { errorLogger } from './middlewares/errorLogger'
import { errorHandler } from './middlewares/errorHandler'

dotenv.config()

const app = express()

app.use(cors({ origin: process.env.CLIENT_URL ?? 'http://localhost:5173', credentials: true }))
app.use(express.json())

app.get('/api/health', (_req, res) => {
  res.json({ ok: true })
})

app.use('/api/auth', authRouter)
app.use('/api/todos', todosRouter)

app.use(errorLogger)
app.use(errorHandler)

const PORT = process.env.PORT ? Number(process.env.PORT) : 4000
const MONGODB_URI = process.env.MONGODB_URI ?? ''

async function start() {
  if (!MONGODB_URI) {
    console.error('Missing MONGODB_URI env')
    process.exit(1)
  }
  await mongoose.connect(MONGODB_URI)
  console.log('Connected to MongoDB')
  app.listen(PORT, () => console.log(`Server listening on http://localhost:${PORT}`))
}

start().catch((err) => {
  console.error('Failed to start server', err)
  process.exit(1)
})