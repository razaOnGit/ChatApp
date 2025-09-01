import { useEffect, useState } from 'react'
import { CheckCircleIcon, XCircleIcon, SpeakerXMarkIcon, NoSymbolIcon } from '@heroicons/react/24/outline'

const UserActionToast = ({ message, type, isVisible, onClose }) => {
  const [show, setShow] = useState(false)

  useEffect(() => {
    if (isVisible) {
      setShow(true)
      const timer = setTimeout(() => {
        setShow(false)
        setTimeout(onClose, 300) // Wait for animation to complete
      }, 3000)
      return () => clearTimeout(timer)
    }
  }, [isVisible, onClose])

  if (!isVisible && !show) return null

  const getIcon = () => {
    switch (type) {
      case 'mute':
        return <SpeakerXMarkIcon className="h-5 w-5 text-orange-600" />
      case 'unmute':
        return <CheckCircleIcon className="h-5 w-5 text-green-600" />
      case 'block':
        return <NoSymbolIcon className="h-5 w-5 text-red-600" />
      case 'unblock':
        return <CheckCircleIcon className="h-5 w-5 text-green-600" />
      case 'success':
        return <CheckCircleIcon className="h-5 w-5 text-green-600" />
      case 'error':
        return <XCircleIcon className="h-5 w-5 text-red-600" />
      default:
        return <CheckCircleIcon className="h-5 w-5 text-blue-600" />
    }
  }

  const getBgColor = () => {
    switch (type) {
      case 'mute':
        return 'bg-orange-50 border-orange-200'
      case 'unmute':
        return 'bg-green-50 border-green-200'
      case 'block':
        return 'bg-red-50 border-red-200'
      case 'unblock':
        return 'bg-green-50 border-green-200'
      case 'success':
        return 'bg-green-50 border-green-200'
      case 'error':
        return 'bg-red-50 border-red-200'
      default:
        return 'bg-blue-50 border-blue-200'
    }
  }

  return (
    <div className={`fixed top-4 right-4 z-50 transition-all duration-300 ${
      show ? 'translate-y-0 opacity-100' : '-translate-y-2 opacity-0'
    }`}>
      <div className={`flex items-center space-x-3 px-4 py-3 rounded-lg border shadow-lg ${getBgColor()}`}>
        {getIcon()}
        <span className="text-sm font-medium text-gray-900">{message}</span>
      </div>
    </div>
  )
}

export default UserActionToast