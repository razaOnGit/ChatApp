const ChatMessage = ({ message, isOwn }) => {
  const formatTime = (timestamp) => {
    try {
      const date = new Date(timestamp)
      if (isNaN(date.getTime())) {
        return 'Invalid Date'
      }
      return date.toLocaleTimeString([], {
        hour: '2-digit',
        minute: '2-digit'
      })
    } catch (error) {
      console.error('Error formatting time:', error)
      return 'Invalid Date'
    }
  }

  const getStatusIcon = (status) => {
    switch (status) {
      case 'sending':
        return <span className="text-gray-400 text-xs ml-1">🕐</span>
      case 'sent':
        return <span className="text-gray-400 text-xs ml-1">✓</span>
      case 'delivered':
        return <span className="text-blue-500 text-xs ml-1">✓✓</span>
      case 'seen':
        return <span className="text-green-500 text-xs ml-1">✓✓</span>
      case 'error':
        return <span className="text-red-500 text-xs ml-1">❌</span>
      default:
        return null
    }
  }

  const currentStatus = message.status || 'sent'

  return (
    <div className={`flex mb-2 ${isOwn ? 'justify-end' : 'justify-start'}`}>
      <div className={`max-w-xs lg:max-w-md px-3 py-2 rounded-lg shadow-sm ${isOwn
        ? 'bg-green-500 text-white rounded-br-none'
        : 'bg-white text-gray-900 border border-gray-200 rounded-bl-none'
        }`}>
        {!isOwn && (
          <div className="text-xs font-medium mb-1 text-green-600">
            {message.sender.username}
          </div>
        )}

        <div className="text-sm break-words">
          {message.type === 'image' && message.fileUrl ? (
            <div className="mb-2">
              <img
                src={message.fileUrl}
                alt={message.fileName || 'Image'}
                className="max-w-full h-auto rounded-lg cursor-pointer hover:opacity-90 transition-opacity"
                onClick={() => window.open(message.fileUrl, '_blank')}
              />
              {message.text && <p className="mt-2">{message.text}</p>}
            </div>
          ) : message.type === 'file' && message.fileUrl ? (
            <div className="mb-2">
              <div className="flex items-center space-x-2 p-2 bg-gray-100 rounded-lg">
                <div className="text-2xl">
                  {message.fileName?.endsWith('.pdf') ? '📄' :
                    message.fileName?.match(/\.(jpg|jpeg|png|gif)$/i) ? '🖼️' :
                      message.fileName?.match(/\.(mp4|avi|mov)$/i) ? '🎥' :
                        message.fileName?.match(/\.(mp3|wav|ogg)$/i) ? '🎵' : '📎'}
                </div>
                <div className="flex-1">
                  <p className="font-medium text-sm">{message.fileName}</p>
                  {message.fileSize && (
                    <p className="text-xs text-gray-500">
                      {(message.fileSize / 1024 / 1024).toFixed(2)} MB
                    </p>
                  )}
                </div>
                <button
                  onClick={() => window.open(message.fileUrl, '_blank')}
                  className="text-blue-500 hover:text-blue-700 text-sm"
                >
                  Download
                </button>
              </div>
              {message.text && <p className="mt-2">{message.text}</p>}
            </div>
          ) : (
            message.text || message.content
          )}
        </div>

        <div className={`flex items-center justify-end mt-1 space-x-1 text-xs ${isOwn ? 'text-green-100' : 'text-gray-500'
          }`}>
          <span>{formatTime(message.timestamp)}</span>
          {isOwn && (
            <div className="flex items-center">
              {getStatusIcon(currentStatus)}
            </div>
          )}
        </div>
      </div>
    </div>
  )
}

export default ChatMessage