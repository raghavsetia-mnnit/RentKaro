import { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { itemService } from '../services/api';
import LoadingSpinner from '../components/LoadingSpinner';
import Button from '../components/Button';

export const ItemDetail = () => {
  const { id } = useParams();
  const navigate = useNavigate();
  const [item, setItem] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [selectedImageIndex, setSelectedImageIndex] = useState(0);
  const [startDate, setStartDate] = useState('');
  const [endDate, setEndDate] = useState('');

  useEffect(() => {
    const fetchItem = async () => {
      try {
        setLoading(true);
        const response = await itemService.getItemById(id);
        setItem(response.data);
      } catch (err) {
        setError(err.response?.data?.error || 'Failed to load item');
      } finally {
        setLoading(false);
      }
    };

    fetchItem();
  }, [id]);

  if (loading) return <LoadingSpinner text='Loading item details...' />;

  if (error) {
    return (
      <div className='min-h-screen flex items-center justify-center'>
        <div className='text-center'>
          <p className='text-red-600 text-lg mb-4'>{error}</p>
          <Button onClick={() => navigate('/')}>Back to Explore</Button>
        </div>
      </div>
    );
  }

  if (!item) return null;

  const selectedImage = item.images && item.images.length > 0
    ? item.images[selectedImageIndex]?.url
    : 'https://via.placeholder.com/600x400?text=No+Image';

  const calculateDays = () => {
    if (!startDate || !endDate) return 0;
    const start = new Date(startDate);
    const end = new Date(endDate);
    return Math.ceil((end - start) / (1000 * 60 * 60 * 24));
  };

  const totalPrice = calculateDays() * item.pricePerDay;

  return (
    <div className='min-h-screen bg-gray-50 py-8'>
      <div className='max-w-6xl mx-auto px-4'>
        {/* Back Button */}
        <button
          onClick={() => navigate('/')}
          className='mb-6 text-blue-600 hover:text-blue-800 font-medium'
        >
          ← Back to Explore
        </button>

        <div className='grid grid-cols-1 lg:grid-cols-3 gap-8'>
          {/* Left: Image Gallery */}
          <div className='lg:col-span-2'>
            <div className='bg-white rounded-lg shadow-md overflow-hidden'>
              {/* Main Image */}
              <div className='w-full h-96 bg-gray-200 flex items-center justify-center'>
                <img
                  src={selectedImage}
                  alt={item.title}
                  className='w-full h-full object-cover'
                  onError={(e) => {
                    e.target.src = 'https://via.placeholder.com/600x400?text=No+Image';
                  }}
                />
              </div>

              {/* Thumbnail Gallery */}
              {item.images && item.images.length > 0 && (
                <div className='p-4 flex gap-2 overflow-x-auto bg-gray-100'>
                  {item.images.map((image, idx) => (
                    <button
                      key={idx}
                      onClick={() => setSelectedImageIndex(idx)}
                      className={`flex-shrink-0 w-20 h-20 border-2 rounded-md overflow-hidden ${
                        selectedImageIndex === idx
                          ? 'border-blue-500'
                          : 'border-gray-300'
                      }`}
                    >
                      <img
                        src={image.url}
                        alt={`Thumbnail ${idx}`}
                        className='w-full h-full object-cover'
                      />
                    </button>
                  ))}
                </div>
              )}

              {/* Details */}
              <div className='p-6'>
                <h1 className='text-3xl font-bold text-gray-900 mb-4'>{item.title}</h1>

                <div className='grid grid-cols-2 gap-4 mb-4'>
                  <div>
                    <p className='text-sm text-gray-600'>Category</p>
                    <p className='text-lg font-semibold text-gray-900'>{item.category}</p>
                  </div>
                  <div>
                    <p className='text-sm text-gray-600'>Condition</p>
                    <p className='text-lg font-semibold text-gray-900'>{item.condition}</p>
                  </div>
                </div>

                <div className='mb-4'>
                  <p className='text-sm text-gray-600'>Location</p>
                  <p className='text-gray-900'>{item.location?.address}</p>
                </div>

                <div className='mb-4'>
                  <p className='text-sm text-gray-600'>Description</p>
                  <p className='text-gray-700'>{item.description}</p>
                </div>

                <div className='flex items-center justify-between mb-4 pt-4 border-t'>
                  <div className='flex items-center gap-2'>
                    <span>⭐ {item.rating?.toFixed(1) || 'N/A'}</span>
                    <span className='text-sm text-gray-600'>({item.totalRatings || 0} reviews)</span>
                  </div>
                  <span className='text-sm text-gray-600'>{item.views} views</span>
                </div>
              </div>
            </div>
          </div>

          {/* Right: Owner Info & Booking */}
          <div className='lg:col-span-1'>
            {/* Owner Card */}
            {item.owner && (
              <div className='bg-white rounded-lg shadow-md p-6 mb-6'>
                <h3 className='text-lg font-semibold mb-4'>Owner</h3>
                <div className='flex items-center gap-3 mb-4'>
                  {item.owner.avatar && (
                    <img
                      src={item.owner.avatar}
                      alt={item.owner.name}
                      className='w-12 h-12 rounded-full'
                    />
                  )}
                  <div>
                    <p className='font-semibold text-gray-900'>{item.owner.name}</p>
                    <p className='text-sm text-gray-600'>⭐ {item.owner.rating?.toFixed(1) || 'N/A'}</p>
                  </div>
                </div>
                <p className='text-sm text-gray-700 mb-2'>{item.owner.bio}</p>
                <button className='btn-secondary w-full'>Contact Owner</button>
              </div>
            )}

            {/* Booking Card */}
            <div className='bg-white rounded-lg shadow-md p-6 sticky top-20'>
              <div className='mb-6'>
                <p className='text-3xl font-bold text-blue-600'>₹{item.pricePerDay}</p>
                <p className='text-sm text-gray-600'>per day</p>
              </div>

              <div className='space-y-3 mb-6'>
                <div>
                  <label className='text-sm font-medium text-gray-700'>Start Date</label>
                  <input
                    type='date'
                    value={startDate}
                    onChange={(e) => setStartDate(e.target.value)}
                    className='input-field'
                  />
                </div>
                <div>
                  <label className='text-sm font-medium text-gray-700'>End Date</label>
                  <input
                    type='date'
                    value={endDate}
                    onChange={(e) => setEndDate(e.target.value)}
                    className='input-field'
                  />
                </div>
              </div>

              {calculateDays() > 0 && (
                <div className='bg-gray-100 p-4 rounded-md mb-6'>
                  <div className='flex justify-between mb-2'>
                    <span>₹{item.pricePerDay} × {calculateDays()} days</span>
                    <span>₹{totalPrice}</span>
                  </div>
                  <div className='border-t pt-2 font-bold flex justify-between'>
                    <span>Total</span>
                    <span className='text-lg'>₹{totalPrice}</span>
                  </div>
                </div>
              )}

              <button
                disabled={!startDate || !endDate}
                className='btn-primary w-full disabled:opacity-50 disabled:cursor-not-allowed'
              >
                Request to Rent
              </button>

              <button className='btn-secondary w-full mt-2'>Add to Wishlist</button>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default ItemDetail;
