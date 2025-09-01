import { useState, useRef, useEffect } from 'react'
import { PaperAirplaneIcon, FaceSmileIcon, PaperClipIcon, XMarkIcon } from '@heroicons/react/24/solid'
import EmojiPicker from './EmojiPicker'

const MessageInput = ({ onSendMessage, onTyping }) => {
  const [message, setMessage] = useState('')
  const [isTyping, setIsTyping] = useState(false)
  const [showEmojiPicker, setShowEmojiPicker] = useState(false)
  const [selectedFile, setSelectedFile] = useState(null)
  const [filePreview, setFilePreview] = useState(null)
  const inputRef = useRef(null)
  const typingTimeoutRef = useRef(null)

  // Auto-resize textarea
  useEffect(() => {
    if (inputRef.current) {
      inputRef.current.style.height = 'auto'
      inputRef.current.style.height = Math.min(inputRef.current.scrollHeight, 120) + 'px'
    }
  }, [message])

  const handleInputChange = (e) => {
    const value = e.target.value
    setMessage(value)

    // Handle typing indicator
    if (value.trim() && !isTyping) {
      setIsTyping(true)
      onTyping(true)
    }

    // Clear existing timeout
    if (typingTimeoutRef.current) {
      clearTimeout(typingTimeoutRef.current)
    }

    // Set new timeout to stop typing indicator
    typingTimeoutRef.current = setTimeout(() => {
      setIsTyping(false)
      onTyping(false)
    }, 1000)
  }

  const handleSubmit = (e) => {
    e.preventDefault()
    if (message.trim() || selectedFile) {
      const messageData = {
        text: message.trim(),
        file: selectedFile,
        type: selectedFile ? (selectedFile.type.startsWith('image/') ? 'image' : 'file') : 'text'
      }
      onSendMessage(messageData)
      setMessage('')
      setSelectedFile(null)
      setFilePreview(null)
      setIsTyping(false)
      onTyping(false)
      
      // Clear typing timeout
      if (typingTimeoutRef.current) {
        clearTimeout(typingTimeoutRef.current)
      }
    }
  }

  const handleKeyDown = (e) => {
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault()
      handleSubmit(e)
    }
  }

  const handleEmojiSelect = (emoji) => {
    setMessage(prev => prev + emoji)
    setShowEmojiPicker(false)
    inputRef.current?.focus()
  }

  const handleAttachClick = () => {
    const input = document.createElement('input')
    input.type = 'file'
    input.accept = 'image/*,video/*,audio/*,.pdf,.doc,.docx,.txt'
    input.onchange = (e) => {
      const file = e.target.files[0]
      if (file) {
        console.log('File selected:', file.name)
        setSelectedFile(file)
        
        // Create preview for images
        if (file.type.startsWith('image/')) {
          const reader = new FileReader()
          reader.onload = (e) => {
            setFilePreview(e.target.result)
          }
          reader.readAsDataURL(file)
        } else {
          setFilePreview(null)
        }
      }
    }
    input.click()
  }

  const handleRemoveFile = () => {
    setSelectedFile(null)
    setFilePreview(null)
  }

  return (
    <div className="relative">
      {/* Emoji Picker */}
      <EmojiPicker
        isOpen={showEmojiPicker}
        onEmojiSelect={handleEmojiSelect}
        onClose={() => setShowEmojiPicker(false)}
      />

      {/* File Preview */}
      {selectedFile && (
        <div className="mb-3 p-3 bg-white rounded-lg border border-gray-300 shadow-sm">
          <div className="flex items-start space-x-3">
            {filePreview ? (
              <img 
                src={filePreview} 
                alt="Preview" 
                className="w-16 h-16 object-cover rounded-lg"
              />
            ) : (
              <div className="w-16 h-16 bg-gray-100 rounded-lg flex items-center justify-center">
                <span className="text-2xl">
                  {selectedFile.name.endsWith('.pdf') ? '📄' : 
                   selectedFile.type.startsWith('video/') ? '🎥' : 
                   selectedFile.type.startsWith('audio/') ? '🎵' : '📎'}
                </span>
              </div>
            )}
            <div className="flex-1 min-w-0">
              <p className="text-sm font-medium text-gray-900 truncate">
                {selectedFile.name}
              </p>
              <p className="text-xs text-gray-500">
                {(selectedFile.size / 1024 / 1024).toFixed(2)} MB
              </p>
            </div>
            <button
              type="button"
              onClick={handleRemoveFile}
              className="text-gray-400 hover:text-red-500 transition-colors"
            >
              <XMarkIcon className="h-5 w-5" />
            </button>
          </div>
        </div>
      )}

      {/* Input Container */}
      <form onSubmit={handleSubmit} className="bg-white rounded-full border border-gray-300 shadow-sm hover:shadow-md transition-shadow duration-200">
        <div className="flex items-end px-4 py-2 space-x-3">
          {/* Attachment Button */}
          <button
            type="button"
            onClick={handleAttachClick}
            className="text-gray-500 hover:text-gray-700 transition-colors duration-200 p-1"
          >
            <PaperClipIcon className="h-5 w-5" />
          </button>

          {/* Message Input */}
          <div className="flex-1">
            <textarea
              ref={inputRef}
              value={message}
              onChange={handleInputChange}
              onKeyDown={handleKeyDown}
              placeholder="Type a message"
              rows={1}
              className="w-full bg-transparent border-0 focus:outline-none resize-none text-gray-900 placeholder-gray-500 text-sm"
              style={{ minHeight: '20px', maxHeight: '100px' }}
            />
          </div>

          {/* Emoji Button */}
          <button
            type="button"
            onClick={() => setShowEmojiPicker(!showEmojiPicker)}
            className="text-gray-500 hover:text-yellow-500 transition-colors duration-200 p-1"
          >
            <FaceSmileIcon className="h-5 w-5" />
          </button>

          {/* Send Button */}
          {message.trim() || selectedFile ? (
            <button
              type="submit"
              className="bg-green-500 hover:bg-green-600 text-white rounded-full p-2 transition-all duration-200 transform hover:scale-105"
            >
              <PaperAirplaneIcon className="h-4 w-4" />
            </button>
          ) : (
            <button
              type="button"
              className="text-gray-400 p-2"
              disabled
            >
              <PaperAirplaneIcon className="h-4 w-4" />
            </button>
          )}
        </div>
      </form>
    </div>
  )
}

export default MessageInput