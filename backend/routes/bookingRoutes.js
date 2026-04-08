import { Router } from 'express';
import { body } from 'express-validator';
import authMiddleware from '../middleware/auth.js';
import {
  createBooking,
  getUserBookings,
  getBookingById,
  updateBookingStatus,
  rateBooking,
  getBookingRequests
} from '../controllers/bookingController.js';

const router = Router();

const createBookingValidation = [
  body('itemId').notEmpty().withMessage('Item ID required'),
  body('startDate').notEmpty().withMessage('Start date required'),
  body('endDate').notEmpty().withMessage('End date required'),
];

const statusValidation = [
  body('status').notEmpty().withMessage('Status required'),
];

const ratingValidation = [
  body('rating').isInt({ min: 1, max: 5 }).withMessage('Rating must be 1-5'),
  body('ratedBy').notEmpty().withMessage('ratedBy required'),
];

// Protected routes (require authentication)
router.post('/create', authMiddleware, createBookingValidation, createBooking);
router.get('/my-bookings', authMiddleware, getUserBookings);
router.get('/requests', authMiddleware, getBookingRequests);
router.get('/:id', authMiddleware, getBookingById);
router.put('/:id/status', authMiddleware, statusValidation, updateBookingStatus);
router.post('/:id/rate', authMiddleware, ratingValidation, rateBooking);

export default router;
