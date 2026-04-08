import { useState, useEffect } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { TextInput } from '../components/Forms';
import Button from '../components/Button';
import LoadingSpinner from '../components/LoadingSpinner';

export const Register = () => {
  const navigate = useNavigate();
  const { register, isAuthenticated, loading: authLoading, error: authError } = useAuth();

  const [formData, setFormData] = useState({
    name: '',
    email: '',
    password: '',
    confirmPassword: '',
    phone: '',
  });
  const [errors, setErrors] = useState({});
  const [loading, setLoading] = useState(false);
  const [apiError, setApiError] = useState('');

  useEffect(() => {
    if (isAuthenticated && !authLoading) {
      navigate('/dashboard');
    }
  }, [isAuthenticated, authLoading, navigate]);

  const validateForm = () => {
    const newErrors = {};

    if (!formData.name) {
      newErrors.name = 'Name is required';
    } else if (formData.name.length < 2) {
      newErrors.name = 'Name must be at least 2 characters';
    }

    if (!formData.email) {
      newErrors.email = 'Email is required';
    } else if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(formData.email)) {
      newErrors.email = 'Invalid email format';
    }

    if (!formData.password) {
      newErrors.password = 'Password is required';
    } else if (formData.password.length < 6) {
      newErrors.password = 'Password must be at least 6 characters';
    }

    if (!formData.confirmPassword) {
      newErrors.confirmPassword = 'Please confirm your password';
    } else if (formData.password !== formData.confirmPassword) {
      newErrors.confirmPassword = 'Passwords do not match';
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
    setApiError('');

    try {
      await register({
        name: formData.name,
        email: formData.email,
        password: formData.password,
        phone: formData.phone,
      });
      navigate('/dashboard');
    } catch (error) {
      const message = error.response?.data?.message || 'Registration failed. Please try again.';
      setApiError(message);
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

  return (
    <div className='min-h-screen flex items-center justify-center bg-gradient-to-br from-blue-50 to-indigo-50 px-4 py-8'>
      <div className='bg-white rounded-lg shadow-lg p-8 w-full max-w-md'>
        {/* Logo */}
        <div className='flex justify-center mb-8'>
          <div className='w-12 h-12 bg-blue-500 rounded-lg flex items-center justify-center'>
            <span className='text-white font-bold text-2xl'>RK</span>
          </div>
        </div>

        <h1 className='text-3xl font-bold text-center text-gray-900 mb-2'>Join RentKaro</h1>
        <p className='text-center text-gray-600 mb-8'>Create your account and start renting</p>

        {/* Error Messages */}
        {apiError && (
          <div className='mb-4 p-3 bg-red-50 border border-red-200 rounded text-red-700 text-sm'>
            {apiError}
          </div>
        )}

        {authError && (
          <div className='mb-4 p-3 bg-red-50 border border-red-200 rounded text-red-700 text-sm'>
            {authError}
          </div>
        )}

        <form onSubmit={handleSubmit} className='space-y-4'>
          <TextInput
            label='Full Name'
            type='text'
            name='name'
            placeholder='John Doe'
            value={formData.name}
            onChange={handleChange}
            error={errors.name}
            required
            disabled={loading}
          />

          <TextInput
            label='Email Address'
            type='email'
            name='email'
            placeholder='you@example.com'
            value={formData.email}
            onChange={handleChange}
            error={errors.email}
            required
            disabled={loading}
          />

          <TextInput
            label='Phone Number'
            type='tel'
            name='phone'
            placeholder='9876543210'
            value={formData.phone}
            onChange={handleChange}
            error={errors.phone}
            required
            disabled={loading}
          />

          <TextInput
            label='Password'
            type='password'
            name='password'
            placeholder='Create a strong password'
            value={formData.password}
            onChange={handleChange}
            error={errors.password}
            required
            disabled={loading}
          />

          <TextInput
            label='Confirm Password'
            type='password'
            name='confirmPassword'
            placeholder='Confirm your password'
            value={formData.confirmPassword}
            onChange={handleChange}
            error={errors.confirmPassword}
            required
            disabled={loading}
          />

          <Button
            type='submit'
            disabled={loading}
            className='w-full'
          >
            {loading ? 'Creating account...' : 'Register'}
          </Button>
        </form>

        {/* Login Link */}
        <div className='mt-6 pt-6 border-t border-gray-200 text-center'>
          <p className='text-gray-600 text-sm'>
            Already have an account?{' '}
            <Link to='/login' className='text-blue-500 hover:text-blue-600 font-medium'>
              Login here
            </Link>
          </p>
        </div>

        {/* Terms */}
        <div className='mt-4 text-xs text-center text-gray-500'>
          By registering, you agree to our{' '}
          <a href='#' className='text-blue-500 hover:text-blue-600'>
            Terms of Service
          </a>{' '}
          and{' '}
          <a href='#' className='text-blue-500 hover:text-blue-600'>
            Privacy Policy
          </a>
        </div>
      </div>
    </div>
  );
};

export default Register;
