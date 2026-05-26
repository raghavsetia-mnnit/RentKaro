import Item from '../models/Item.js';
import { validationResult } from 'express-validator';
import { uploadToCloudinary, deleteFromCloudinary } from '../config/cloudinary.js';

// Create a new item listing
export const createItem = async (req, res) => {
  try {
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
      return res.status(400).json({ errors: errors.array() });
    }

    const { title, description, category, pricePerDay, condition, longitude, latitude, address, city, state, zipcode, isCustomLocation } = req.body;

    // Upload images to Cloudinary
    let images = [];
    if (req.files && req.files.length > 0) {
      for (const file of req.files) {
        const uploadedImage = await uploadToCloudinary(file.path);
        images.push(uploadedImage);
      }
    }

    const itemData = {
      owner: req.userId,
      title,
      description,
      category,
      pricePerDay,
      condition,
      images,
      isCustomLocation: isCustomLocation || false
    };

    // Only set location if custom location is provided
    if (isCustomLocation && longitude !== undefined && latitude !== undefined) {
      itemData.location = {
        type: 'Point',
        coordinates: [longitude, latitude],
        address,
        city,
        state,
        zipcode
      };
    }

    const newItem = new Item(itemData);
    await newItem.save();

    // Populate owner details
    await newItem.populate('owner', 'name email avatar rating location');

    res.status(201).json({
      message: 'Item created successfully',
      item: newItem
    });
  } catch (error) {
    console.error('Error creating item:', error);
    res.status(500).json({ error: 'Failed to create item', message: error.message });
  }
};

// Get all items (with pagination)
export const getAllItems = async (req, res) => {
  try {
    const page = parseInt(req.query.page) || 1;
    const limit = parseInt(req.query.limit) || 10;
    const skip = (page - 1) * limit;

    const items = await Item.find()
      .populate('owner', 'name email avatar rating')
      .skip(skip)
      .limit(limit)
      .sort({ createdAt: -1 });

    const total = await Item.countDocuments();

    res.json({
      items,
      pagination: {
        total,
        page,
        pages: Math.ceil(total / limit),
        limit
      }
    });
  } catch (error) {
    res.status(500).json({ error: 'Failed to fetch items', message: error.message });
  }
};

// Get item by ID
export const getItemById = async (req, res) => {
  try {
    const item = await Item.findByIdAndUpdate(
      req.params.id,
      { $inc: { views: 1 } },
      { new: true }
    ).populate('owner', 'name email phone avatar rating bio location');

    if (!item) {
      return res.status(404).json({ error: 'Item not found' });
    }

    res.json(item);
  } catch (error) {
    res.status(500).json({ error: 'Failed to fetch item', message: error.message });
  }
};

// Update item
export const updateItem = async (req, res) => {
  try {
    const { title, description, category, pricePerDay, condition, longitude, latitude, address, city, state, zipcode, isCustomLocation } = req.body;

    const item = await Item.findById(req.params.id);
    if (!item) {
      return res.status(404).json({ error: 'Item not found' });
    }

    // Check permission
    if (item.owner.toString() !== req.userId) {
      return res.status(403).json({ error: 'Not authorized to update this item' });
    }

    // Update fields
    if (title) item.title = title;
    if (description) item.description = description;
    if (category) item.category = category;
    if (pricePerDay) item.pricePerDay = pricePerDay;
    if (condition) item.condition = condition;

    // Handle location changes
    if (isCustomLocation !== undefined) {
      item.isCustomLocation = isCustomLocation;
      
      if (isCustomLocation && longitude !== undefined && latitude !== undefined) {
        item.location = {
          type: 'Point',
          coordinates: [longitude, latitude],
          address,
          city,
          state,
          zipcode
        };
      } else if (!isCustomLocation) {
        // Reset location to inherit from owner (pre-save hook will handle this)
        item.location = {
          type: 'Point',
          coordinates: null,
          address: null,
          city: null,
          state: null,
          zipcode: null
        };
      }
    } else if (longitude !== undefined && latitude !== undefined) {
      // If location is provided without isCustomLocation flag, treat as custom location
      item.isCustomLocation = true;
      item.location = {
        type: 'Point',
        coordinates: [longitude, latitude],
        address,
        city,
        state,
        zipcode
      };
    }

    // Handle new images
    if (req.files && req.files.length > 0) {
      for (const file of req.files) {
        const uploadedImage = await uploadToCloudinary(file.path);
        item.images.push(uploadedImage);
      }
    }

    await item.save();
    await item.populate('owner', 'name email avatar rating location');

    res.json({
      message: 'Item updated successfully',
      item
    });
  } catch (error) {
    res.status(500).json({ error: 'Failed to update item', message: error.message });
  }
};

