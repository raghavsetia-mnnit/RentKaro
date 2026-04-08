# RentKaro - Full-Stack Rental Platform

A complete rental application platform built with Node.js/Express backend and React frontend. Users can list items for rent and discover nearby rentals using geospatial search.

## 🚀 Project Status: ALL 7 PHASES COMPLETE ✅

### Phase 1: Backend Setup & Database Architecture ✅
- Express.js server on port 5000
- MongoDB with Mongoose schemas (User, Item, Booking, Message)
- GeoJSON Point format with 2dsphere indexes for location-based queries
- bcryptjs password hashing

### Phase 2: Authentication & User Management ✅
- JWT token-based authentication (7-day expiry)
- Secure bcrypt password hashing
- Auth middleware for protected routes
- Register, Login, Profile management endpoints

### Phase 3: Core APIs (Items, Storage & Geospatial Search) ✅
- Multer + Cloudinary integration for image uploads
- Complete CRUD operations for items
- **Geospatial Search:** Finds items within specified radius, sorted by distance
- Uses MongoDB $centerSphere queries with Haversine distance calculation

### Phase 4: Frontend Foundation (React + Tailwind CSS) ✅
- React app with Vite bundler
- Tailwind CSS with custom 8px grid design system
- Reusable components: Button, Forms, LoadingSpinner, Navbar
- Global API service layer with Axios
- Auth context for state management

### Phase 5: Main UI Pages (Explore & Details) ✅
- **Explore Page:** Location-based search with filters (radius, category)
- **Item Card Component:** Shows image, price, distance, owner info
- **Item Detail Page:** Image gallery, owner profile, booking calculator

### Phase 6: Booking Engine ✅
- Complete booking workflow (Create, Accept, Reject)
- **Dashboard** with 3 tabs: My Rentals, My Listings, Booking Requests
- Status tracking: Pending → Accepted → Active → Completed
- Rating and review system

### Phase 7: Real-Time Chat Integration ✅
- Socket.io integration for real-time messaging
- Per-booking chat rooms
- Live message updates
- Sender/receiver distinction in message bubbles

## 📋 Quick Start Guide

### Backend Setup
```bash
cd backend
npm install
cp .env.example .env
# Edit .env with your MongoDB URI
npm run dev
```

Backend runs on: `http://localhost:5000`

### Frontend Setup
```bash
cd frontend
npm install
npm run dev
```

Frontend runs on: `http://localhost:5173`

## 📁 Project Structure

```
RentKaro/
├── backend/
│   ├── config/       # DB & service configs
│   ├── controllers/  # Business logic
│   ├── models/       # Mongoose schemas
│   ├── routes/       # API endpoints
│   ├── middleware/   # Auth, file upload
│   ├── server.js     # Entry point
│   └── test-*.js     # Test scripts
│
└── frontend/
    ├── src/
    │   ├── components/   # Reusable UI components
    │   ├── pages/        # Page components
    │   ├── services/     # API calls
    │   ├── context/      # State management
    │   └── App.jsx       # Main app
    └── package.json
```

## 🔑 Key Features

1. **Geospatial Search** - MongoDB 2dsphere indexes + Haversine formula
2. **JWT Authentication** - Secure token-based auth
3. **Real-Time Messaging** - Socket.io integration  
4. **Image Management** - Multer + Cloudinary
5. **Responsive Design** - Tailwind CSS with 8px grid

## 📊 Database Schemas

- **User** - Profile, location (GeoJSON Point), ratings
- **Item** - Listings with images, location, pricing
- **Booking** - Reservations with status tracking
- **Message** - Chat messages with sender/receiver info

## 🧪 Testing

```bash
cd backend
node test-auth.js    # Test auth endpoints
node test-items.js   # Test geospatial search
```

## 🛠️ API Endpoints Summary

### Auth
- POST /api/auth/register
- POST /api/auth/login
- GET /api/auth/me
- PUT /api/auth/profile

### Items
- POST /api/items/create
- GET /api/items/search (geospatial)
- GET /api/items/:id
- PUT /api/items/:id
- DELETE /api/items/:id

### Bookings
- POST /api/bookings/create
- GET /api/bookings/my-bookings
- PUT /api/bookings/:id/status
- POST /api/bookings/:id/rate

### Messages
- POST /api/messages/send
- GET /api/messages/conversation/:bookingId

## 💻 Tech Stack

**Backend:** Node.js, Express, MongoDB, Mongoose, Socket.io
**Frontend:** React, Vite, Tailwind CSS, React Router
**Tools:** Multer, Cloudinary, JWT, bcrypt