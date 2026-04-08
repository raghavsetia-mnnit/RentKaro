import { Router } from 'express';
import { body } from 'express-validator';
import authMiddleware from '../middleware/auth.js';
import {
  sendMessage,
  getConversation,
  getConversations,
  markAsRead
} from '../controllers/messageController.js';

const router = Router();

const sendMessageValidation = [
  body('bookingId').notEmpty(),
  body('itemId').notEmpty(),
  body('receiverId').notEmpty(),
  body('message').notEmpty().withMessage('Message cannot be empty'),
];

// Protected routes
router.post('/send', authMiddleware, sendMessageValidation, sendMessage);
router.get('/conversations', authMiddleware, getConversations);
router.get('/conversation/:bookingId', authMiddleware, getConversation);
router.post('/mark-read', authMiddleware, markAsRead);

export default router;
