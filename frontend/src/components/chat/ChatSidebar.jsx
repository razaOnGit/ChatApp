import { useState, useEffect } from 'react'
import { PlusIcon, MagnifyingGlassIcon } from '@heroicons/react/24/outline'
import Button from '../common/Button'
import Input from '../common/Input'

const ChatSidebar = ({ selectedRoom, onRoomSelect }) => {
  const [rooms, setRooms] = useState([])
  const [searchTerm, setSearchTerm] = useState('')
  const [filteredRooms, setFilteredRooms] = useState([])

  // Mock data - replace with real API calls
  useEffect(() => {
    const mockRooms = [
      { id: 1, name: 'General', lastMessage: 'Hello everyone!', timestamp: new Date(), unreadCount: 2 },
      { id: 2, name: 'Random', lastMessage: 'How is everyone doing?', timestamp: new Date(), unreadCount: 0 },
      { id: 3, name: 'Tech Talk', lastMessage: 'Check out this new framework', timestamp: new Date(), unreadCount: 5 }
    ]
    setRooms(mockRooms)
    setFilteredRooms(mockRooms)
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

  return (
    <div className="h-full flex flex-col bg-white">
      {/* Header */}
      <div className="p-4 border-b border-gray-200">
        <div className="flex items-center justify-between mb-4">
          <h2 className="text-lg font-semibold text-gray-900">Chats</h2>
          <Button size="sm" variant="ghost">
            <PlusIcon className="h-5 w-5" />
          </Button>
        </div>
        
        {/* Search */}
        <div className="relative">
          <MagnifyingGlassIcon className="absolute left-3 top-1/2 transform -translate-y-1/2 h-4 w-4 text-gray-400" />
          <Input
            placeholder="Search chats..."
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            className="pl-10"
          />
        </div>
      </div>

      {/* Room List */}
      <div className="flex-1 overflow-y-auto">
        {filteredRooms.map((room) => (
          <div
            key={room.id}
            onClick={() => onRoomSelect(room)}
            className={`p-4 border-b border-gray-100 cursor-pointer hover:bg-gray-50 ${
              selectedRoom?.id === room.id ? 'bg-indigo-50 border-indigo-200' : ''
            }`}
          >
            <div className="flex items-center justify-between">
              <div className="flex-1 min-w-0">
                <div className="flex items-center justify-between">
                  <h3 className="text-sm font-medium text-gray-900 truncate">
                    {room.name}
                  </h3>
                  <span className="text-xs text-gray-500">
                    {formatTime(room.timestamp)}
                  </span>
                </div>
                <p className="text-sm text-gray-600 truncate mt-1">
                  {room.lastMessage}
                </p>
              </div>
              {room.unreadCount > 0 && (
                <div className="ml-2 bg-indigo-600 text-white text-xs rounded-full h-5 w-5 flex items-center justify-center">
                  {room.unreadCount}
                </div>
              )}
            </div>
          </div>
        ))}
      </div>
    </div>
  )
}

export default ChatSidebar