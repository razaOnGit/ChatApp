import { useState, useEffect } from 'react'
import {
  EllipsisVerticalIcon,
  SpeakerXMarkIcon,
  SpeakerWaveIcon,
  NoSymbolIcon,
  CheckIcon,
  UserMinusIcon,
  ChatBubbleLeftRightIcon,
  PhoneIcon,
  VideoCameraIcon
} from '@heroicons/react/24/outline'
import { useSocket } from '../../context/SocketContext'
import { chatService } from '../../services/chat'
import UserActionToast from './UserActionToast'

const UserList = ({ roomId, currentUserId }) => {
  const [users, setUsers] = useState([])
  const [showActions, setShowActions] = useState(null)
  const [toast, setToast] = useState({ message: '', type: '', isVisible: false })
  const { socket } = useSocket()

  // Fetch participants from API
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState(null)

  useEffect(() => {
    if (roomId) {
      const fetchParticipants = async () => {
        try {
          setLoading(true)
          setError(null)
          const response = await chatService.getParticipants(roomId)
          if (response.success) {
            setUsers(response.participants)
          }
        } catch (error) {
          console.error('Error fetching participants:', error)
          setError('Failed to load participants')
          setUsers([])
        } finally {
          setLoading(false)
        }
      }

      fetchParticipants()
    } else {
      setUsers([])
    }
  }, [roomId])

  useEffect(() => {
    if (socket && roomId) {
      socket.on('user-online', ({ userId }) => {
        setUsers(prev =>
          prev.map(user =>
            user.id === userId
              ? { ...user, status: 'online', lastSeen: 'online' }
              : user
          )
        )
      })

      socket.on('user-offline', ({ userId }) => {
        setUsers(prev =>
          prev.map(user =>
            user.id === userId
              ? { ...user, status: 'offline', lastSeen: `last seen ${new Date().toLocaleTimeString()}` }
              : user
          )
        )
      })

      return () => {
        socket.off('user-online')
        socket.off('user-offline')
      }
    }
  }, [socket, roomId])

  const showToast = (message, type) => {
    setToast({ message, type, isVisible: true })
  }

  const handleMuteToggle = async (userId) => {
    const user = users.find(u => u.id === userId)
    const newMuteState = !user.isMuted

    try {
      // Optimistically update UI
      setUsers(prev => prev.map(user =>
        user.id === userId
          ? { ...user, isMuted: newMuteState }
          : user
      ))
      setShowActions(null)

      // Call API
      const response = await chatService.toggleMute(roomId, userId)
      if (response.success) {
        showToast(
          newMuteState
            ? `${user.username.split(' ')[0]} has been muted`
            : `${user.username.split(' ')[0]} has been unmuted`,
          newMuteState ? 'mute' : 'unmute'
        )

        // Emit to socket for real-time updates
        socket?.emit('toggle-mute', { roomId, userId, isMuted: response.isMuted })
      }
    } catch (error) {
      console.error('Error toggling mute:', error)
      // Revert optimistic update
      setUsers(prev => prev.map(user =>
        user.id === userId
          ? { ...user, isMuted: !newMuteState }
          : user
      ))
      showToast('Failed to update mute status', 'error')
    }
  }

  const handleBlockToggle = async (userId) => {
    const user = users.find(u => u.id === userId)
    const newBlockState = !user.isBlocked

    try {
      // Optimistically update UI
      setUsers(prev => prev.map(user =>
        user.id === userId
          ? { ...user, isBlocked: newBlockState }
          : user
      ))
      setShowActions(null)

      // Call API
      const response = await chatService.toggleBlock(roomId, userId)
      if (response.success) {
        showToast(
          newBlockState
            ? `${user.username.split(' ')[0]} has been blocked`
            : `${user.username.split(' ')[0]} has been unblocked`,
          newBlockState ? 'block' : 'unblock'
        )

        // Emit to socket for real-time updates
        socket?.emit('toggle-block', { roomId, userId, isBlocked: response.isBlocked })
      }
    } catch (error) {
      console.error('Error toggling block:', error)
      // Revert optimistic update
      setUsers(prev => prev.map(user =>
        user.id === userId
          ? { ...user, isBlocked: !newBlockState }
          : user
      ))
      showToast('Failed to update block status', 'error')
    }
  }

  const handleRemoveUser = (userId) => {
    const user = users.find(u => u.id === userId)
    if (window.confirm(`Remove ${user.username.split(' ')[0]} from the group?`)) {
      setUsers(prev => prev.filter(user => user.id !== userId))
      setShowActions(null)
      showToast(`${user.username.split(' ')[0]} has been removed from the group`, 'success')
      // Emit to server
      socket?.emit('remove-user', { roomId, userId })
    }
  }

  const handleMakeAdmin = (userId) => {
    const user = users.find(u => u.id === userId)
    const newAdminState = !user.isAdmin

    setUsers(prev => prev.map(user =>
      user.id === userId
        ? { ...user, isAdmin: newAdminState }
        : user
    ))
    setShowActions(null)

    showToast(
      newAdminState
        ? `${user.username.split(' ')[0]} is now an admin`
        : `${user.username.split(' ')[0]} is no longer an admin`,
      'success'
    )

    // Emit to server
    socket?.emit('toggle-admin', { roomId, userId })
  }

  const getAvatarColor = (username) => {
    const colors = [
      'bg-red-500', 'bg-blue-500', 'bg-green-500', 'bg-yellow-500',
      'bg-purple-500', 'bg-pink-500', 'bg-indigo-500', 'bg-teal-500'
    ]
    const index = username?.charCodeAt(0) % colors.length || 0
    return colors[index]
  }

  const UserActionMenu = ({ user, onClose }) => (
    <div className="absolute right-0 top-8 bg-white rounded-lg shadow-xl border border-gray-200 py-2 z-50 min-w-48">
      {/* Message User */}
      <button
        onClick={() => {
          console.log('Message user:', user.username)
          onClose()
        }}
        className="w-full px-4 py-2 text-left hover:bg-gray-50 flex items-center space-x-3"
      >
        <ChatBubbleLeftRightIcon className="h-4 w-4 text-gray-600" />
        <span className="text-sm text-gray-700">Message {user.username.split(' ')[0]}</span>
      </button>

      {/* Call User */}
      <button
        onClick={() => {
          console.log('Call user:', user.username)
          onClose()
        }}
        className="w-full px-4 py-2 text-left hover:bg-gray-50 flex items-center space-x-3"
      >
        <PhoneIcon className="h-4 w-4 text-gray-600" />
        <span className="text-sm text-gray-700">Call</span>
      </button>

      {/* Video Call */}
      <button
        onClick={() => {
          console.log('Video call user:', user.username)
          onClose()
        }}
        className="w-full px-4 py-2 text-left hover:bg-gray-50 flex items-center space-x-3"
      >
        <VideoCameraIcon className="h-4 w-4 text-gray-600" />
        <span className="text-sm text-gray-700">Video call</span>
      </button>

      <div className="border-t border-gray-200 my-1"></div>

      {/* Mute/Unmute */}
      <button
        onClick={() => handleMuteToggle(user.id)}
        className="w-full px-4 py-2 text-left hover:bg-gray-50 flex items-center space-x-3"
      >
        {user.isMuted ? (
          <>
            <SpeakerWaveIcon className="h-4 w-4 text-green-600" />
            <span className="text-sm text-gray-700">Unmute notifications</span>
          </>
        ) : (
          <>
            <SpeakerXMarkIcon className="h-4 w-4 text-orange-600" />
            <span className="text-sm text-gray-700">Mute notifications</span>
          </>
        )}
      </button>

      {/* Block/Unblock */}
      <button
        onClick={() => handleBlockToggle(user.id)}
        className="w-full px-4 py-2 text-left hover:bg-gray-50 flex items-center space-x-3"
      >
        {user.isBlocked ? (
          <>
            <CheckIcon className="h-4 w-4 text-green-600" />
            <span className="text-sm text-gray-700">Unblock {user.username.split(' ')[0]}</span>
          </>
        ) : (
          <>
            <NoSymbolIcon className="h-4 w-4 text-red-600" />
            <span className="text-sm text-gray-700">Block {user.username.split(' ')[0]}</span>
          </>
        )}
      </button>

      <div className="border-t border-gray-200 my-1"></div>

      {/* Admin Actions */}
      <button
        onClick={() => handleMakeAdmin(user.id)}
        className="w-full px-4 py-2 text-left hover:bg-gray-50 flex items-center space-x-3"
      >
        <CheckIcon className="h-4 w-4 text-blue-600" />
        <span className="text-sm text-gray-700">
          {user.isAdmin ? 'Remove as admin' : 'Make group admin'}
        </span>
      </button>

      {/* Remove User */}
      <button
        onClick={() => handleRemoveUser(user.id)}
        className="w-full px-4 py-2 text-left hover:bg-gray-50 flex items-center space-x-3"
      >
        <UserMinusIcon className="h-4 w-4 text-red-600" />
        <span className="text-sm text-red-600">Remove from group</span>
      </button>
    </div>
  )

  return (
    <div className="h-full bg-white flex flex-col">
      {/* Header */}
      <div className="p-4 bg-green-600 text-white">
        <h2 className="text-lg font-semibold">Group info</h2>
        <p className="text-sm text-green-100">{users.length} participants</p>
      </div>

      {/* Participants List */}
      <div className="flex-1 overflow-y-auto">
        {loading ? (
          <div className="flex items-center justify-center h-32">
            <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-green-600"></div>
          </div>
        ) : error ? (
          <div className="flex flex-col items-center justify-center h-32 text-red-500">
            <p className="text-sm mb-2">{error}</p>
            <button 
              onClick={() => window.location.reload()} 
              className="text-xs text-green-600 hover:underline"
            >
              Retry
            </button>
          </div>
        ) : users.length === 0 ? (
          <div className="flex items-center justify-center h-32 text-gray-500">
            <p className="text-sm">No participants found</p>
          </div>
        ) : (
          users.map((user) => (
          <div key={user.id} className="relative">
            <div className="p-4 hover:bg-gray-50 border-b border-gray-100">
              <div className="flex items-center space-x-3">
                {/* Avatar */}
                <div className="relative">
                  <div className={`w-12 h-12 ${getAvatarColor(user.username)} rounded-full flex items-center justify-center text-white font-bold`}>
                    {user.username.charAt(0).toUpperCase()}
                  </div>
                  {user.status === 'online' && (
                    <div className="absolute -bottom-1 -right-1 w-4 h-4 bg-green-500 rounded-full border-2 border-white"></div>
                  )}
                </div>

                {/* User Info */}
                <div className="flex-1 min-w-0">
                  <div className="flex items-center space-x-2">
                    <h3 className="text-sm font-medium text-gray-900 truncate">
                      {user.username}
                      {user.id === currentUserId && (
                        <span className="text-gray-500 ml-1">(You)</span>
                      )}
                    </h3>
                    {user.isAdmin && (
                      <span className="text-xs bg-green-100 text-green-800 px-2 py-0.5 rounded-full">
                        Admin
                      </span>
                    )}
                    {user.isMuted && (
                      <SpeakerXMarkIcon className="h-4 w-4 text-orange-500" />
                    )}
                    {user.isBlocked && (
                      <NoSymbolIcon className="h-4 w-4 text-red-500" />
                    )}
                  </div>
                  <p className="text-xs text-gray-500 truncate">
                    {user.lastSeen}
                  </p>
                </div>

                {/* Actions Menu */}
                {user.id !== currentUserId && (
                  <div className="relative">
                    <button
                      onClick={() => setShowActions(showActions === user.id ? null : user.id)}
                      className="p-2 hover:bg-gray-200 rounded-full transition-colors"
                    >
                      <EllipsisVerticalIcon className="h-4 w-4 text-gray-600" />
                    </button>

                    {showActions === user.id && (
                      <UserActionMenu
                        user={user}
                        onClose={() => setShowActions(null)}
                      />
                    )}
                  </div>
                )}
              </div>
            </div>
          </div>
          ))
        )}
      </div>

      {/* Add Participant Button */}
      <div className="p-4 border-t border-gray-200">
        <button className="w-full flex items-center justify-center space-x-2 py-3 text-green-600 hover:bg-green-50 rounded-lg transition-colors">
          <span className="text-lg">+</span>
          <span className="text-sm font-medium">Add participant</span>
        </button>
      </div>

      {/* Click outside to close menu */}
      {showActions && (
        <div
          className="fixed inset-0 z-40"
          onClick={() => setShowActions(null)}
        />
      )}

      {/* Toast Notifications */}
      <UserActionToast
        message={toast.message}
        type={toast.type}
        isVisible={toast.isVisible}
        onClose={() => setToast({ ...toast, isVisible: false })}
      />
    </div>
  )
}

export default UserList