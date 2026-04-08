import { useState, useEffect } from 'react';
import { itemService } from '../services/api';
import { bookingService } from '../services/bookingService';
import { useAuth } from '../context/AuthContext';
import LoadingSpinner from '../components/LoadingSpinner';
import Button from '../components/Button';

const Dashboard = () => {
  const { user } = useAuth();
  const [activeTab, setActiveTab] = useState('my-rentals');
  const [listings, setListings] = useState([]);
  const [rentals, setRentals] = useState([]);
  const [requests, setRequests] = useState([]);
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    if (!user) return;
    loadDashboardData();
  }, [user]);

  const loadDashboardData = async () => {
    setLoading(true);
    try {
      // Load listings
      const listingsResponse = await itemService.getItemsByOwner(user.id);
      setListings(listingsResponse.data);

      // Load rentals (renter bookings)
      const rentalsResponse = await bookingService.getUserBookings('renter');
      setRentals(rentalsResponse.data);

      // Load booking requests (owner bookings)
      const requestsResponse = await bookingService.getBookingRequests();
      setRequests(requestsResponse.data);
    } catch (error) {
      console.error('Failed to load dashboard data:', error);
    } finally {
      setLoading(false);
    }
  };

  const handleBookingAction = async (bookingId, status) => {
    try {
      await bookingService.updateBookingStatus(bookingId, status);
      loadDashboardData();
    } catch (error) {
      console.error('Failed to update booking:', error);
    }
  };

  return (
    <div className='min-h-screen bg-gray-50 py-8'>
      <div className='max-w-6xl mx-auto px-4'>
        <h1 className='text-3xl font-bold text-gray-900 mb-8'>Dashboard</h1>

        {/* Tabs */}
        <div className='bg-white rounded-lg shadow-md mb-6 overflow-hidden'>
          <div className='flex border-b border-gray-200'>
            {[
              { id: 'my-rentals', label: 'My Rentals' },
              { id: 'my-listings', label: 'My Listings' },
              { id: 'booking-requests', label: 'Booking Requests' },
            ].map((tab) => (
              <button
                key={tab.id}
                onClick={() => setActiveTab(tab.id)}
                className={`flex-1 px-4 py-4 font-medium border-b-2 transition-colors ${
                  activeTab === tab.id
                    ? 'border-blue-500 text-blue-600'
                    : 'border-transparent text-gray-600 hover:text-gray-900'
                }`}
              >
                {tab.label}
              </button>
            ))}
          </div>

          {/* Tab Content */}
          <div className='p-6'>
            {loading ? (
              <LoadingSpinner text='Loading...' />
            ) : activeTab === 'my-rentals' ? (
              <MyRentals rentals={rentals} onAction={handleBookingAction} />
            ) : activeTab === 'my-listings' ? (
              <MyListings listings={listings} />
            ) : (
              <BookingRequests requests={requests} onAction={handleBookingAction} />
            )}
          </div>
        </div>
      </div>
    </div>
  );
};

const MyRentals = ({ rentals, onAction }) => {
  if (rentals.length === 0) {
    return <p className='text-gray-500'>You haven&rsquo;t rented anything yet.</p>;
  }

  return (
    <div className='space-y-4'>
      {rentals.map((booking) => (
        <div
          key={booking._id}
          className='border border-gray-200 rounded-lg p-4 hover:shadow-md transition'
        >
          <div className='grid grid-cols-1 md:grid-cols-4 gap-4'>
            <div>
              <p className='text-sm text-gray-600'>Item</p>
              <p className='font-semibold'>{booking.item?.title}</p>
            </div>
            <div>
              <p className='text-sm text-gray-600'>Dates</p>
              <p className='text-sm'>
                {new Date(booking.startDate).toLocaleDateString()} -{' '}
                {new Date(booking.endDate).toLocaleDateString()}
              </p>
            </div>
            <div>
              <p className='text-sm text-gray-600'>Status</p>
              <span
                className={`inline-block px-3 py-1 rounded-full text-sm font-medium ${
                  booking.status === 'Accepted'
                    ? 'bg-green-100 text-green-800'
                    : booking.status === 'Pending'
                    ? 'bg-yellow-100 text-yellow-800'
                    : 'bg-red-100 text-red-800'
                }`}
              >
                {booking.status}
              </span>
            </div>
            <div>
              <p className='text-sm text-gray-600'>Total: ₹{booking.totalPrice}</p>
            </div>
          </div>
        </div>
      ))}
    </div>
  );
};

const MyListings = ({ listings }) => {
  if (listings.length === 0) {
    return (
      <div className='text-center py-8'>
        <p className='text-gray-500 mb-4'>You haven&rsquo;t created any listings yet.</p>
        <Button>Create New Listing</Button>
      </div>
    );
  }

  return (
    <div className='grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4'>
      {listings.map((item) => (
        <div key={item._id} className='border border-gray-200 rounded-lg p-4'>
          <h3 className='font-semibold text-gray-900 mb-2'>{item.title}</h3>
          <p className='text-sm text-gray-600 mb-2'>₹{item.pricePerDay}/day</p>
          <p className='text-xs text-gray-500'>
            {item.images?.length || 0} photos • {item.views} views
          </p>
        </div>
      ))}
    </div>
  );
};

const BookingRequests = ({ requests, onAction }) => {
  if (requests.length === 0) {
    return <p className='text-gray-500'>No pending booking requests.</p>;
  }

  return (
    <div className='space-y-4'>
      {requests.map((booking) => (
        <div
          key={booking._id}
          className='border border-gray-200 rounded-lg p-4 hover:shadow-md transition'
        >
          <div className='grid grid-cols-1 md:grid-cols-5 gap-4 items-center'>
            <div>
              <p className='text-sm text-gray-600'>Renter</p>
              <p className='font-semibold'>{booking.renter?.name}</p>
            </div>
            <div>
              <p className='text-sm text-gray-600'>Item</p>
              <p className='text-sm'>{booking.item?.title}</p>
            </div>
            <div>
              <p className='text-sm text-gray-600'>Dates</p>
              <p className='text-xs'>
                {new Date(booking.startDate).toLocaleDateString()} -{' '}
                {new Date(booking.endDate).toLocaleDateString()}
              </p>
            </div>
            <div>
              <p className='text-sm text-gray-600'>Price</p>
              <p className='font-semibold'>₹{booking.totalPrice}</p>
            </div>
            <div className='flex gap-2'>
              <button
                onClick={() => onAction(booking._id, 'Accepted')}
                className='btn-primary btn-small'
              >
                Accept
              </button>
              <button
                onClick={() => onAction(booking._id, 'Rejected')}
                className='btn-secondary btn-small'
              >
                Reject
              </button>
            </div>
          </div>
        </div>
      ))}
    </div>
  );
};

export default Dashboard;
