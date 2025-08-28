const ChatMessage = ({ message, isOwn }) => {
  const formatTime = (timestamp) => {
    return new Date(timestamp).toLocaleTimeString([], { 
      hour: '2-digit', 
      minute: '2-digit' 
    })
  }

  const getStatusIcon = (status) => {
    switch (status) {
      case 'sending':
        return '⏳'
      case 'sent':
        return '✓'
      case 'delivered':
        return '✓✓'
      case 'read':
        return '✓✓'
      default:
        return ''
    }
  }

  return (
    <div className={`flex ${isOwn ? 'justify-end' : 'justify-start'}`}>
      <div className={`max-w-xs lg:max-w-md px-4 py-2 rounded-lg ${
        isOwn 
          ? 'bg-indigo-600 text-white' 
          : 'bg-gray-200 text-gray-900'
      }`}>
        {!isOwn && (
          <div className="text-xs font-medium mb-1 text-gray-600">
            {message.sender.username}
          </div>
        )}
        <div className="text-sm">
          {message.text}
        </div>
        <div className={`text-xs mt-1 flex items-center justify-between ${
          isOwn ? 'text-indigo-200' : 'text-gray-500'
        }`}>
          <span>{formatTime(message.timestamp)}</span>
          {isOwn && (
            <span className="ml-2">
              {getStatusIcon(message.status)}
            </span>
          )}
        </div>
      </div>
    </div>
  )
}

export default ChatMessage