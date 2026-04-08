import mongoose from 'mongoose';

const bookingSchema = new mongoose.Schema({
  item: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'Item',
    required: true
  },
  owner: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    required: true
  },
  renter: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    required: true
  },
  startDate: {
    type: Date,
    required: true
  },
  endDate: {
    type: Date,
    required: true
  },
  status: {
    type: String,
    enum: ['Pending', 'Accepted', 'Rejected', 'Active', 'Completed', 'Cancelled'],
    default: 'Pending'
  },
  totalPrice: {
    type: Number,
    required: true
  },
  message: {
    type: String,
    default: ''
  },
  ownerRating: {
    rating: Number,
    review: String
  },
  renterRating: {
    rating: Number,
    review: String
  },
  createdAt: {
    type: Date,
    default: Date.now
  },
  updatedAt: {
    type: Date,
    default: Date.now
  }
}, { timestamps: true });

// Index for efficient queries
bookingSchema.index({ item: 1, startDate: 1, endDate: 1 });
bookingSchema.index({ owner: 1, status: 1 });
bookingSchema.index({ renter: 1, status: 1 });

const Booking = mongoose.model('Booking', bookingSchema);
export default Booking;
