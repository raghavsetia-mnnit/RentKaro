import { Link, useNavigate } from 'react-router-dom';
import { useState } from 'react';

export const Navbar = ({ user, onLogout }) => {
  const navigate = useNavigate();
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  const handleLogout = () => {
    localStorage.removeItem('token');
    localStorage.removeItem('user');
    onLogout?.();
    navigate('/login');
  };

  return (
    <nav className='bg-white shadow-md sticky top-0 z-50'>
      <div className='max-w-7xl mx-auto px-4 sm:px-6 lg:px-8'>
        <div className='flex justify-between items-center h-16'>
          {/* Logo */}
          <div className='flex items-center gap-2'>
            <Link to='/' className='flex items-center gap-2'>
              <div className='w-8 h-8 bg-blue-500 rounded-lg flex items-center justify-center'>
                <span className='text-white font-bold text-lg'>RK</span>
              </div>
              <span className='font-bold text-xl hidden sm:inline'>RentKaro</span>
            </Link>
          </div>

          {/* Desktop Navigation */}
          <div className='hidden md:flex items-center gap-6'>
            <Link to='/' className='text-gray-700 hover:text-blue-500 transition'>
              Explore
            </Link>
            {user ? (
              <>
                <Link to='/add-item' className='text-gray-700 hover:text-blue-500 transition font-medium'>
                  + Add Item
                </Link>
                <Link to='/dashboard' className='text-gray-700 hover:text-blue-500 transition'>
                  Dashboard
                </Link>
                <div className='flex items-center gap-3 border-l border-gray-200 pl-6'>
                  <Link to='/profile' className='flex items-center gap-2 hover:opacity-75 transition'>
                    {user.avatar && (
                      <img
                        src={user.avatar}
                        alt={user.name}
                        className='w-8 h-8 rounded-full'
                      />
                    )}
                    <span className='text-sm text-gray-700 hidden sm:inline'>{user.name}</span>
                  </Link>
                  <button
                    onClick={handleLogout}
                    className='btn-secondary btn-small'
                  >
                    Logout
                  </button>
                </div>
              </>
            ) : (
              <>
                <Link to='/login' className='btn-secondary btn-small'>
                  Login
                </Link>
                <Link to='/register' className='btn-primary btn-small'>
                  Register
                </Link>
              </>
            )}
          </div>

          {/* Mobile Menu Button */}
          <button
            className='md:hidden'
            onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
          >
            <svg
              className='w-6 h-6'
              fill='none'
              stroke='currentColor'
              viewBox='0 0 24 24'
            >
              <path
                strokeLinecap='round'
                strokeLinejoin='round'
                strokeWidth={2}
                d='M4 6h16M4 12h16M4 18h16'
              />
            </svg>
          </button>
        </div>

        {/* Mobile Menu */}
        {mobileMenuOpen && (
          <div className='md:hidden pb-4 flex flex-col gap-2'>
            <Link
              to='/'
              className='px-4 py-2 text-gray-700 hover:bg-gray-100 rounded'
              onClick={() => setMobileMenuOpen(false)}
            >
              Explore
            </Link>
            {user ? (
              <>
                <Link
                  to='/add-item'
                  className='px-4 py-2 text-gray-700 hover:bg-gray-100 rounded font-medium'
                  onClick={() => setMobileMenuOpen(false)}
                >
                  + Add Item
                </Link>
                <Link
                  to='/dashboard'
                  className='px-4 py-2 text-gray-700 hover:bg-gray-100 rounded'
                  onClick={() => setMobileMenuOpen(false)}
                >
                  Dashboard
                </Link>
                <Link
                  to='/profile'
                  className='px-4 py-2 text-gray-700 hover:bg-gray-100 rounded'
                  onClick={() => setMobileMenuOpen(false)}
                >
                  Profile
                </Link>
                <button
                  onClick={() => {
                    setMobileMenuOpen(false);
                    handleLogout();
                  }}
                  className='px-4 py-2 text-left text-gray-700 hover:bg-gray-100 rounded'
                >
                  Logout
                </button>
              </>
            ) : (
              <>
                <Link
                  to='/login'
                  className='px-4 py-2 text-gray-700 hover:bg-gray-100 rounded'
                  onClick={() => setMobileMenuOpen(false)}
                >
                  Login
                </Link>
                <Link
                  to='/register'
                  className='px-4 py-2 text-gray-700 hover:bg-gray-100 rounded'
                  onClick={() => setMobileMenuOpen(false)}
                >
                  Register
                </Link>
              </>
            )}
          </div>
        )}
      </div>
    </nav>
  );
};

export default Navbar;
