import { useState, useEffect } from 'react'
import { PlusIcon, MagnifyingGlassIcon } from '@heroicons/react/24/outline'
import { chatService } from '../../services/chat'
import UserSearchModal from './UserSearchModal'

const ChatSidebar = ({ selectedRoom, onRoomSelect }) => {
  const [rooms, setRooms] = useState([])
  const [searchTerm, setSearchTerm] = useState('')
  const [filteredRooms, setFilteredRooms] = useState([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState(null)
  const [showUserSearch, setShowUserSearch] = useState(false)

  // Fetch rooms from API
  useEffect(() => {
    const fetchRooms = async () => {
      try {
        setLoading(true)
        const response = await chatService.getRooms()
        if (response.success) {
          const roomsData = response.rooms.map(room => ({
            id: room.id,
            name: room.name,
            type: room.type,
            participants: room.participants, // Include participants data
            lastMessage: room.lastMessage,
            timestamp: new Date(room.lastActivity),
            unreadCount: room.unreadCount || 0
          }))
          setRooms(roomsData)
          setFilteredRooms(roomsData)
        }
      } catch (error) {
        console.error('Error fetching rooms:', error)
        setError('Failed to load chats')
        // Fallback to empty array
        setRooms([])
        setFilteredRooms([])
      } finally {
        setLoading(false)
      }
    }

    fetchRooms()
  }, [])

  useEffect(() => {
    const filtered = rooms.filter(room =>
      room.name.toLowerCase().includes(searchTerm.toLowerCase())
    )
    setFilteredRooms(filtered)
  }, [searchTerm, rooms])

  const formatTime = (timestamp) => {
    const now = new Date()
    const messageTime = new Date(timestamp)
    const diffInMinutes = Math.floor((now - messageTime) / (1000 * 60))

    if (diffInMinutes < 1) return 'now'
    if (diffInMinutes < 60) return `${diffInMinutes}m`
    if (diffInMinutes < 1440) return `${Math.floor(diffInMinutes / 60)}h`
    return `${Math.floor(diffInMinutes / 1440)}d`
  }

  const handleNewChat = (room) => {
    // Add new room to the list if it's not already there
    setRooms(prev => {
      const exists = prev.find(r => r.id === room.id)
      if (!exists) {
        const newRoom = {
          id: room.id,
          name: room.name,
          type: room.type,
          participants: room.participants, // Include participants
          lastMessage: '',
          timestamp: new Date(),
          unreadCount: 0
        }
        return [newRoom, ...prev]
      }
      return prev
    })
    onRoomSelect(room)
  }

  return (
    <div className="h-full flex flex-col bg-white">
      {/* Header */}
      <div className="p-4 bg-blue-400 text-white">
        <div className="flex items-center justify-between mb-4">
          <h2 className="text-xl font-bold text-white">
            Created with love
          </h2>
          <button
            onClick={() => setShowUserSearch(true)}
            className="text-white hover:bg-white/10 p-2 rounded-full transition-colors"
          >
            <PlusIcon className="h-5 w-5" />
          </button>
        </div>

        {/* Search */}
        <div className="relative">
          <MagnifyingGlassIcon className="absolute left-3 top-1/2 transform -translate-y-1/2 h-4 w-4 text-gray-400" />
          <input
            placeholder="Search or start new chat"
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            className="w-full pl-10 pr-4 py-2 bg-white rounded-lg text-gray-900 placeholder-gray-500 text-sm focus:outline-none"
          />
        </div>
      </div>

      {/* Room List */}
      <div className="flex-1 overflow-y-auto">
        {loading ? (
          <div className="flex items-center justify-center h-32">
            <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-green-600"></div>
          </div>
        ) : error ? (
          <div className="flex flex-col items-center justify-center h-32 text-red-500">
            <p className="text-sm">{error}</p>
            <button
              onClick={() => window.location.reload()}
              className="text-xs text-green-600 mt-2 hover:underline"
            >
              Retry
            </button>
          </div>
        ) : filteredRooms.length === 0 ? (
          <div className="flex flex-col items-center justify-center h-32 text-gray-500">
            <MagnifyingGlassIcon className="h-8 w-8 mb-2 opacity-50" />
            <p className="text-sm">
              {searchTerm ? 'No chats found' : 'No chats yet'}
            </p>
          </div>
        ) : (
          filteredRooms.map((room) => (
            <div
              key={room.id}
              onClick={() => onRoomSelect(room)}
              className={`p-4 cursor-pointer hover:bg-gray-50 border-b border-gray-100 ${selectedRoom?.id === room.id ? 'bg-gray-100' : ''
                }`}
            >
              <div className="flex items-center space-x-3">
                {/* Room Avatar */}
                <div className="relative w-12 h-12 bg-gray-300 rounded-full flex items-center justify-center text-white font-bold">
                  {room.name.charAt(0).toUpperCase()}
                  {room.unreadCount > 0 && (
                    <div className="absolute -top-1 -right-1 bg-green-500 text-white text-xs rounded-full h-5 w-5 flex items-center justify-center">
                      {room.unreadCount > 9 ? '9+' : room.unreadCount}
                    </div>
                  )}
                </div>

                {/* Room Info */}
                <div className="flex-1 min-w-0">
                  <div className="flex items-center justify-between mb-1">
                    <h3 className={`text-sm font-medium truncate ${room.unreadCount > 0 ? 'font-semibold text-gray-900' : 'text-gray-900'
                      }`}>
                      {room.name}
                    </h3>
                    <span className="text-xs text-gray-500">
                      {formatTime(room.timestamp)}
                    </span>
                  </div>

                  <p className={`text-sm truncate ${room.unreadCount > 0 ? 'font-medium text-gray-700' : 'text-gray-600'
                    }`}>
                    {room.lastMessage || 'No messages yet'}
                  </p>
                </div>
              </div>
            </div>
          ))
        )}
      </div>

      {/* User Search Modal */}
      <UserSearchModal
        isOpen={showUserSearch}
        onClose={() => setShowUserSearch(false)}
        onUserSelect={handleNewChat}
      />
    </div>
  )
}

export default ChatSidebar