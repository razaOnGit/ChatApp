import { useState, useEffect } from 'react'
import { useSocket } from '../../context/SocketContext'

const UserList = ({ roomId }) => {
  const [users, setUsers] = useState([])
  const { socket } = useSocket()

  // Mock data - replace with real socket events
  useEffect(() => {
    const mockUsers = [
      { id: 1, username: 'Alice', status: 'online', avatar: null },
      { id: 2, username: 'Bob', status: 'online', avatar: null },
      { id: 3, username: 'Charlie', status: 'away', avatar: null },
      { id: 4, username: 'Diana', status: 'offline', avatar: null }
    ]
    setUsers(mockUsers)
  }, [roomId])

  useEffect(() => {
    if (socket && roomId) {
      socket.on('user-online', ({ userId, username }) => {
        setUsers(prev => 
          prev.map(user => 
            user.id === userId 
              ? { ...user, status: 'online' }
              : user
          )
        )
      })

      socket.on('user-offline', ({ userId }) => {
        setUsers(prev => 
          prev.map(user => 
            user.id === userId 
              ? { ...user, status: 'offline' }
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

  const getStatusColor = (status) => {
    switch (status) {
      case 'online':
        return 'bg-green-500'
      case 'away':
        return 'bg-yellow-500'
      case 'offline':
        return 'bg-gray-400'
      default:
        return 'bg-gray-400'
    }
  }

  const getStatusText = (status) => {
    switch (status) {
      case 'online':
        return 'Online'
      case 'away':
        return 'Away'
      case 'offline':
        return 'Offline'
      default:
        return 'Unknown'
    }
  }

  const onlineUsers = users.filter(user => user.status === 'online')
  const awayUsers = users.filter(user => user.status === 'away')
  const offlineUsers = users.filter(user => user.status === 'offline')

  const UserGroup = ({ title, users, count }) => (
    <div className="mb-4">
      <h3 className="text-xs font-semibold text-gray-500 uppercase tracking-wider mb-2">
        {title} ({count})
      </h3>
      <div className="space-y-2">
        {users.map((user) => (
          <div key={user.id} className="flex items-center space-x-3 p-2 rounded hover:bg-gray-50">
            <div className="relative">
              <div className="w-8 h-8 bg-gray-300 rounded-full flex items-center justify-center">
                <span className="text-sm font-medium text-gray-700">
                  {user.username.charAt(0).toUpperCase()}
                </span>
              </div>
              <div className={`absolute -bottom-1 -right-1 w-3 h-3 rounded-full border-2 border-white ${getStatusColor(user.status)}`} />
            </div>
            <div className="flex-1 min-w-0">
              <p className="text-sm font-medium text-gray-900 truncate">
                {user.username}
              </p>
              <p className="text-xs text-gray-500">
                {getStatusText(user.status)}
              </p>
            </div>
          </div>
        ))}
      </div>
    </div>
  )

  return (
    <div className="h-full bg-white p-4">
      <h2 className="text-lg font-semibold text-gray-900 mb-4">
        Users ({users.length})
      </h2>
      
      <div className="space-y-4">
        {onlineUsers.length > 0 && (
          <UserGroup title="Online" users={onlineUsers} count={onlineUsers.length} />
        )}
        
        {awayUsers.length > 0 && (
          <UserGroup title="Away" users={awayUsers} count={awayUsers.length} />
        )}
        
        {offlineUsers.length > 0 && (
          <UserGroup title="Offline" users={offlineUsers} count={offlineUsers.length} />
        )}
      </div>
    </div>
  )
}

export default UserList