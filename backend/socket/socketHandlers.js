const User = require('../models/User')
const Message = require('../models/Message')

const socketHandlers = (io) => {
    io.on('connection', (socket) => {
        console.log('User connected:', socket.id)

        // Join room
        socket.on('join-room', async ({ roomId, userId }) => {
            try {
                socket.join(roomId)
                socket.userId = userId
                console.log(`User ${userId} joined room ${roomId}`)

                await User.findByIdAndUpdate(userId, {
                    isOnline: true,
                    lastSeen: new Date()
                })

                socket.to(roomId).emit('user-online', { userId })
            } catch (error) {
                console.error('Error joining room:', error)
            }
        })

        // 1. MESSAGE:SEND - When user sends a message
        socket.on('message:send', async ({ chatId, messageData }) => {
            try {
                // Create message with or without receiver
                const message = new Message({
                    chatId,
                    sender: messageData.sender,
                    receiver: messageData.receiver || null,
                    content: messageData.content,
                    fileUrl: messageData.fileUrl,
                    type: messageData.type || 'text',
                    status: 'sent'
                })

                const savedMessage = await message.save()
                
                // Populate sender information before sending
                await savedMessage.populate('sender', 'username email avatar')

                // Broadcast to all users in the room except sender
                socket.to(chatId).emit('message:delivered', {
                    messageId: savedMessage._id,
                    message: savedMessage
                })

                // If specific receiver exists and is online, update status
                if (messageData.receiver) {
                    const receiverSocket = [...io.sockets.sockets.values()]
                        .find(s => s.userId === messageData.receiver)

                    if (receiverSocket) {
                        await Message.findByIdAndUpdate(savedMessage._id, {
                            status: 'delivered'
                        })

                        socket.emit('message:status-update', {
                            messageId: savedMessage._id,
                            status: 'delivered'
                        })
                    }
                }

                socket.emit('message:sent', {
                    messageId: savedMessage._id,
                    message: savedMessage
                })

            } catch (error) {
                console.error('Error sending message:', error)
                socket.emit('message:error', { error: error.message })
            }
        })

        // 3. MESSAGE:SEEN - When receiver opens/views the chat
        socket.on('message:seen', async ({ messageIds, chatId, userId }) => {
            try {
                await Message.updateMany(
                    {
                        _id: { $in: messageIds },
                        receiver: userId,
                        status: { $ne: 'seen' }
                    },
                    { status: 'seen' }
                )

                const messages = await Message.find({
                    _id: { $in: messageIds }
                }).populate('sender')

                messages.forEach(message => {
                    const senderSocket = [...io.sockets.sockets.values()]
                        .find(s => s.userId === message.sender._id.toString())

                    if (senderSocket) {
                        senderSocket.emit('message:status-update', {
                            messageId: message._id,
                            status: 'seen',
                            seenBy: userId
                        })
                    }
                })

            } catch (error) {
                console.error('Error marking messages as seen:', error)
            }
        })

        // Legacy events for backward compatibility
        socket.on('send-message', ({ roomId, message }) => {
            socket.to(roomId).emit('new-message', message)
        })

        socket.on('typing-start', ({ roomId, userId }) => {
            socket.to(roomId).emit('user-typing', { userId })
        })

        socket.on('typing-stop', ({ roomId, userId }) => {
            socket.to(roomId).emit('user-stopped-typing', { userId })
        })

        socket.on('disconnect', async () => {
            console.log('User disconnected:', socket.id)
        })
    })
}

module.exports = socketHandlers