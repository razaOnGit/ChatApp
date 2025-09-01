const express = require('express')
const multer = require('multer')
const path = require('path')
const Room = require('../models/Room')
const Message = require('../models/Message')
const User = require('../models/User')
const auth = require('../middleware/auth')

// Configure multer for file uploads
const storage = multer.diskStorage({
  destination: (req, file, cb) => {
    cb(null, 'uploads/')
  },
  filename: (req, file, cb) => {
    const uniqueSuffix = Date.now() + '-' + Math.round(Math.random() * 1E9)
    cb(null, file.fieldname + '-' + uniqueSuffix + path.extname(file.originalname))
  }
})

const upload = multer({ 
  storage: storage,
  limits: {
    fileSize: 10 * 1024 * 1024 // 10MB limit
  },
  fileFilter: (req, file, cb) => {
    const allowedTypes = /jpeg|jpg|png|gif|pdf|doc|docx|txt|mp4|mp3|wav/
    const extname = allowedTypes.test(path.extname(file.originalname).toLowerCase())
    const mimetype = allowedTypes.test(file.mimetype)
    
    if (mimetype && extname) {
      return cb(null, true)
    } else {
      cb(new Error('Invalid file type'))
    }
  }
})

const router = express.Router()

// GET /api/chat/rooms - Get user's rooms
router.get('/rooms', auth, async (req, res) => {
  try {
    const rooms = await Room.find({
      'participants.user': req.user.id
    })
    .populate('participants.user', 'username email avatar isOnline lastSeen')
    .populate('lastMessage')
    .populate('createdBy', 'username')
    .sort({ lastActivity: -1 })

    const roomsWithDetails = rooms.map(room => {
      const participant = room.participants.find(p => p.user._id.toString() === req.user.id)
      return {
        id: room._id,
        name: room.name,
        description: room.description,
        type: room.type,
        participants: room.participants,
        lastMessage: room.lastMessage?.text || '',
        lastActivity: room.lastActivity,
        unreadCount: 0, // TODO: Calculate actual unread count
        isMuted: participant?.isMuted || false,
        isBlocked: participant?.isBlocked || false
      }
    })

    res.json({
      success: true,
      rooms: roomsWithDetails
    })
  } catch (error) {
    console.error('Error fetching rooms:', error)
    res.status(500).json({
      success: false,
      message: 'Failed to fetch rooms'
    })
  }
})

// GET /api/chat/rooms/:roomId/messages - Get messages for a room
router.get('/rooms/:roomId/messages', auth, async (req, res) => {
  try {
    const { roomId } = req.params
    const { page = 1, limit = 50 } = req.query

    // Check if user is participant in the room
    const room = await Room.findOne({
      _id: roomId,
      'participants.user': req.user.id
    })

    if (!room) {
      return res.status(404).json({
        success: false,
        message: 'Room not found or access denied'
      })
    }

    const messages = await Message.find({ chatId: roomId })
      .populate('sender', 'username email avatar')
      .populate('receiver', 'username email avatar')
      .sort({ createdAt: -1 })
      .limit(limit * 1)
      .skip((page - 1) * limit)

    res.json({
      success: true,
      messages: messages.reverse() // Reverse to get chronological order
    })
  } catch (error) {
    console.error('Error fetching messages:', error)
    res.status(500).json({
      success: false,
      message: 'Failed to fetch messages'
    })
  }
})

// POST /api/chat/rooms/:roomId/messages - Send a message
router.post('/rooms/:roomId/messages', auth, async (req, res) => {
  try {
    const { roomId } = req.params
    const { text, content, type = 'text', receiver } = req.body

    const room = await Room.findOne({
      _id: roomId,
      'participants.user': req.user.id
    })

    if (!room) {
      return res.status(404).json({
        success: false,
        message: 'Room not found or access denied'
      })
    }

    // Find receiver for direct chats
    let receiverId = receiver
    if (!receiverId && room.type === 'direct') {
      const otherParticipant = room.participants.find(p => 
        p.user.toString() !== req.user.id
      )
      receiverId = otherParticipant?.user
    }

    const message = new Message({
      chatId: roomId,
      sender: req.user.id,
      receiver: receiverId,
      content: content || text,
      type,
      status: 'sent'
    })

    await message.save()
    await message.populate('sender', 'username email avatar')
    await message.populate('receiver', 'username email avatar')

    room.lastMessage = message._id
    room.lastActivity = new Date()
    await room.save()

    res.status(201).json({
      success: true,
      message
    })
  } catch (error) {
    console.error('Error sending message:', error)
    res.status(500).json({
      success: false,
      message: 'Failed to send message'
    })
  }
})

