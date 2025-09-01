const mongoose = require('mongoose')

const messageSchema = new mongoose.Schema({
  chatId: { 
    type: mongoose.Schema.Types.ObjectId, 
    ref: "Chat", 
    required: true 
  },
  sender: { 
    type: mongoose.Schema.Types.ObjectId, 
    ref: "User", 
    required: true 
  },
  receiver: { 
    type: mongoose.Schema.Types.ObjectId, 
    ref: "User", 
    required: false 
  },
  content: { 
    type: String 
  },
  fileUrl: { 
    type: String 
  },
  type: { 
    type: String, 
    enum: ["text", "image", "pdf"], 
    default: "text" 
  },
  status: { 
    type: String, 
    enum: ["sent", "delivered", "seen"], 
    default: "sent"
  }
}, {
  timestamps: true
})

// Index for faster queries
messageSchema.index({ chatId: 1, createdAt: -1 })
messageSchema.index({ sender: 1 })
messageSchema.index({ receiver: 1 })
messageSchema.index({ status: 1 })

module.exports = mongoose.model('Message', messageSchema)