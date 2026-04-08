import mongoose from 'mongoose';

const itemSchema = new mongoose.Schema({
  owner: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    required: true
  },
  title: {
    type: String,
    required: true
  },
  description: {
    type: String,
    required: true
  },
  category: {
    type: String,
    enum: ['Electronics', 'Furniture', 'Tools', 'Sports', 'Vehicles', 'Books', 'Clothing', 'Other'],
    required: true
  },
  pricePerDay: {
    type: Number,
    required: true
  },
  images: [{
    url: String,
    publicId: String // for Cloudinary deletion
  }],
  // GeoJSON Point format for geospatial queries
  location: {
    type: {
      type: String,
      enum: ['Point'],
      default: 'Point'
    },
    coordinates: {
      type: [Number], // [longitude, latitude]
      required: true
    },
    address: {
      type: String,
      required: true
    },
    city: String,
    state: String,
    zipcode: String
  },
  condition: {
    type: String,
    enum: ['Like New', 'Good', 'Fair'],
    required: true
  },
  availability: [{
    startDate: Date,
    endDate: Date,
    isAvailable: Boolean
  }],
  rating: {
    type: Number,
    default: 0,
    min: 0,
    max: 5
  },
  totalRatings: {
    type: Number,
    default: 0
  },
  views: {
    type: Number,
    default: 0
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

// Create 2dsphere index for geospatial queries
itemSchema.index({ 'location': '2dsphere' });
// Index for category and other common queries
itemSchema.index({ category: 1, createdAt: -1 });
itemSchema.index({ owner: 1 });

const Item = mongoose.model('Item', itemSchema);
export default Item;
