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
  // If isCustomLocation is false, inherits owner's location
  location: {
    type: {
      type: String,
      enum: ['Point'],
      default: 'Point'
    },
    coordinates: {
      type: [Number], // [longitude, latitude]
      default: null
    },
    address: {
      type: String,
      default: null
    },
    city: String,
    state: String,
    zipcode: String
  },
  // Flag to indicate if item has custom location or uses owner's location
  isCustomLocation: {
    type: Boolean,
    default: false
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

// Pre-save middleware to handle location inheritance
itemSchema.pre('save', async function(next) {
  try {
    // If not a custom location, fetch owner's location
    if (!this.isCustomLocation && this.owner) {
      const User = mongoose.model('User');
      const owner = await User.findById(this.owner).select('location');
      if (owner && owner.location) {
        this.location.coordinates = owner.location.coordinates;
        this.location.address = owner.location.address;
        this.location.city = owner.location.city;
        this.location.state = owner.location.state;
        this.location.zipcode = owner.location.zipcode;
      }
    }
    next();
  } catch (error) {
    next(error);
  }
});

// Method to get effective location (custom or owner's)
itemSchema.methods.getEffectiveLocation = async function() {
  if (this.isCustomLocation) {
    return this.location;
  }
  // If not custom, fetch owner's location
  const User = mongoose.model('User');
  const owner = await User.findById(this.owner).select('location');
  return owner ? owner.location : this.location;
};

const Item = mongoose.model('Item', itemSchema);
export default Item;
