import { useEffect } from 'react'
import { useNavigate } from 'react-router-dom'
import { useAuth } from '../context/AuthContext'

const HomePage = () => {
  const navigate = useNavigate()
  const { user } = useAuth()

  useEffect(() => {
    // Redirect to chat page immediately
    navigate('/chat')
  }, [navigate])

  return (
    <div className="min-h-screen flex items-center justify-center">
      <div className="text-center">
        <h1 className="text-2xl font-bold text-gray-900 mb-4">
          Welcome, {user?.username}!
        </h1>
        <p className="text-gray-600">Redirecting to chat...</p>
      </div>
    </div>
  )
}

export default HomePage