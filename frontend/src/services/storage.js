const TOKEN_KEY = 'chat_app_token'

export const storage = {
  setToken(token) {
    localStorage.setItem(TOKEN_KEY, token)
  },

  getToken() {
    return localStorage.getItem(TOKEN_KEY)
  },

  removeToken() {
    localStorage.removeItem(TOKEN_KEY)
  },

  setItem(key, value) {
    localStorage.setItem(key, JSON.stringify(value))
  },

  getItem(key) {
    const item = localStorage.getItem(key)
    try {
      return item ? JSON.parse(item) : null
    } catch {
      return item
    }
  },

  removeItem(key) {
    localStorage.removeItem(key)
  }
}