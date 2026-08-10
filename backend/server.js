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

const allowedOrigins = [
  'https://sync-up-mocha.vercel.app',
  'http://localhost:5173',
  'http://127.0.0.1:5173',
  ...(process.env.ALLOWED_ORIGINS || '')
    .split(',')
    .map(origin => origin.trim())
    .filter(Boolean),
]

app.use(
  cors({
    origin(origin, callback) {
      // Allow requests without an Origin header
      if (!origin) {
        return callback(null, true)
      }

      if (allowedOrigins.includes(origin)) {
        return callback(null, true)
      }

      console.log('Blocked by CORS:', origin)
      return callback(new Error(`CORS blocked origin: ${origin}`))
    },
    credentials: true,
    methods: ['GET', 'POST', 'PUT', 'DELETE', 'OPTIONS'],
    allowedHeaders: ['Content-Type', 'Authorization'],
  })
)

app.use(express.json())

app.use((req, _res, next) => {
  console.log(`[${new Date().toISOString()}] ${req.method} ${req.path}`)
  next()
})

// Health routes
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

// Routes
app.use('/', authRoutes)
app.use('/', groupRoutes)
app.use('/', availabilityRoutes)
app.use('/', scheduleRoutes)
app.use('/', chatRoutes)

app.use('/api', authRoutes)
app.use('/api', groupRoutes)
app.use('/api', availabilityRoutes)
app.use('/api', scheduleRoutes)
app.use('/api', chatRoutes)

// 404
app.use((_req, res) => {
  res.status(404).json({ error: 'Route not found' })
})

// Error handler
app.use((err, _req, res, _next) => {
  console.error('Unhandled error:', err)
  res.status(500).json({ error: 'Internal server error' })
})

app.listen(PORT, () => {
  console.log(`\nSyncUp API running on port ${PORT}`)
  console.log(
    `Accepting requests from: ${allowedOrigins.join(', ')}\n`
  )
})