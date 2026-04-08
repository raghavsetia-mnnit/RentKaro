import { useState, useEffect } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { TextInput } from '../components/Forms';
import Button from '../components/Button';
import LoadingSpinner from '../components/LoadingSpinner';

export const Login = () => {
  const navigate = useNavigate();
  const { login, isAuthenticated, loading: authLoading, error: authError } = useAuth();

  const [formData, setFormData] = useState({
    email: '',
    password: '',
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

    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const handleSubmit = async (e) => {
    e.preventDefault();

    if (!validateForm()) return;

    setLoading(true);
    setApiError('');

    try {
      await login(formData.email, formData.password);
      navigate('/dashboard');
    } catch (error) {
      const message = error.response?.data?.message || 'Login failed. Please try again.';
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
    <div className='min-h-screen flex items-center justify-center bg-gradient-to-br from-blue-50 to-indigo-50 px-4'>
      <div className='bg-white rounded-lg shadow-lg p-8 w-full max-w-md'>
        {/* Logo */}
        <div className='flex justify-center mb-8'>
          <div className='w-12 h-12 bg-blue-500 rounded-lg flex items-center justify-center'>
            <span className='text-white font-bold text-2xl'>RK</span>
          </div>
        </div>

        <h1 className='text-3xl font-bold text-center text-gray-900 mb-2'>Login</h1>
        <p className='text-center text-gray-600 mb-8'>Welcome back to RentKaro</p>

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
            label='Password'
            type='password'
            name='password'
            placeholder='Enter your password'
            value={formData.password}
            onChange={handleChange}
            error={errors.password}
            required
            disabled={loading}
          />

          <Button
            type='submit'
            disabled={loading}
            className='w-full'
          >
            {loading ? 'Logging in...' : 'Login'}
          </Button>
        </form>

        {/* Forgot Password Link */}
        <div className='mt-4 text-center'>
          <a href='#' className='text-sm text-blue-500 hover:text-blue-600'>
            Forgot password?
          </a>
        </div>

        {/* Sign Up Link */}
        <div className='mt-6 pt-6 border-t border-gray-200 text-center'>
          <p className='text-gray-600 text-sm'>
            Don't have an account?{' '}
            <Link to='/register' className='text-blue-500 hover:text-blue-600 font-medium'>
              Register here
            </Link>
          </p>
        </div>

        {/* Demo Credentials */}
        <div className='mt-6 p-4 bg-blue-50 rounded-lg border border-blue-200'>
          <p className='text-xs font-semibold text-blue-800 mb-2'>Demo Credentials</p>
          <p className='text-xs text-blue-700'>Email: demo@example.com</p>
          <p className='text-xs text-blue-700'>Password: demo123456</p>
        </div>
      </div>
    </div>
  );
};

export default Login;
