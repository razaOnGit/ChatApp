import { useState, useEffect } from 'react'
import { XMarkIcon, MagnifyingGlassIcon } from '@heroicons/react/24/outline'
import { chatService } from '../../services/chat'
import toast from 'react-hot-toast'

const UserSearchModal = ({ isOpen, onClose, onUserSelect }) => {
  const [searchTerm, setSearchTerm] = useState('')
  const [users, setUsers] = useState([])
  const [loading, setLoading] = useState(false)

  useEffect(() => {
    if (searchTerm.trim().length >= 2) {
      const searchUsers = async () => {
        try {
          setLoading(true)
          const response = await chatService.searchUsers(searchTerm)
          if (response.success) {
            setUsers(response.users)
          }
        } catch (error) {
          console.error('Error searching users:', error)
          toast.error('Failed to search users')
        } finally {
          setLoading(false)
        }
      }

      const debounceTimer = setTimeout(searchUsers, 300)
      return () => clearTimeout(debounceTimer)
    } else {
      setUsers([])
    }
  }, [searchTerm])

  const handleUserSelect = async (user) => {
    try {
      const response = await chatService.createDirectChat(user.id)
      if (response.success) {
        onUserSelect(response.room)
        onClose()
        toast.success(`Started chat with ${user.username}`)
      }
    } catch (error) {
      console.error('Error creating chat:', error)
      toast.error('Failed to start chat')
    }
  }

  const getAvatarColor = (username) => {
    const colors = [
      'bg-red-500', 'bg-blue-500', 'bg-green-500', 'bg-yellow-500',
      'bg-purple-500', 'bg-pink-500', 'bg-indigo-500', 'bg-teal-500'
    ]
    const index = username?.charCodeAt(0) % colors.length || 0
    return colors[index]
  }

  if (!isOpen) return null

  return (
    <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50">
      <div className="bg-white rounded-lg shadow-xl w-full max-w-md mx-4">
        {/* Header */}
        <div className="flex items-center justify-between p-4 border-b">
          <h2 className="text-lg font-semibold text-gray-900">Start New Chat</h2>
          <button
            onClick={onClose}
            className="text-gray-400 hover:text-gray-600 p-1"
          >
            <XMarkIcon className="h-5 w-5" />
          </button>
        </div>

        {/* Search Input */}
        <div className="p-4">
          <div className="relative">
            <MagnifyingGlassIcon className="absolute left-3 top-1/2 transform -translate-y-1/2 h-4 w-4 text-gray-400" />
            <input
              type="text"
              placeholder="Search by username or email..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              className="w-full pl-10 pr-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
              autoFocus
            />
          </div>
        </div>

        {/* Results */}
        <div className="max-h-64 overflow-y-auto">
          {loading ? (
            <div className="flex items-center justify-center py-8">
              <div className="animate-spin rounded-full h-6 w-6 border-b-2 border-blue-600"></div>
            </div>
          ) : searchTerm.length < 2 ? (
            <div className="text-center py-8 text-gray-500">
              <p className="text-sm">Type at least 2 characters to search</p>
            </div>
          ) : users.length === 0 ? (
            <div className="text-center py-8 text-gray-500">
              <p className="text-sm">No users found</p>
            </div>
          ) : (
            users.map((user) => (
              <div
                key={user.id}
                onClick={() => handleUserSelect(user)}
                className="p-4 hover:bg-gray-50 cursor-pointer border-b border-gray-100 last:border-b-0"
              >
                <div className="flex items-center space-x-3">
                  {/* Avatar */}
                  <div className="relative">
                    <div className={`w-10 h-10 ${getAvatarColor(user.username)} rounded-full flex items-center justify-center text-white font-bold text-sm`}>
                      {user.username.charAt(0).toUpperCase()}
                    </div>
                    {user.status === 'online' && (
                      <div className="absolute -bottom-0.5 -right-0.5 w-3 h-3 bg-green-500 rounded-full border-2 border-white"></div>
                    )}
                  </div>

                  {/* User Info */}
                  <div className="flex-1 min-w-0">
                    <h3 className="text-sm font-medium text-gray-900 truncate">
                      {user.username}
                    </h3>
                    <p className="text-xs text-gray-500 truncate">
                      {user.email}
                    </p>
                    <p className="text-xs text-gray-400">
                      {user.lastSeen}
                    </p>
                  </div>

                  {/* Connect Button */}
                  <button className="px-3 py-1 bg-blue-500 text-white text-xs rounded-full hover:bg-blue-600 transition-colors">
                    Connect
                  </button>
                </div>
              </div>
            ))
          )}
        </div>
      </div>
    </div>
  )
}

export default UserSearchModal