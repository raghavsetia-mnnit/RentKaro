import Booking from '../models/Booking.js';
import Item from '../models/Item.js';
import { validationResult } from 'express-validator';

// Create a booking request
export const createBooking = async (req, res) => {
  try {
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
      return res.status(400).json({ errors: errors.array() });
    }

    const { itemId, startDate, endDate, message } = req.body;
    const renterId = req.userId;

    // Check if item exists
    const item = await Item.findById(itemId);
    if (!item) {
      return res.status(404).json({ error: 'Item not found' });
    }

    const ownerId = item.owner;

    // Check for date conflicts
    const existingBooking = await Booking.findOne({
      item: itemId,
      status: { $in: ['Accepted', 'Active'] },
      $or: [
        { startDate: { $lt: new Date(endDate) }, endDate: { $gt: new Date(startDate) } }
      ]
    });

    if (existingBooking) {
      return res.status(400).json({ error: 'Item not available for selected dates' });
    }

    // Calculate total price
    const days = Math.ceil((new Date(endDate) - new Date(startDate)) / (1000 * 60 * 60 * 24));
    const totalPrice = days * item.pricePerDay;

    const booking = new Booking({
      item: itemId,
      owner: ownerId,
      renter: renterId,
      startDate: new Date(startDate),
      endDate: new Date(endDate),
      message,
      totalPrice,
      status: 'Pending'
    });

    await booking.save();
    await booking.populate(['item', 'owner', 'renter']);

    res.status(201).json({
      message: 'Booking request created',
      booking
    });
  } catch (error) {
    console.error('Create booking error:', error);
    res.status(500).json({ error: 'Failed to create booking', message: error.message });
  }
};

// Get bookings for current user (as owner or renter)
export const getUserBookings = async (req, res) => {
  try {
    const userId = req.userId;
    const { role } = req.query; // 'owner' or 'renter'

    let query = {};
    if (role === 'owner') {
      query.owner = userId;
    } else if (role === 'renter') {
      query.renter = userId;
    } else {
      // Get both owner and renter bookings
      query = { $or: [{ owner: userId }, { renter: userId }] };
    }

    const bookings = await Booking.find(query)
      .populate('item')
      .populate('owner', 'name email avatar')
      .populate('renter', 'name email avatar')
      .sort({ createdAt: -1 });

    res.json(bookings);
  } catch (error) {
    res.status(500).json({ error: 'Failed to fetch bookings', message: error.message });
  }
};

// Get booking by ID
export const getBookingById = async (req, res) => {
  try {
    const booking = await Booking.findById(req.params.id)
      .populate('item')
      .populate('owner', 'name email avatar phone')
      .populate('renter', 'name email avatar phone');

    if (!booking) {
      return res.status(404).json({ error: 'Booking not found' });
    }

    // Check authorization
    if (booking.owner.toString() !== req.userId && booking.renter.toString() !== req.userId) {
      return res.status(403).json({ error: 'Not authorized to view this booking' });
    }

    res.json(booking);
  } catch (error) {
    res.status(500).json({ error: 'Failed to fetch booking', message: error.message });
  }
};

// Update booking status (Accept/Reject)
export const updateBookingStatus = async (req, res) => {
  try {
    const { status } = req.body; // 'Accepted' or 'Rejected'
    const bookingId = req.params.id;

    if (!['Accepted', 'Rejected', 'Cancelled', 'Completed'].includes(status)) {
      return res.status(400).json({ error: 'Invalid status' });
    }

    const booking = await Booking.findById(bookingId)
      .populate('item')
      .populate('owner', 'name email')
      .populate('renter', 'name email');

    if (!booking) {
      return res.status(404).json({ error: 'Booking not found' });
    }

    // Only owner can accept/reject, renter can cancel
    if (status === 'Rejected' || status === 'Accepted') {
      if (booking.owner.toString() !== req.userId) {
        return res.status(403).json({ error: 'Only owner can accept/reject bookings' });
      }
    }

    if (status === 'Cancelled') {
      if (booking.renter.toString() !== req.userId) {
        return res.status(403).json({ error: 'Only renter can cancel bookings' });
      }
    }

    booking.status = status;
    await booking.save();

    res.json({
      message: `Booking ${status} successfully`,
      booking
    });
  } catch (error) {
    res.status(500).json({ error: 'Failed to update booking', message: error.message });
  }
};

// Add rating to booking
export const rateBooking = async (req, res) => {
  try {
    const { rating, review, ratedBy } = req.body; // ratedBy: 'owner' or 'renter'
    const bookingId = req.params.id;

    if (!rating || rating < 1 || rating > 5) {
      return res.status(400).json({ error: 'Rating must be between 1 and 5' });
    }

    const booking = await Booking.findById(bookingId);
    if (!booking) {
      return res.status(404).json({ error: 'Booking not found' });
    }

    if (ratedBy === 'owner') {
      if (booking.owner.toString() !== req.userId) {
        return res.status(403).json({ error: 'Not authorized' });
      }
      booking.ownerRating = { rating, review };
    } else if (ratedBy === 'renter') {
      if (booking.renter.toString() !== req.userId) {
        return res.status(403).json({ error: 'Not authorized' });
      }
      booking.renterRating = { rating, review };
    }

    await booking.save();

    res.json({
      message: 'Rating added successfully',
      booking
    });
  } catch (error) {
    res.status(500).json({ error: 'Failed to add rating', message: error.message });
  }
};

// Get booking requests for owner (pending bookings)
export const getBookingRequests = async (req, res) => {
  try {
    const bookings = await Booking.find({
      owner: req.userId,
      status: 'Pending'
    })
      .populate('item')
      .populate('renter', 'name email avatar')
      .sort({ createdAt: -1 });

    res.json(bookings);
  } catch (error) {
    res.status(500).json({ error: 'Failed to fetch booking requests', message: error.message });
  }
};
