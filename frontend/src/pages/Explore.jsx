import { useState, useEffect } from 'react';
import { itemService } from '../services/api';
import ItemCard from '../components/ItemCard';
import { TextInput, Select } from '../components/Forms';
import LoadingSpinner from '../components/LoadingSpinner';

const CATEGORIES = [
  { value: 'All', label: 'All Categories' },
  { value: 'Electronics', label: 'Electronics' },
  { value: 'Furniture', label: 'Furniture' },
  { value: 'Tools', label: 'Tools' },
  { value: 'Sports', label: 'Sports' },
  { value: 'Vehicles', label: 'Vehicles' },
  { value: 'Books', label: 'Books' },
  { value: 'Clothing', label: 'Clothing' },
  { value: 'Other', label: 'Other' },
];

const RADIUS_OPTIONS = [
  { value: '5', label: '5 km' },
  { value: '10', label: '10 km' },
  { value: '25', label: '25 km' },
  { value: '50', label: '50 km' },
];

export const Explore = () => {
  const [items, setItems] = useState([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);

  // Search filters
  const [longitude, setLongitude] = useState('77.2273');
  const [latitude, setLatitude] = useState('28.6139');
  const [radius, setRadius] = useState('10');
  const [category, setCategory] = useState('All');
  const [searched, setSearched] = useState(false);

  useEffect(() => {
    // Try to get user's location
    if (navigator.geolocation) {
      navigator.geolocation.getCurrentPosition(
        (position) => {
          setLongitude(position.coords.longitude.toString());
          setLatitude(position.coords.latitude.toString());
        },
        () => {
          // Default to Delhi if geo-location fails
          console.log('Using default location: Delhi');
        }
      );
    }
  }, []);

  const handleSearch = async (e) => {
    e.preventDefault();
    setLoading(true);
    setError(null);

    try {
      const params = {
        longitude,
        latitude,
        maxDistance: parseInt(radius) * 1000, // Convert km to meters
        category: category !== 'All' ? category : undefined,
      };

      const response = await itemService.searchNearby(params);
      setItems(response.data.items);
      setSearched(true);
    } catch (err) {
      setError(err.response?.data?.error || 'Failed to search items');
      setItems([]);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className='min-h-screen bg-gray-50'>
      {/* Search Bar Section */}
      <div className='bg-white shadow-md'>
        <div className='max-w-7xl mx-auto px-4 py-6'>
          <h1 className='text-3xl font-bold text-gray-900 mb-6'>Explore Rentals</h1>

          <form onSubmit={handleSearch} className='space-y-4'>
            {/* Coordinates and Radius */}
            <div className='grid grid-cols-1 md:grid-cols-4 gap-4'>
              <TextInput
                label='Longitude'
                type='number'
                step='0.0001'
                value={longitude}
                onChange={(e) => setLongitude(e.target.value)}
                placeholder='e.g., 77.2273'
              />
              <TextInput
                label='Latitude'
                type='number'
                step='0.0001'
                value={latitude}
                onChange={(e) => setLatitude(e.target.value)}
                placeholder='e.g., 28.6139'
              />
              <Select
                label='Search Radius'
                options={RADIUS_OPTIONS}
                value={radius}
                onChange={(e) => setRadius(e.target.value)}
              />
              <Select
                label='Category'
                options={CATEGORIES}
                value={category}
                onChange={(e) => setCategory(e.target.value)}
              />
            </div>

            {/* Search Button */}
            <div className='flex justify-end'>
              <button
                type='submit'
                disabled={loading}
                className='btn-primary'
              >
                {loading ? '🔍 Searching...' : '🔍 Search'}
              </button>
            </div>
          </form>
        </div>
      </div>

      {/* Results Section */}
      <div className='max-w-7xl mx-auto px-4 py-8'>
        {error && (
          <div className='bg-red-50 border border-red-200 rounded-lg p-4 mb-6'>
            <p className='text-red-800'>{error}</p>
          </div>
        )}

        {loading && <LoadingSpinner text='Searching for items...' />}

        {!loading && searched && items.length === 0 && (
          <div className='text-center py-12'>
            <p className='text-gray-500 text-lg'>No items found in your search area.</p>
          </div>
        )}

        {!loading && searched && items.length > 0 && (
          <div>
            <h2 className='text-2xl font-bold text-gray-900 mb-6'>
              Found {items.length} items
            </h2>
            <div className='grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-4'>
              {items.map((item) => (
                <ItemCard key={item._id} item={item} />
              ))}
            </div>
          </div>
        )}

        {!searched && !loading && (
          <div className='text-center py-12'>
            <p className='text-gray-500 text-lg'>Click search to find rental items near you</p>
          </div>
        )}
      </div>
    </div>
  );
};

export default Explore;
