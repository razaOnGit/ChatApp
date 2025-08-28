import { useState, useEffect, useRef } from 'react'
import { UsersIcon } from '@heroicons/react/24/outline'
import ChatMessage from './ChatMessage'
import MessageInput from './MessageInput'
import Button from '../common/Button'
import { useAuth } from '../../context/AuthContext'
import { useSocket } from '../../context/SocketContext'

const ChatWindow = ({ room, onToggleUserList }) => {
  const [messages, setMessages] = useState([])
  const [typingUsers, setTypingUsers] = useState([])
  const messagesEndRef = useRef(null)
  const { user } = useAuth()
  const { socket, emit } = useSocket()

  // Mock messages - replace with real data
  useEffect(() => {
    if (room) {
      const mockMessages = [
        {
          id: 1,
          text: 'Hello everyone! How are you doing today?',
          sender: { id: 2, username: 'Alice' },
          timestamp: new Date(Date.now() - 1000 * 60 * 30),
          status: 'delivered'
        },
        {
          id: 2,
          text: 'Hey Alice! I\'m doing great, thanks for asking.',
          sender: { id: user?.id, username: user?.username },
          timestamp: new Date(Date.now() - 1000 * 60 * 25),
          status: 'read'
        },
        {
          id: 3,
          text: 'That\'s wonderful to hear! Any exciting plans for the weekend?',
          sender: { id: 2, username: 'Alice' },
          timestamp: new Date(Date.now() - 1000 * 60 * 20),
          status: 'delivered'
        }
      ]
      setMessages(mockMessages)
    }
  }, [room, user])

  // Socket event listeners
  useEffect(() => {
    if (socket && room) {
      socket.on('new-message', (messageData) => {
        setMessages(prev => [...prev, messageData])
      })

      socket.on('user-typing', ({ userId, username }) => {
        setTypingUsers(prev => {
          if (!prev.find(u => u.id === userId)) {
            return [...prev, { id: userId, username }]
          }
          return prev
        })
      })

      socket.on('user-stopped-typing', ({ userId }) => {
        setTypingUsers(prev => prev.filter(u => u.id !== userId))
      })

      // Join room
      emit('join-room', { roomId: room.id })

      return () => {
        socket.off('new-message')
        socket.off('user-typing')
        socket.off('user-stopped-typing')
      }
    }
  }, [socket, room, emit])

  // Auto scroll to bottom
  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' })
  }, [messages])

  const handleSendMessage = (messageText) => {
    if (!messageText.trim() || !room) return

    const newMessage = {
      id: Date.now(),
      text: messageText,
      sender: user,
      timestamp: new Date(),
      status: 'sending'
    }

    setMessages(prev => [...prev, newMessage])

    // Emit to server
    emit('send-message', {
      roomId: room.id,
      message: messageText,
      timestamp: new Date()
    })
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
      <div className="h-full flex items-center justify-center bg-gray-50">
        <div className="text-center">
          <h3 className="text-lg font-medium text-gray-900 mb-2">
            Welcome to Chat App
          </h3>
          <p className="text-gray-600">
            Select a chat from the sidebar to start messaging
          </p>
        </div>
      </div>
    )
  }

  return (
    <div className="h-full flex flex-col bg-white">
      {/* Header */}
      <div className="p-4 border-b border-gray-200 bg-white">
        <div className="flex items-center justify-between">
          <div>
            <h2 className="text-lg font-semibold text-gray-900">
              {room.name}
            </h2>
            <p className="text-sm text-gray-600">
              {typingUsers.length > 0 && (
                <span className="text-green-600">
                  {typingUsers.map(u => u.username).join(', ')} 
                  {typingUsers.length === 1 ? ' is' : ' are'} typing...
                </span>
              )}
            </p>
          </div>
          <Button
            variant="ghost"
            size="sm"
            onClick={onToggleUserList}
          >
            <UsersIcon className="h-5 w-5" />
          </Button>
        </div>
      </div>

      {/* Messages */}
      <div className="flex-1 overflow-y-auto p-4 space-y-4">
        {messages.map((message) => (
          <ChatMessage
            key={message.id}
            message={message}
            isOwn={message.sender.id === user?.id}
          />
        ))}
        <div ref={messagesEndRef} />
      </div>

      {/* Message Input */}
      <div className="border-t border-gray-200 p-4">
        <MessageInput
          onSendMessage={handleSendMessage}
          onTyping={handleTyping}
        />
      </div>
    </div>
  )
}

export default ChatWindow