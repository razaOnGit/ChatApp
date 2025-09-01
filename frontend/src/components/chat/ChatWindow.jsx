import { useState, useEffect, useRef } from 'react'
import { UsersIcon } from '@heroicons/react/24/outline'
import ChatMessage from './ChatMessage'
import MessageInput from './MessageInput'
import { useAuth } from '../../context/AuthContext'
import { useSocket } from '../../context/SocketContext'
import { useSoundEffects } from '../../hooks/useSoundEffects'
import { chatService } from '../../services/chat'

const ChatWindow = ({ room, onToggleUserList }) => {
  const [messages, setMessages] = useState([])
  const [typingUsers, setTypingUsers] = useState([])
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState(null)
  const messagesEndRef = useRef(null)
  const { user } = useAuth()
  const { socket, emit } = useSocket()
  const { playMessageSent, playMessageReceived, playTyping } = useSoundEffects()

  // Fetch messages when room changes
  useEffect(() => {
    if (room?.id) {
      const fetchMessages = async () => {
        try {
          setLoading(true)
          setError(null)
          const response = await chatService.getMessages(room.id)
          if (response.success) {
            const messagesData = response.messages.map(msg => ({
              id: msg._id,
              text: msg.content || msg.text, // Support both old and new schema
              content: msg.content || msg.text,
              type: msg.type || 'text',
              fileName: msg.fileName,
              fileSize: msg.fileSize,
              fileUrl: msg.fileUrl,
              sender: {
                id: msg.sender._id,
                username: msg.sender.username
              },
              timestamp: new Date(msg.createdAt),
              status: msg.status || 'sent'
            }))
            setMessages(messagesData)
          }
        } catch (error) {
          console.error('Error fetching messages:', error)
          setError('Failed to load messages')
          setMessages([])
        } finally {
          setLoading(false)
        }
      }

      fetchMessages()
    } else {
      setMessages([])
    }
  }, [room?.id])

  // Socket event listeners
  useEffect(() => {
    if (socket && room) {
      socket.on('new-message', (messageData) => {
        setMessages(prev => [...prev, messageData])
        if (messageData.sender.id !== user?.id) {
          playMessageReceived()
        }
      })

      socket.on('user-typing', ({ userId, username }) => {
        setTypingUsers(prev => {
          if (!prev.find(u => u.id === userId)) {
            playTyping()
            return [...prev, { id: userId, username }]
          }
          return prev
        })
      })

      socket.on('user-stopped-typing', ({ userId }) => {
        setTypingUsers(prev => prev.filter(u => u.id !== userId))
      })

      // Listen for new socket events
      socket.on('message:delivered', (data) => {
        setMessages(prev => [...prev, {
          id: data.message._id,
          text: data.message.content,
          content: data.message.content,
          type: data.message.type,
          sender: {
            id: data.message.sender._id || data.message.sender,
            username: data.message.sender.username || 'Unknown User'
          },
          timestamp: new Date(data.message.createdAt),
          status: 'delivered'
        }])
        if ((data.message.sender._id || data.message.sender) !== user?.id) {
          playMessageReceived()
        }
      })

      socket.on('message:status-update', ({ messageId, status }) => {
        setMessages(prev => prev.map(msg => 
          msg.id === messageId && msg.sender.id === user?.id
            ? { ...msg, status }
            : msg
        ))
      })

      socket.on('message:sent', ({ messageId }) => {
        setMessages(prev => prev.map(msg => 
          msg.id === messageId && msg.sender.id === user?.id
            ? { ...msg, status: 'sent' }
            : msg
        ))
      })

      // Join room
      emit('join-room', { roomId: room.id, userId: user.id })

      return () => {
        socket.off('new-message')
        socket.off('user-typing')
        socket.off('user-stopped-typing')
        socket.off('message:delivered')
        socket.off('message:status-update')
        socket.off('message:sent')
      }
    }
  }, [socket, room, emit])

  // Auto scroll to bottom
  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' })
  }, [messages])

  // Mark messages as seen when user views them
  useEffect(() => {
    if (room?.id && messages.length > 0 && user?.id) {
      const unseenMessages = messages.filter(msg => 
        msg.sender.id !== user.id && 
        (msg.status === 'sent' || msg.status === 'delivered')
      )
      
      if (unseenMessages.length > 0) {
        const timer = setTimeout(() => {
          const messageIds = unseenMessages.map(msg => msg.id)
          // Use socket to mark messages as seen
          emit('message:seen', { messageIds, chatId: room.id, userId: user.id })
        }, 1000)

        return () => clearTimeout(timer)
      }
    }
  }, [messages, room?.id, user?.id, emit])

  const handleSendMessage = async (messageData) => {
    const isStringMessage = typeof messageData === 'string'
    const messageText = isStringMessage ? messageData : messageData.text
    const file = isStringMessage ? null : messageData.file
    const messageType = isStringMessage ? 'text' : messageData.type

    if (!messageText.trim() && !file || !room?.id) return

    const tempId = Date.now()
    const newMessage = {
      id: tempId,
      text: messageText,
      content: messageText,
      type: messageType,
      sender: {
        id: user.id,
        username: user.username
      },
      timestamp: new Date(),
      status: 'sending'
    }

    setMessages(prev => [...prev, newMessage])
    playMessageSent()

    try {
      // Find receiver ID for direct chats
      let receiverId = null
      
      if (room.participants && room.type === 'direct') {
        const otherParticipant = room.participants.find(p => 
          (p.user?.id || p.user?._id || p.id) !== user.id
        )
        receiverId = otherParticipant?.user?.id || otherParticipant?.user?._id || otherParticipant?.id
      }

      const socketMessageData = {
        sender: user.id,
        receiver: receiverId, // Can be null for group chats
        content: messageText,
        type: messageType
      }

      // Use new socket event system
      emit('message:send', { chatId: room.id, messageData: socketMessageData })

      setMessages(prev => prev.map(msg => 
        msg.id === tempId ? { ...msg, status: 'sent' } : msg
      ))

    } catch (error) {
      console.error('Error sending message:', error)
      setMessages(prev => prev.map(msg => 
        msg.id === tempId ? { ...msg, status: 'error' } : msg
      ))
    }
  }

  const handleTyping = (isTyping) => {
    if (!room) return

    if (isTyping) {
      emit('typing-start', { roomId: room.id, userId: user.id })
    } else {
      emit('typing-stop', { roomId: room.id, userId: user.id })
    }
  }



  if (!room) {
    return (
      <div className="h-full flex items-center justify-center bg-gradient-to-br from-indigo-50 via-white to-purple-50">
        <div className="text-center max-w-md mx-auto p-8">
          {/* Animated Logo */}
          <div className="mb-8 relative">
            <div className="w-24 h-24 mx-auto bg-gradient-to-br from-indigo-500 to-purple-600 rounded-full flex items-center justify-center shadow-2xl animate-pulse-slow">
              <svg className="w-12 h-12 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M8 12h.01M12 12h.01M16 12h.01M21 12c0 4.418-4.03 8-9 8a9.863 9.863 0 01-4.255-.949L3 20l1.395-3.72C3.512 15.042 3 13.574 3 12c0-4.418 4.03-8 9-8s9 3.582 9 8z" />
              </svg>
            </div>

            {/* Floating Elements */}
            <div className="absolute -top-2 -right-2 w-6 h-6 bg-yellow-400 rounded-full animate-bounce"></div>
            <div className="absolute -bottom-2 -left-2 w-4 h-4 bg-pink-400 rounded-full animate-bounce" style={{ animationDelay: '0.5s' }}></div>
            <div className="absolute top-1/2 -right-4 w-3 h-3 bg-green-400 rounded-full animate-bounce" style={{ animationDelay: '1s' }}></div>
          </div>

          {/* Welcome Text */}
          <h3 className="text-3xl font-bold bg-gradient-to-r from-indigo-600 to-purple-600 bg-clip-text text-transparent mb-4 animate-fadeIn">
            Welcome to ChatApp
          </h3>

          <p className="text-gray-600 mb-8 leading-relaxed animate-fadeIn" style={{ animationDelay: '0.2s' }}>
            Connect with friends, share moments, and stay in touch with beautiful, real-time conversations.
          </p>

          {/* Feature Cards */}
          <div className="grid grid-cols-1 gap-4 mb-8">
            <div className="bg-white/60 backdrop-blur-sm rounded-xl p-4 border border-white/20 shadow-lg animate-fadeIn" style={{ animationDelay: '0.4s' }}>
              <div className="flex items-center space-x-3">
                <div className="w-10 h-10 bg-gradient-to-br from-blue-400 to-blue-600 rounded-lg flex items-center justify-center">
                  <span className="text-white text-lg">💬</span>
                </div>
                <div className="text-left">
                  <h4 className="font-semibold text-gray-900">Real-time Messaging</h4>
                  <p className="text-sm text-gray-600">Instant delivery with read receipts</p>
                </div>
              </div>
            </div>

            <div className="bg-white/60 backdrop-blur-sm rounded-xl p-4 border border-white/20 shadow-lg animate-fadeIn" style={{ animationDelay: '0.6s' }}>
              <div className="flex items-center space-x-3">
                <div className="w-10 h-10 bg-gradient-to-br from-green-400 to-green-600 rounded-lg flex items-center justify-center">
                  <span className="text-white text-lg">😊</span>
                </div>
                <div className="text-left">
                  <h4 className="font-semibold text-gray-900">Rich Reactions</h4>
                  <p className="text-sm text-gray-600">Express yourself with emojis</p>
                </div>
              </div>
            </div>
          </div>

          {/* Call to Action */}
          <div className="animate-fadeIn" style={{ animationDelay: '0.8s' }}>
            <p className="text-indigo-600 font-medium mb-2">Ready to start chatting?</p>
            <p className="text-gray-500 text-sm">
              👈 Select a conversation from the sidebar to begin
            </p>
          </div>
        </div>
      </div>
    )
  }

  return (
    <div className="h-full flex flex-col bg-gray-100">
      {/* Header */}
      <div className="p-4 bg-green-600 text-white shadow-sm">
        <div className="flex items-center justify-between">
          <div className="flex items-center space-x-3">
            {/* Room Avatar */}
            <div className="w-10 h-10 bg-white/20 rounded-full flex items-center justify-center text-white font-bold">
              {room.name.charAt(0).toUpperCase()}
            </div>

            <div>
              <h2 className="text-lg font-semibold text-white">
                {room.name}
              </h2>

              {typingUsers.length > 0 ? (
                <p className="text-sm text-green-100">
                  {typingUsers.map(u => u.username).join(', ')} typing...
                </p>
              ) : (
                <p className="text-sm text-green-100">
                  online
                </p>
              )}
            </div>
          </div>

          <button
            onClick={onToggleUserList}
            className="text-white hover:bg-white/10 p-2 rounded-full transition-colors"
          >
            <UsersIcon className="h-5 w-5" />
          </button>
        </div>
      </div>

      {/* Messages */}
      <div
        className="flex-1 overflow-y-auto p-4 bg-gray-50"
        style={{
          scrollbarWidth: 'thin',
          scrollbarColor: '#cbd5e0 transparent'
        }}
      >
        <style jsx>{`
          div::-webkit-scrollbar {
            width: 6px;
          }
          div::-webkit-scrollbar-track {
            background: transparent;
          }
          div::-webkit-scrollbar-thumb {
            background-color: #cbd5e0;
            border-radius: 3px;
          }
          div::-webkit-scrollbar-thumb:hover {
            background-color: #a0aec0;
          }
        `}</style>

        {loading ? (
          <div className="flex items-center justify-center h-full">
            <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-green-600"></div>
          </div>
        ) : error ? (
          <div className="flex flex-col items-center justify-center h-full text-red-500">
            <p className="text-sm mb-2">{error}</p>
            <button 
              onClick={() => window.location.reload()} 
              className="text-xs text-green-600 hover:underline"
            >
              Retry
            </button>
          </div>
        ) : messages.length === 0 ? (
          <div className="flex items-center justify-center h-full text-gray-500">
            <p className="text-sm">No messages yet. Start the conversation!</p>
          </div>
        ) : (
          messages.reduce((acc, message, index) => {
            const showDateSeparator = index === 0 ||
              new Date(message.timestamp).toDateString() !== new Date(messages[index - 1].timestamp).toDateString()

            if (showDateSeparator) {
              acc.push(
                <div key={`date-${message.timestamp}`} className="flex items-center justify-center my-4">
                  <div className="bg-white text-gray-600 text-xs px-3 py-1 rounded-full shadow-sm">
                    {new Date(message.timestamp).toDateString() === new Date().toDateString()
                      ? 'Today'
                      : new Date(message.timestamp).toLocaleDateString()
                    }
                  </div>
                </div>
              )
            }

            acc.push(
              <ChatMessage
                key={message.id}
                message={message}
                isOwn={message.sender.id === user?.id}
              />
            )

            return acc
          }, [])
        )}

        {/* Typing Indicator */}
        {typingUsers.length > 0 && (
          <div className="flex justify-start mb-2">
            <div className="bg-white px-3 py-2 rounded-lg shadow-sm border border-gray-200 rounded-bl-none">
              <div className="flex space-x-1">
                <div className="w-2 h-2 bg-gray-400 rounded-full animate-bounce"></div>
                <div className="w-2 h-2 bg-gray-400 rounded-full animate-bounce" style={{ animationDelay: '0.1s' }}></div>
                <div className="w-2 h-2 bg-gray-400 rounded-full animate-bounce" style={{ animationDelay: '0.2s' }}></div>
              </div>
            </div>
          </div>
        )}

        <div ref={messagesEndRef} />
      </div>

      {/* Message Input */}
      <div className="p-4 bg-gray-100">
        <MessageInput
          onSendMessage={handleSendMessage}
          onTyping={handleTyping}
        />
      </div>
    </div>
  )
}

export default ChatWindow