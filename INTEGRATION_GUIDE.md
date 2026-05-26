# RentKaro - Backend & Frontend Integration Guide

## Overview
This guide explains the complete setup and integration of RentKaro backend (Node.js/Express) and frontend (React/TypeScript).

## Changes Made

### Frontend Setup Files Created

#### 1. `.env` - Environment Variables
- `VITE_API_URL`: API endpoint (default: `http://localhost:5000/api`)
- `VITE_SOCKET_URL`: WebSocket URL (default: `http://localhost:5000`)

#### 2. `src/services/api.ts` - API Client
- Centralized axios instance with:
  - Base URL configuration
  - Request interceptor for JWT token attachment
  - Response interceptor for auth error handling (401)
  - Auto token refresh from localStorage
  - CORS with credentials support

**API Modules:**
- `authAPI`: login, register, getCurrentUser, updateProfile
- `itemsAPI`: getAllItems, getItemById, createItem, updateItem, deleteItem, searchNearby
- `bookingsAPI`: createBooking, updateBookingStatus, cancelBooking
- `messagesAPI`: getConversations, getMessages, sendMessage

#### 3. `src/services/socket.ts` - Real-time Chat
- Socket.IO client initialization with auth token
- Reconnection settings
- Event handlers: join-chat, send-message, receive-message
- Utility functions for connection management

#### 4. `src/app/context/AppContext.tsx` - Updated State Management
- Connected to real backend APIs instead of mock data
- JWT token storage in localStorage
- Automatic user loading from localStorage on app start
- Error handling with user-friendly messages
- File upload support for item images

### Frontend Pages Updated

#### 1. `Signup.tsx`
Added required fields:
- Phone number
- Full address
- City
- State
- Zip code (validation: exactly 5 digits)

#### 2. `Login.tsx`
- Backend error message propagation
- Automatic redirect on successful login

#### 3. `AddItem.tsx`
- File upload handling (max 5 images)
- FormData preparation for multipart upload
- Condition selection dropdown
- Backend error handling

## Backend Setup

### Environment Variables
Create/update `.env` in `backend/` folder:

```env
MONGODB_URI=mongodb://localhost:27017/rentkaro
JWT_SECRET=your_jwt_secret_key_here_change_in_production
PORT=5000
NODE_ENV=development
CLOUDINARY_CLOUD_NAME=your_cloudinary_name
CLOUDINARY_API_KEY=your_cloudinary_key
CLOUDINARY_API_SECRET=your_cloudinary_secret
FRONTEND_URL=http://localhost:3000
```

### API Endpoints Ready to Use

#### Authentication
- `POST /api/auth/register` - Register new user
- `POST /api/auth/login` - Login user
- `GET /api/auth/me` - Get current user (protected)
- `PUT /api/auth/profile` - Update profile (protected)

#### Items
- `GET /api/items/all` - Get all items
- `GET /api/items/search?longitude=X&latitude=Y&radius=10` - Search nearby items
- `GET /api/items/:id` - Get specific item
- `POST /api/items/create` - Create new item (protected, multipart)
- `PUT /api/items/:id` - Update item (protected, multipart)
- `DELETE /api/items/:id` - Delete item (protected)

#### Bookings
- `GET /api/bookings` - Get all bookings
- `POST /api/bookings/create` - Create booking (protected)
- `PUT /api/bookings/:id/status` - Update booking status (protected)

#### Messages
- `GET /api/messages/conversations` - Get user conversations
- `POST /api/messages/send` - Send message (protected)

## How It Works

### Authentication Flow
1. User signs up/logs in
2. Frontend sends credentials to backend
3. Backend validates and returns JWT token
4. Frontend stores token in localStorage
5. Token automatically attached to all subsequent requests
6. On 401 response, token is cleared and user redirected to login

### File Upload Flow
1. User selects images in AddItem form
2. Images stored as File objects in component state
3. On submit, FormData created with all fields
4. Images appended to FormData as multipart
5. Sent to `/api/items/create` endpoint
6. Backend uploads to Cloudinary
7. URLs stored in MongoDB

### Real-time Chat Flow
1. On login, Socket.IO initializes with JWT token
2. User joins booking-specific chat rooms
3. Socket.IO emits and receives messages in real-time
4. Messages persisted in MongoDB via API

## Running the Application

### Backend
```bash
cd backend
npm install
npm run dev    # Uses nodemon for auto-reload
```

### Frontend
```bash
cd frontend
npm install
npm run dev    # Vite dev server on port 5173
```

Both should run on localhost simultaneously for full integration.

## Testing the Connection

### 1. Register New User
```
POST http://localhost:5000/api/auth/register
{
  "name": "John Doe",
  "email": "john@example.com",
  "password": "password123",
  "phone": "555-1234",
  "longitude": -122.4194,
  "latitude": 37.7749,
  "address": "123 Main St",
  "city": "San Francisco",
  "state": "CA",
  "zipcode": "94102"
}
```

### 2. Login
```
POST http://localhost:5000/api/auth/login
{
  "email": "john@example.com",
  "password": "password123"
}
```

### 3. Create Item (with token)
```
POST http://localhost:5000/api/items/create
Headers: { Authorization: "Bearer <token>" }
FormData:
  - title: "DeWalt Drill"
  - description: "Powerful drill..."
  - category: "Tools"
  - pricePerDay: "25"
  - condition: "Used"
  - longitude: "-122.4194"
  - latitude: "37.7749"
  - address: "123 Main St"
  - images: [file1, file2, ...]
```

## Troubleshooting

### CORS Issues
If you see CORS errors, ensure:
- Backend `FRONTEND_URL` matches frontend domain
- Frontend requests to correct `VITE_API_URL`

### Auth Token Issues
- Check localStorage for `authToken`
- Verify JWT_SECRET matches between backend and token generation
- Ensure Authorization header format: `Bearer <token>`

### Connection Refused
- Backend not running? Start with `npm run dev`
- Wrong port? Check `PORT` in .env (default: 5000)
- MongoDB not running? Install MongoDB locally or update MONGODB_URI

### Socket.IO Not Connecting
- Backend Socket.IO server must be initialized
- Frontend must initialize socket after login
- Check browser console for connection errors

## Next Steps

1. Set up MongoDB locally or use MongoDB Atlas
2. Configure Cloudinary for image uploads
3. Add geocoding API for address-to-coordinates conversion
4. Implement payment processing for bookings
5. Add email notifications
6. Deploy to production (Heroku, AWS, Azure, etc.)

## Security Notes

- ⚠️ Change `JWT_SECRET` in production
- ⚠️ Use HTTPS in production
- ⚠️ Add rate limiting to API endpoints
- ⚠️ Validate all user inputs on backend
- ⚠️ Use environment variables for all secrets
- ⚠️ Implement proper error logging

## Architecture Overview

```
Frontend (React + TypeScript)
    ↓
    ├─→ API Client (axios + interceptors)
    ├─→ Socket.IO (real-time chat)
    └─→ AppContext (state management)
           ↓
        Backend (Node.js + Express)
           ↓
        ├─→ Authentication (JWT)
        ├─→ Database (MongoDB)
        ├─→ Media Upload (Cloudinary)
        └─→ Real-time (Socket.IO)
```

