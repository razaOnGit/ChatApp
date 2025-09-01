import api from './api'

export const chatService = {
  // Get user's rooms/chats
  getRooms: async () => {
    try {
      const response = await api.get('/chat/rooms')
      return response.data
    } catch (error) {
      console.error('Error fetching rooms:', error)
      throw error
    }
  },

  // Get messages for a specific room
  getMessages: async (roomId, page = 1, limit = 50) => {
    try {
      const response = await api.get(`/chat/rooms/${roomId}/messages`, {
        params: { page, limit }
      })
      return response.data
    } catch (error) {
      console.error('Error fetching messages:', error)
      throw error
    }
  },



  // Send a message (legacy API)
  sendMessage: async (roomId, messageData) => {
    try {
      const response = await api.post(`/chat/rooms/${roomId}/messages`, messageData)
      return response.data
    } catch (error) {
      console.error('Error sending message:', error)
      throw error
    }
  },

  // Send a file message
  sendFileMessage: async (roomId, formData) => {
    try {
      const response = await api.post(`/chat/rooms/${roomId}/messages/file`, formData, {
        headers: {
          'Content-Type': 'multipart/form-data'
        }
      })
      return response.data
    } catch (error) {
      console.error('Error sending file message:', error)
      throw error
    }
  },

  // Get room participants
  getParticipants: async (roomId) => {
    try {
      const response = await api.get(`/chat/rooms/${roomId}/participants`)
      return response.data
    } catch (error) {
      console.error('Error fetching participants:', error)
      throw error
    }
  },

  // Create a new room
  createRoom: async (roomData) => {
    try {
      const response = await api.post('/chat/rooms', roomData)
      return response.data
    } catch (error) {
      console.error('Error creating room:', error)
      throw error
    }
  },

  // Toggle mute participant
  toggleMute: async (roomId, userId) => {
    try {
      const response = await api.put(`/chat/rooms/${roomId}/participants/${userId}/mute`)
      return response.data
    } catch (error) {
      console.error('Error toggling mute:', error)
      throw error
    }
  },

  // Toggle block participant
  toggleBlock: async (roomId, userId) => {
    try {
      const response = await api.put(`/chat/rooms/${roomId}/participants/${userId}/block`)
      return response.data
    } catch (error) {
      console.error('Error toggling block:', error)
      throw error
    }
  },

  // Search users
  searchUsers: async (query) => {
    try {
      const response = await api.get('/chat/users/search', {
        params: { q: query }
      })
      return response.data
    } catch (error) {
      console.error('Error searching users:', error)
      throw error
    }
  },

  // Create direct chat
  createDirectChat: async (userId) => {
    try {
      const response = await api.post('/chat/rooms/direct', { userId })
      return response.data
    } catch (error) {
      console.error('Error creating direct chat:', error)
      throw error
    }
  }
}

export default chatService