const express = require('express')
const cors = require('cors')
require('dotenv').config()

const app = express()

// Middleware
app.use(cors({
  origin: [
    'http://localhost:3000',
    'http://localhost:5173',
    process.env.FRONTEND_URL
  ].filter(Boolean),
  credentials: true
}))
app.use(express.json({ limit: '10mb' }))
app.use(express.urlencoded({ extended: true }))

// Static file serving for uploads
app.use('/uploads', express.static('uploads'))

// Routes
app.use('/api/auth', require('./routes/auth'))
app.use('/api/chat', require('./routes/chat'))

// Health check
app.get('/api/health', (_, res) => {
  res.json({ success: true, message: 'Server is running' })
})

// 404 handler
app.use('*', (_, res) => {
  res.status(404).json({
    success: false,
    message: 'Route not found'
  })
})

// Error handler
app.use((error, _, res, __) => {
  console.error('Error:', error)
  res.status(500).json({
    success: false,
    message: 'Internal server error'
  })
})

module.exports = app