// POST /api/chat/rooms/:roomId/messages/file - Send a file message
router.post('/rooms/:roomId/messages/file', auth, upload.single('file'), async (req, res) => {
  try {
    const { roomId } = req.params
    const { text = '', type = 'file' } = req.body
    const file = req.file

    if (!file) {
      return res.status(400).json({
        success: false,
        message: 'No file uploaded'
      })
    }

    // Check if user is participant in the room
    const room = await Room.findOne({
      _id: roomId,
      'participants.user': req.user.id
    })

    if (!room) {
      return res.status(404).json({
        success: false,
        message: 'Room not found or access denied'
      })
    }

    // Create message with file
    const message = new Message({
      text,
      sender: req.user.id,
      room: roomId,
      type: file.mimetype.startsWith('image/') ? 'image' : 'file',
      fileName: file.originalname,
      fileUrl: `${req.protocol}://${req.get('host')}/uploads/${file.filename}`,
      fileSize: file.size
    })

    await message.save()
    await message.populate('sender', 'username email avatar')

    // Update room's last message and activity
    room.lastMessage = message._id
    room.lastActivity = new Date()
    await room.save()

    res.status(201).json({
      success: true,
      message
    })
  } catch (error) {
    console.error('Error sending file message:', error)
    res.status(500).json({
      success: false,
      message: 'Failed to send file message'
    })
  }
})

// GET /api/chat/rooms/:roomId/participants - Get room participants
router.get('/rooms/:roomId/participants', auth, async (req, res) => {
  try {
    const { roomId } = req.params

    const room = await Room.findOne({
      _id: roomId,
      'participants.user': req.user.id
    }).populate('participants.user', 'username email avatar isOnline lastSeen')

    if (!room) {
      return res.status(404).json({
        success: false,
        message: 'Room not found or access denied'
      })
    }

    const participants = room.participants.map(p => ({
      id: p.user._id,
      username: p.user.username,
      email: p.user.email,
      avatar: p.user.avatar,
      status: p.user.isOnline ? 'online' : 'offline',
      lastSeen: p.user.isOnline ? 'online' : `last seen ${p.user.lastSeen.toLocaleString()}`,
      role: p.role,
      isMuted: p.isMuted,
      isBlocked: p.isBlocked,
      joinedAt: p.joinedAt
    }))

    res.json({
      success: true,
      participants
    })
  } catch (error) {
    console.error('Error fetching participants:', error)
    res.status(500).json({
      success: false,
      message: 'Failed to fetch participants'
    })
  }
})

// POST /api/chat/rooms - Create a new room
router.post('/rooms', auth, async (req, res) => {
  try {
    const { name, description, type = 'group', participants = [] } = req.body

    // Create room
    const room = new Room({
      name,
      description,
      type,
      createdBy: req.user.id,
      participants: [
        {
          user: req.user.id,
          role: 'admin'
        },
        ...participants.map(userId => ({
          user: userId,
          role: 'member'
        }))
      ]
    })

    await room.save()
    await room.populate('participants.user', 'username email avatar')

    res.status(201).json({
      success: true,
      room
    })
  } catch (error) {
    console.error('Error creating room:', error)
    res.status(500).json({
      success: false,
      message: 'Failed to create room'
    })
  }
})

// PUT /api/chat/rooms/:roomId/participants/:userId/mute - Toggle mute participant
router.put('/rooms/:roomId/participants/:userId/mute', auth, async (req, res) => {
  try {
    const { roomId, userId } = req.params

    const room = await Room.findOne({
      _id: roomId,
      'participants.user': req.user.id
    })

    if (!room) {
      return res.status(404).json({
        success: false,
        message: 'Room not found or access denied'
      })
    }

    // Find participant and toggle mute
    const participant = room.participants.find(p => p.user.toString() === userId)
    if (!participant) {
      return res.status(404).json({
        success: false,
        message: 'Participant not found'
      })
    }

    participant.isMuted = !participant.isMuted
    await room.save()

    res.json({
      success: true,
      isMuted: participant.isMuted
    })
  } catch (error) {
    console.error('Error toggling mute:', error)
    res.status(500).json({
      success: false,
      message: 'Failed to toggle mute'
    })
  }
})

