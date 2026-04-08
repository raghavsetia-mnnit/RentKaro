import { Router } from 'express';
import { body } from 'express-validator';
import authMiddleware from '../middleware/auth.js';
import upload from '../middleware/multer.js';
import {
  createItem,
  getAllItems,
  getItemById,
  updateItem,
  deleteItem,
  searchNearby,
  getItemsByOwner,
  deleteImage
} from '../controllers/itemController.js';

const router = Router();

// Validation middleware
const createItemValidation = [
  body('title').notEmpty().withMessage('Title is required'),
  body('description').notEmpty().withMessage('Description is required'),
  body('category').notEmpty().withMessage('Category is required'),
  body('pricePerDay').isFloat({ min: 0 }).withMessage('Valid price required'),
  body('condition').notEmpty().withMessage('Condition is required'),
  body('longitude').isFloat().withMessage('Valid longitude required'),
  body('latitude').isFloat().withMessage('Valid latitude required'),
  body('address').notEmpty().withMessage('Address is required')
];

// Public routes
router.get('/all', getAllItems);
router.get('/search', searchNearby);
router.get('/:id', getItemById);
router.get('/owner/:userId', getItemsByOwner);

// Protected routes
router.post('/create', authMiddleware, upload.array('images', 5), createItemValidation, createItem);
router.put('/:id', authMiddleware, upload.array('images', 5), updateItem);
router.delete('/:id', authMiddleware, deleteItem);
router.post('/image/delete', authMiddleware, deleteImage);

export default router;