// Delete item
export const deleteItem = async (req, res) => {
  try {
    const item = await Item.findById(req.params.id);
    if (!item) {
      return res.status(404).json({ error: 'Item not found' });
    }

    // Check permission
    if (item.owner.toString() !== req.userId) {
      return res.status(403).json({ error: 'Not authorized to delete this item' });
    }

    // Delete images from Cloudinary
    for (const image of item.images) {
      await deleteFromCloudinary(image.publicId);
    }

    await Item.findByIdAndDelete(req.params.id);

    res.json({ message: 'Item deleted successfully' });
  } catch (error) {
    res.status(500).json({ error: 'Failed to delete item', message: error.message });
  }
};

// Geospatial search - Find items near user location
export const searchNearby = async (req, res) => {
  try {
    const { longitude, latitude, maxDistance = 50000, category } = req.query; // maxDistance in meters (default ~50km)

    if (!longitude || !latitude) {
      return res.status(400).json({ error: 'Longitude and latitude required' });
    }

    const query = {
      location: {
        $geoWithin: {
          $centerSphere: [
            [parseFloat(longitude), parseFloat(latitude)],
            parseFloat(maxDistance) / 6378137 // Convert meters to radians (Earth radius = 6378137m)
          ]
        }
      }
    };

    // Add category filter if provided
    if (category && category !== 'All') {
      query.category = category;
    }

    const items = await Item.find(query)
      .populate('owner', 'name email avatar rating')
      .sort({ createdAt: -1 });

    // Calculate distance for each item
    const itemsWithDistance = items.map(item => {
      const [itemLon, itemLat] = item.location.coordinates;
      const distance = calculateDistance(
        parseFloat(latitude),
        parseFloat(longitude),
        itemLat,
        itemLon
      );
      return {
        ...item.toObject(),
        distance
      };
    });

    // Sort by distance
    itemsWithDistance.sort((a, b) => a.distance - b.distance);

    res.json({
      count: itemsWithDistance.length,
      items: itemsWithDistance
    });
  } catch (error) {
    console.error('Search error:', error);
    res.status(500).json({ error: 'Search failed', message: error.message });
  }
};

// Helper function to calculate distance between two coordinates (Haversine formula)
const calculateDistance = (lat1, lon1, lat2, lon2) => {
  const R = 6371; // Earth's radius in km
  const dLat = (lat2 - lat1) * Math.PI / 180;
  const dLon = (lon2 - lon1) * Math.PI / 180;
  const a =
    Math.sin(dLat / 2) * Math.sin(dLat / 2) +
    Math.cos(lat1 * Math.PI / 180) * Math.cos(lat2 * Math.PI / 180) *
    Math.sin(dLon / 2) * Math.sin(dLon / 2);
  const c = 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));
  return R * c; // Distance in km
};

// Get items by owner
export const getItemsByOwner = async (req, res) => {
  try {
    const userId = req.params.userId || req.userId;
    
    const items = await Item.find({ owner: userId })
      .populate('owner', 'name email avatar rating')
      .sort({ createdAt: -1 });

    res.json(items);
  } catch (error) {
    res.status(500).json({ error: 'Failed to fetch items', message: error.message });
  }
};

// Delete image from item
export const deleteImage = async (req, res) => {
  try {
    const { itemId, publicId } = req.body;

    const item = await Item.findById(itemId);
    if (!item) {
      return res.status(404).json({ error: 'Item not found' });
    }

    // Check permission
    if (item.owner.toString() !== req.userId) {
      return res.status(403).json({ error: 'Not authorized' });
    }

    // Delete from Cloudinary
    await deleteFromCloudinary(publicId);

    // Remove from item
    item.images = item.images.filter(img => img.publicId !== publicId);
    await item.save();

    res.json({ message: 'Image deleted successfully' });
  } catch (error) {
    res.status(500).json({ error: 'Failed to delete image', message: error.message });
  }
};
