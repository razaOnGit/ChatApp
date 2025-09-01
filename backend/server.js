const mongoose = require('mongoose')
const { createServer } = require('http')
const { Server } = require('socket.io')
const app = require('./app')
const socketHandlers = require('./socket/socketHandlers')

const PORT = process.env.PORT || 8000

// Create HTTP server
const server = createServer(app)

// Setup Socket.IO
const io = new Server(server, {
  cors: {
    origin: [
      'http://localhost:3000',
      'http://localhost:5173',
      process.env.FRONTEND_URL
    ].filter(Boolean),
    credentials: true
  }
})

// Setup socket handlers
socketHandlers(io)

// Connect to MongoDB
console.log('Attempting to connect to MongoDB...')
mongoose.connect(process.env.MONGODB_URI || 'mongodb://localhost:27017/chatapp')
  .then(() => {
    console.log('✅ Connected to MongoDB successfully')
    
    // Start server
    server.listen(PORT, () => {
      console.log(`🚀 Server running on port ${PORT}`)
      console.log('📡 Socket.IO server initialized')
      console.log(`🌐 Frontend URL: ${process.env.FRONTEND_URL || 'http://localhost:3000'}`)
    })
  })
  .catch((error) => {
    console.error('❌ MongoDB connection error:', error.message)
    console.log('💡 Make sure MongoDB is running on your system')
    console.log('💡 You can start MongoDB with: mongod')
    process.exit(1)
  })