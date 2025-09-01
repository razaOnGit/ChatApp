import { useAuth } from '../../context/AuthContext'
import { useNotifications } from '../../context/NotificationContext'
import NotificationBell from '../notifications/NotificationBell'
import Button from '../common/Button'


const Header = () => {
  const { user, logout } = useAuth()
  const { unreadCount } = useNotifications()

  const handleLogout = () => {
    logout()
  }

  return (
    <header className="bg-gradient-to-r from-indigo-100 to-red-100 shadow-md border-b border-gray-200">
      <div className="max-w-full mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex justify-between items-center h-16">
          <div className="flex items-center space-x-2">
            {/* logo + title */}
            <div className="flex items-center rounded-full p-1 shadow-sm">
              <img src='/logo2.png' alt="Chat App Logo" className="w-20 h-10 object-contain  rounded-full" />
            </div>
            <h1 className="text-xl font-semibold text-gray-900">
              Chat App
            </h1>
          </div>

          <div className="flex items-center space-x-4">
            <NotificationBell count={unreadCount} />
            
            <div className="flex items-center space-x-3">
              <span className="text-sm text-gray-700">
                Welcome, {user?.username}
              </span>
              <Button
                variant="ghost"
                size="sm"
                onClick={handleLogout}
                className="hover:bg-gray-100"
              >
                Logout
              </Button>
            </div>
          </div>
        </div>
      </div>
    </header>
  )
}

export default Header