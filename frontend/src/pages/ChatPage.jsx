import { useState } from 'react'
import Layout from '../components/layout/Layout'
import ChatWindow from '../components/chat/ChatWindow'
import ChatSidebar from '../components/chat/ChatSidebar'
import UserList from '../components/chat/UserList'

const ChatPage = () => {
  const [selectedRoom, setSelectedRoom] = useState(null)
  const [showUserList, setShowUserList] = useState(false)

  return (
    <Layout>
      <div className="flex h-full">
        {/* Sidebar */}
        <div className="w-80 border-r border-gray-200 flex-shrink-0">
          <ChatSidebar 
            selectedRoom={selectedRoom}
            onRoomSelect={setSelectedRoom}
          />
        </div>

        {/* Main Chat Area */}
        <div className="flex-1 flex flex-col">
          <ChatWindow 
            room={selectedRoom}
            onToggleUserList={() => setShowUserList(!showUserList)}
          />
        </div>

        {/* User List */}
        {showUserList && (
          <div className="w-64 border-l border-gray-200 flex-shrink-0">
            <UserList roomId={selectedRoom?.id} />
          </div>
        )}
      </div>
    </Layout>
  )
}

export default ChatPage