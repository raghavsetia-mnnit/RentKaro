import express from 'express';
import cors from 'cors';
import dotenv from 'dotenv';
import { createServer } from 'http';
import { Server as SocketIOServer } from 'socket.io';
import connectDB from './config/db.js';
import authRoutes from './routes/authRoutes.js';
import itemRoutes from './routes/itemRoutes.js';
import bookingRoutes from './routes/bookingRoutes.js';
import messageRoutes from './routes/messageRoutes.js';

dotenv.config();

const app = express();
const httpServer = createServer(app);
const io = new SocketIOServer(httpServer, {
  cors: {
    origin: process.env.FRONTEND_URL || 'http://localhost:3000',
    methods: ['GET', 'POST']
  }
});

// Middleware
app.use(cors({
  origin: process.env.FRONTEND_URL || 'http://localhost:3000',
  credentials: true
}));
app.use(express.json());
app.use(express.urlencoded({ extended: true }));

// Connect to MongoDB
connectDB();

// Socket.io connection and event handling
io.on('connection', (socket) => {
  console.log('New client connected:', socket.id);

  // Join a booking-specific room for chat
  socket.on('join-chat', (bookingId) => {
    socket.join(`booking-${bookingId}`);
    console.log(`User joined chat for booking: ${bookingId}`);
  });

  // Handle incoming messages
  socket.on('send-message', (data) => {
    const { bookingId, message } = data;
    // Broadcast to all users in this booking's chat room
    io.to(`booking-${bookingId}`).emit('receive-message', {
      sender: socket.userId,
      message,
      timestamp: new Date()
    });
  });

  socket.on('disconnect', () => {
    console.log('Client disconnected:', socket.id);
  });
});

// Make io accessible to routes if needed
app.set('io', io);

// Health check endpoint
app.get('/api/health', (req, res) => {
  res.json({ status: 'Backend is running!' });
});

// Auth routes
app.use('/api/auth', authRoutes);

// Item routes
app.use('/api/items', itemRoutes);

// Booking routes
app.use('/api/bookings', bookingRoutes);

// Message routes
app.use('/api/messages', messageRoutes);

// Error handling middleware
app.use((err, req, res, next) => {
  console.error(err.stack);
  res.status(500).json({ error: 'Something went wrong!', message: err.message });
});

// 404 handler
app.use((req, res) => {
  res.status(404).json({ error: 'Route not found' });
});

const PORT = process.env.PORT || 5000;

httpServer.listen(PORT, () => {
  console.log(`Server running on port ${PORT}`);
});
