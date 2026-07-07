require('dotenv').config()
const express = require('express')
const cors = require('cors')

const authRoutes = require('./routes/auth')
const groupRoutes = require('./routes/groups')
const availabilityRoutes = require('./routes/availability')
const scheduleRoutes = require('./routes/schedule')
const chatRoutes = require('./routes/chat')

const app = express()
const PORT = process.env.PORT || 5000
const FRONTEND_URL = process.env.FRONTEND_URL || 'http://localhost:5173'

app.use(cors({
  origin: [
    FRONTEND_URL,
    'http://localhost:5173',
    'http://127.0.0.1:5173',
  ],
  credentials: true,
}))

app.use(express.json())

app.use((req, _res, next) => {
  console.log(`[${new Date().toISOString()}] ${req.method} ${req.path}`)
  next()
})

// Health routes must come before app.use('/', routes)
app.get('/', (_req, res) => {
  res.send('SyncUp API is running')
})

app.get('/health', (_req, res) => {
  res.json({
    ok: true,
    status: 'ok',
    service: 'SyncUp API',
    time: new Date().toISOString(),
  })
})

app.get('/api/health', (_req, res) => {
  res.json({
    ok: true,
    message: 'SyncUp API is running',
    time: new Date().toISOString(),
  })
})

app.use('/', authRoutes)
app.use('/', groupRoutes)
app.use('/', availabilityRoutes)
app.use('/', scheduleRoutes)
app.use('/', chatRoutes)

app.use((_req, res) => {
  res.status(404).json({ error: 'Route not found' })
})

app.use((err, _req, res, _next) => {
  console.error('Unhandled error:', err)
  res.status(500).json({ error: 'Internal server error' })
})

app.listen(PORT, () => {
  console.log(`\nSyncUp API running on port ${PORT}`)
  console.log(`Accepting requests from: ${FRONTEND_URL}\n`)
})
