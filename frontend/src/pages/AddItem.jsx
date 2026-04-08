import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { itemService } from '../services/api';
import { TextInput, TextArea, Select } from '../components/Forms';
import Button from '../components/Button';
import LoadingSpinner from '../components/LoadingSpinner';

const CATEGORIES = [
  { value: 'Electronics', label: 'Electronics' },
  { value: 'Furniture', label: 'Furniture' },
  { value: 'Tools', label: 'Tools' },
  { value: 'Sports', label: 'Sports' },
  { value: 'Vehicles', label: 'Vehicles' },
  { value: 'Books', label: 'Books' },
  { value: 'Clothing', label: 'Clothing' },
  { value: 'Other', label: 'Other' },
];

const CONDITIONS = [
  { value: 'Like New', label: 'Like New' },
  { value: 'Good', label: 'Good' },
  { value: 'Fair', label: 'Fair' },
  { value: 'Poor', label: 'Poor' },
];

export const AddItem = () => {
  const navigate = useNavigate();
  const { user, isAuthenticated, loading: authLoading } = useAuth();

  const [formData, setFormData] = useState({
    title: '',
    description: '',
    category: '',
    pricePerDay: '',
    condition: 'Good',
    availableQuantity: '1',
    location: '',
    longitude: '77.2273',
    latitude: '28.6139',
  });

  const [images, setImages] = useState([]);
  const [imagePreviews, setImagePreviews] = useState([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');
  const [errors, setErrors] = useState({});

  useEffect(() => {
    if (!isAuthenticated && !authLoading) {
      navigate('/login');
    }

    // Get user's location
    if (navigator.geolocation) {
      navigator.geolocation.getCurrentPosition(
        (position) => {
          setFormData((prev) => ({
            ...prev,
            longitude: position.coords.longitude.toString(),
            latitude: position.coords.latitude.toString(),
          }));
        },
        () => {
          console.log('Using default location');
        }
      );
    }
  }, [isAuthenticated, authLoading, navigate]);

  const validateForm = () => {
    const newErrors = {};

    if (!formData.title) {
      newErrors.title = 'Title is required';
    } else if (formData.title.length < 5) {
      newErrors.title = 'Title must be at least 5 characters';
    }

    if (!formData.description) {
      newErrors.description = 'Description is required';
    } else if (formData.description.length < 10) {
      newErrors.description = 'Description must be at least 10 characters';
    }

    if (!formData.category) {
      newErrors.category = 'Category is required';
    }

    if (!formData.pricePerDay) {
      newErrors.pricePerDay = 'Price per day is required';
    } else if (isNaN(formData.pricePerDay) || parseFloat(formData.pricePerDay) <= 0) {
      newErrors.pricePerDay = 'Price must be a positive number';
    }

    if (!formData.availableQuantity) {
      newErrors.availableQuantity = 'Quantity is required';
    } else if (isNaN(formData.availableQuantity) || parseInt(formData.availableQuantity) <= 0) {
      newErrors.availableQuantity = 'Quantity must be a positive number';
    }

    if (images.length === 0) {
      newErrors.images = 'At least one image is required';
    }

    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const handleChange = (e) => {
    const { name, value } = e.target;
    setFormData((prev) => ({
      ...prev,
      [name]: value,
    }));
    if (errors[name]) {
      setErrors((prev) => ({
        ...prev,
        [name]: '',
      }));
    }
  };

  const handleImageChange = (e) => {
    const files = Array.from(e.target.files);
    
    if (files.length + images.length > 5) {
      setError('Maximum 5 images allowed');
      return;
    }

    setImages((prev) => [...prev, ...files]);

    // Create previews
    files.forEach((file) => {
      const reader = new FileReader();
      reader.onloadend = () => {
        setImagePreviews((prev) => [...prev, reader.result]);
      };
      reader.readAsDataURL(file);
    });

    if (errors.images) {
      setErrors((prev) => ({
        ...prev,
        images: '',
      }));
    }
  };

  const removeImage = (index) => {
    setImages((prev) => prev.filter((_, i) => i !== index));
    setImagePreviews((prev) => prev.filter((_, i) => i !== index));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();

    if (!validateForm()) return;

    setLoading(true);
    setError('');
    setSuccess('');

    try {
      // Create FormData for multipart upload
      const submissionData = new FormData();
      submissionData.append('title', formData.title);
      submissionData.append('description', formData.description);
      submissionData.append('category', formData.category);
      submissionData.append('pricePerDay', parseFloat(formData.pricePerDay));
      submissionData.append('condition', formData.condition);
      submissionData.append('availableQuantity', parseInt(formData.availableQuantity));
      submissionData.append('location', formData.location || 'Not specified');
      submissionData.append('longitude', parseFloat(formData.longitude));
      submissionData.append('latitude', parseFloat(formData.latitude));

      images.forEach((image) => {
        submissionData.append('images', image);
      });

      const response = await itemService.createItem(submissionData);
      setSuccess('Item listed successfully!');
      setTimeout(() => {
        navigate(`/item/${response.data.item._id}`);
      }, 1500);
    } catch (err) {
      const message = err.response?.data?.message || 'Failed to create item';
      setError(message);
    } finally {
      setLoading(false);
    }
  };

  if (authLoading) {
    return <LoadingSpinner />;
  }

  if (!isAuthenticated) {
    return null;
  }

  return (
    <div className='min-h-screen bg-gray-50 py-8'>
      <div className='max-w-2xl mx-auto px-4'>
        {/* Header */}
        <div className='mb-8'>
          <h1 className='text-4xl font-bold text-gray-900 mb-2'>List an Item</h1>
          <p className='text-gray-600'>Share your item for rent and earn money</p>
        </div>

        {/* Form */}
        <div className='bg-white rounded-lg shadow-md p-8'>
          {/* Error Message */}
          {error && (
            <div className='mb-6 p-4 bg-red-50 border border-red-200 rounded text-red-700'>
              {error}
            </div>
          )}

          {/* Success Message */}
          {success && (
            <div className='mb-6 p-4 bg-green-50 border border-green-200 rounded text-green-700'>
              {success}
            </div>
          )}

          <form onSubmit={handleSubmit} className='space-y-6'>
            {/* Title */}
            <TextInput
              label='Item Title'
              name='title'
              placeholder='What are you renting out?'
              value={formData.title}
              onChange={handleChange}
              error={errors.title}
              required
              disabled={loading}
            />

            {/* Description */}
            <TextArea
              label='Description'
              name='description'
              placeholder='Describe your item in detail...'
              value={formData.description}
              onChange={handleChange}
              error={errors.description}
              rows={5}
              required
              disabled={loading}
            />

            {/* Category and Condition */}
            <div className='grid grid-cols-2 gap-4'>
              <Select
                label='Category'
                name='category'
                options={CATEGORIES}
                value={formData.category}
                onChange={handleChange}
                error={errors.category}
                required
                disabled={loading}
              />

              <Select
                label='Condition'
                name='condition'
                options={CONDITIONS}
                value={formData.condition}
                onChange={handleChange}
                disabled={loading}
              />
            </div>

            {/* Price and Quantity */}
            <div className='grid grid-cols-2 gap-4'>
              <TextInput
                label='Price per Day (₹)'
                type='number'
                name='pricePerDay'
                placeholder='100'
                value={formData.pricePerDay}
                onChange={handleChange}
                error={errors.pricePerDay}
                required
                disabled={loading}
                step='1'
                min='0'
              />

              <TextInput
                label='Available Quantity'
                type='number'
                name='availableQuantity'
                placeholder='1'
                value={formData.availableQuantity}
                onChange={handleChange}
                error={errors.availableQuantity}
                required
                disabled={loading}
                step='1'
                min='1'
              />
            </div>

            {/* Location */}
            <TextInput
              label='Location'
              name='location'
              placeholder='City, Area'
              value={formData.location}
              onChange={handleChange}
              disabled={loading}
            />

            {/* Images Upload */}
            <div>
              <label className='block text-sm font-medium text-gray-700 mb-2'>
                Upload Images <span className='text-red-500'>*</span>
              </label>
              <div className='border-2 border-dashed border-gray-300 rounded-lg p-6 text-center'>
                <input
                  type='file'
                  multiple
                  accept='image/*'
                  onChange={handleImageChange}
                  disabled={loading || images.length >= 5}
                  className='hidden'
                  id='imageInput'
                />
                <label
                  htmlFor='imageInput'
                  className={`cursor-pointer ${loading || images.length >= 5 ? 'opacity-50 cursor-not-allowed' : ''}`}
                >
                  <div className='text-gray-600'>
                    <p className='text-lg font-medium'>Click to upload or drag and drop</p>
                    <p className='text-sm text-gray-500 mt-1'>
                      PNG, JPG, GIF up to 10MB ({images.length}/5)
                    </p>
                  </div>
                </label>
              </div>
              {errors.images && <span className='text-xs text-red-500 mt-1'>{errors.images}</span>}

              {/* Image Previews */}
              {imagePreviews.length > 0 && (
                <div className='mt-4 grid grid-cols-3 sm:grid-cols-4 gap-4'>
                  {imagePreviews.map((preview, index) => (
                    <div key={index} className='relative'>
                      <img
                        src={preview}
                        alt={`Preview ${index + 1}`}
                        className='w-full h-24 object-cover rounded'
                      />
                      <button
                        type='button'
                        onClick={() => removeImage(index)}
                        className='absolute top-0 right-0 bg-red-500 text-white rounded-full w-6 h-6 flex items-center justify-center'
                      >
                        ×
                      </button>
                    </div>
                  ))}
                </div>
              )}
            </div>

            {/* Submit Button */}
            <Button
              type='submit'
              disabled={loading}
              className='w-full'
            >
              {loading ? 'Publishing...' : 'List Item'}
            </Button>
          </form>
        </div>
      </div>
    </div>
  );
};

export default AddItem;
