import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { TextInput, TextArea } from '../components/Forms';
import Button from '../components/Button';
import LoadingSpinner from '../components/LoadingSpinner';

export const Profile = () => {
  const navigate = useNavigate();
  const { user, updateProfile, isAuthenticated, loading: authLoading } = useAuth();

  const [formData, setFormData] = useState({
    name: '',
    email: '',
    phone: '',
    bio: '',
    location: '',
  });
  const [loading, setLoading] = useState(false);
  const [success, setSuccess] = useState('');
  const [error, setError] = useState('');
  const [errors, setErrors] = useState({});
  const [editing, setEditing] = useState(false);

  useEffect(() => {
    if (!isAuthenticated && !authLoading) {
      navigate('/login');
    }
  }, [isAuthenticated, authLoading, navigate]);

  useEffect(() => {
    if (user) {
      setFormData({
        name: user.name || '',
        email: user.email || '',
        phone: user.phone || '',
        bio: user.bio || '',
        location: user.location || '',
      });
    }
  }, [user]);

  const validateForm = () => {
    const newErrors = {};

    if (!formData.name) {
      newErrors.name = 'Name is required';
    } else if (formData.name.length < 2) {
      newErrors.name = 'Name must be at least 2 characters';
    }

    if (!formData.phone) {
      newErrors.phone = 'Phone number is required';
    } else if (!/^\d{10}$/.test(formData.phone.replace(/\D/g, ''))) {
      newErrors.phone = 'Phone must be 10 digits';
    }

    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const handleSubmit = async (e) => {
    e.preventDefault();

    if (!validateForm()) return;

    setLoading(true);
    setError('');
    setSuccess('');

    try {
      await updateProfile({
        name: formData.name,
        phone: formData.phone,
        bio: formData.bio,
        location: formData.location,
      });
      setSuccess('Profile updated successfully!');
      setEditing(false);
      setTimeout(() => setSuccess(''), 3000);
    } catch (err) {
      const message = err.response?.data?.message || 'Failed to update profile';
      setError(message);
    } finally {
      setLoading(false);
    }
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
        <div className='bg-white rounded-lg shadow-md p-8 mb-6'>
          <div className='flex items-center justify-between mb-6'>
            <h1 className='text-4xl font-bold text-gray-900'>My Profile</h1>
            {!editing && (
              <Button
                variant='secondary'
                onClick={() => setEditing(true)}
              >
                Edit Profile
              </Button>
            )}
          </div>

          {/* Success Message */}
          {success && (
            <div className='mb-4 p-3 bg-green-50 border border-green-200 rounded text-green-700 text-sm'>
              {success}
            </div>
          )}

          {/* Error Message */}
          {error && (
            <div className='mb-4 p-3 bg-red-50 border border-red-200 rounded text-red-700 text-sm'>
              {error}
            </div>
          )}

          {editing ? (
            // Edit Form
            <form onSubmit={handleSubmit} className='space-y-6'>
              <TextInput
                label='Full Name'
                name='name'
                value={formData.name}
                onChange={handleChange}
                error={errors.name}
                required
                disabled={loading}
              />

              <TextInput
                label='Email Address'
                type='email'
                value={formData.email}
                disabled
              />

              <TextInput
                label='Phone Number'
                name='phone'
                value={formData.phone}
                onChange={handleChange}
                error={errors.phone}
                required
                disabled={loading}
              />

              <TextInput
                label='Location'
                name='location'
                placeholder='City, State'
                value={formData.location}
                onChange={handleChange}
                disabled={loading}
              />

              <TextArea
                label='Bio'
                name='bio'
                placeholder='Tell us about yourself...'
                value={formData.bio}
                onChange={handleChange}
                rows={4}
                disabled={loading}
              />

              <div className='flex gap-3'>
                <Button
                  type='submit'
                  disabled={loading}
                >
                  {loading ? 'Saving...' : 'Save Changes'}
                </Button>
                <Button
                  type='button'
                  variant='secondary'
                  onClick={() => setEditing(false)}
                  disabled={loading}
                >
                  Cancel
                </Button>
              </div>
            </form>
          ) : (
            // View Mode
            <div className='space-y-6'>
              <div>
                <label className='text-sm font-medium text-gray-600'>Name</label>
                <p className='text-lg text-gray-900'>{formData.name}</p>
              </div>

              <div>
                <label className='text-sm font-medium text-gray-600'>Email</label>
                <p className='text-lg text-gray-900'>{formData.email}</p>
              </div>

              <div>
                <label className='text-sm font-medium text-gray-600'>Phone</label>
                <p className='text-lg text-gray-900'>{formData.phone}</p>
              </div>

              {formData.location && (
                <div>
                  <label className='text-sm font-medium text-gray-600'>Location</label>
                  <p className='text-lg text-gray-900'>{formData.location}</p>
                </div>
              )}

              {formData.bio && (
                <div>
                  <label className='text-sm font-medium text-gray-600'>Bio</label>
                  <p className='text-lg text-gray-900'>{formData.bio}</p>
                </div>
              )}
            </div>
          )}
        </div>

        {/* Stats Section */}
        <div className='grid grid-cols-1 sm:grid-cols-3 gap-6'>
          <div className='bg-white rounded-lg shadow-md p-6 text-center'>
            <div className='text-3xl font-bold text-blue-500 mb-2'>
              {user?.ratings?.averageRating?.toFixed(1) || 0}
            </div>
            <div className='text-gray-600'>Average Rating</div>
          </div>

          <div className='bg-white rounded-lg shadow-md p-6 text-center'>
            <div className='text-3xl font-bold text-green-500 mb-2'>
              {user?.bookingsAsRenter?.length || 0}
            </div>
            <div className='text-gray-600'>Rentals</div>
          </div>

          <div className='bg-white rounded-lg shadow-md p-6 text-center'>
            <div className='text-3xl font-bold text-purple-500 mb-2'>
              {user?.listings?.length || 0}
            </div>
            <div className='text-gray-600'>Listings</div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default Profile;
