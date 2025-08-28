# React Chat App Frontend

A modern real-time chat application built with React, Socket.IO, and Tailwind CSS.

## Features

- Real-time messaging with Socket.IO
- User authentication (login/register)
- Multiple chat rooms
- Typing indicators
- Online/offline user status
- Real-time notifications
- Responsive design
- Modern UI with Tailwind CSS

## Tech Stack

- **React 18** - UI library
- **Vite** - Build tool
- **React Router** - Client-side routing
- **Socket.IO Client** - Real-time communication
- **Axios** - HTTP client
- **React Hook Form** - Form handling
- **React Hot Toast** - Notifications
- **Tailwind CSS** - Styling
- **Heroicons** - Icons

## Getting Started

### Prerequisites

- Node.js (v16 or higher)
- npm or yarn

### Installation

1. Install dependencies:
```bash
npm install
```

2. Copy environment variables:
```bash
cp .env.example .env
```

3. Update the `.env` file with your backend URLs:
```
VITE_API_URL=http://localhost:5000/api
VITE_SOCKET_URL=http://localhost:5000
```

4. Start the development server:
```bash
npm run dev
```

The app will be available at `http://localhost:3000`

## Available Scripts

- `npm run dev` - Start development server
- `npm run build` - Build for production
- `npm run preview` - Preview production build
- `npm run lint` - Run ESLint

## Project Structure

```
src/
├── components/
│   ├── auth/           # Authentication components
│   ├── chat/           # Chat-related components
│   ├── common/         # Reusable UI components
│   ├── layout/         # Layout components
│   └── notifications/  # Notification components
├── context/            # React context providers
├── hooks/              # Custom React hooks
├── pages/              # Page components
├── services/           # API and external services
└── utils/              # Utility functions
```

## Key Components

### Authentication
- `LoginForm` - User login
- `RegisterForm` - User registration
- `ProtectedRoute` - Route protection

### Chat
- `ChatWindow` - Main chat interface
- `ChatMessage` - Individual message display
- `MessageInput` - Message composition
- `ChatSidebar` - Chat room list
- `UserList` - Online users display

### Real-time Features
- Socket.IO integration for real-time messaging
- Typing indicators
- User presence (online/offline status)
- Live notifications

## Environment Variables

- `VITE_API_URL` - Backend API URL
- `VITE_SOCKET_URL` - Socket.IO server URL

## Contributing

1. Fork the repository
2. Create a feature branch
3. Make your changes
4. Add tests if applicable
5. Submit a pull request

## License

This project is licensed under the MIT License.