// PUT /api/chat/rooms/:roomId/participants/:userId/block - Toggle block participant
router.put('/rooms/:roomId/participants/:userId/block', auth, async (req, res) => {
  try {
    const { roomId, userId } = req.params

    const room = await Room.findOne({
      _id: roomId,
      'participants.user': req.user.id
    })

    if (!room) {
      return res.status(404).json({
        success: false,
        message: 'Room not found or access denied'
      })
    }

    // Find participant and toggle block
    const participant = room.participants.find(p => p.user.toString() === userId)
    if (!participant) {
      return res.status(404).json({
        success: false,
        message: 'Participant not found'
      })
    }

    participant.isBlocked = !participant.isBlocked
    await room.save()

    res.json({
      success: true,
      isBlocked: participant.isBlocked
    })
  } catch (error) {
    console.error('Error toggling block:', error)
    res.status(500).json({
      success: false,
      message: 'Failed to toggle block'
    })
  }
})

// GET /api/chat/users/search - Search for users
router.get('/users/search', auth, async (req, res) => {
  try {
    const { q } = req.query
    
    if (!q || q.trim().length < 2) {
      return res.json({
        success: true,
        users: []
      })
    }

    const searchTerm = q.trim()
    
    // Search users by username or email (excluding current user)
    const users = await User.find({
      _id: { $ne: req.user.id },
      $or: [
        { username: { $regex: searchTerm, $options: 'i' } },
        { email: { $regex: searchTerm, $options: 'i' } }
      ]
    })
    .select('username email avatar isOnline lastSeen')
    .limit(10)

    const usersWithStatus = users.map(user => ({
      id: user._id,
      username: user.username,
      email: user.email,
      avatar: user.avatar,
      status: user.isOnline ? 'online' : 'offline',
      lastSeen: user.isOnline ? 'online' : `last seen ${user.lastSeen.toLocaleString()}`
    }))

    res.json({
      success: true,
      users: usersWithStatus
    })
  } catch (error) {
    console.error('Error searching users:', error)
    res.status(500).json({
      success: false,
      message: 'Failed to search users'
    })
  }
})

// POST /api/chat/rooms/direct - Create or get direct chat with user
router.post('/rooms/direct', auth, async (req, res) => {
  try {
    const { userId } = req.body

    if (!userId) {
      return res.status(400).json({
        success: false,
        message: 'User ID is required'
      })
    }

    // Check if user exists
    const targetUser = await User.findById(userId)
    if (!targetUser) {
      return res.status(404).json({
        success: false,
        message: 'User not found'
      })
    }

    // Check if direct chat already exists
    const existingRoom = await Room.findOne({
      type: 'direct',
      'participants.user': { $all: [req.user.id, userId] }
    }).populate('participants.user', 'username email avatar')

    if (existingRoom) {
      return res.json({
        success: true,
        room: {
          id: existingRoom._id,
          name: targetUser.username,
          type: existingRoom.type,
          participants: existingRoom.participants
        },
        isNew: false
      })
    }

    // Create new direct chat
    const room = new Room({
      name: `${req.user.username}, ${targetUser.username}`,
      type: 'direct',
      createdBy: req.user.id,
      participants: [
        {
          user: req.user.id,
          role: 'member'
        },
        {
          user: userId,
          role: 'member'
        }
      ]
    })

    await room.save()
    await room.populate('participants.user', 'username email avatar')

    res.status(201).json({
      success: true,
      room: {
        id: room._id,
        name: targetUser.username,
        type: room.type,
        participants: room.participants
      },
      isNew: true
    })
  } catch (error) {
    console.error('Error creating direct chat:', error)
    res.status(500).json({
      success: false,
      message: 'Failed to create direct chat'
    })
  }
})

module.exports = router