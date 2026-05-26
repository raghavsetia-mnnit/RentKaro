import React from 'react';
import { Link } from 'react-router';
import { useApp } from '../context/AppContext';
import { Search, Menu, X, Plus } from 'lucide-react';
import { Button } from './ui/Button';
import { motion, AnimatePresence } from 'motion/react';

export function Header() {
  const { currentUser, logout } = useApp();
  const [mobileMenuOpen, setMobileMenuOpen] = React.useState(false);

  return (
    <header className="sticky top-0 z-50 bg-background/95 backdrop-blur border-b border-border">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex items-center justify-between h-16">
          <Link to="/" className="flex items-center gap-2">
            <div className="w-10 h-10 bg-primary rounded-lg flex items-center justify-center">
              <span className="text-primary-foreground text-xl">R</span>
            </div>
            <span className="text-xl">RentKaro</span>
          </Link>

          <nav className="hidden md:flex items-center gap-6">
            {currentUser ? (
              <>
                <Link to="/" className="hover:text-primary transition-colors">
                  Explore
                </Link>
                <Link to="/dashboard" className="hover:text-primary transition-colors">
                  Dashboard
                </Link>
                <Link to="/chat" className="hover:text-primary transition-colors">
                  Messages
                </Link>
                <Link to={`/profile/${currentUser._id}`} className="hover:text-primary transition-colors">
                  Profile
                </Link>
                <Link to="/add-item">
                  <Button size="sm" className="gap-2">
                    <Plus className="w-4 h-4" />
                    List Item
                  </Button>
                </Link>
                <button
                  onClick={logout}
                  className="text-muted-foreground hover:text-foreground transition-colors"
                >
                  Logout
                </button>
              </>
            ) : (
              <>
                <Link to="/login">
                  <Button variant="ghost" size="sm">
                    Login
                  </Button>
                </Link>
                <Link to="/signup">
                  <Button size="sm">Sign Up</Button>
                </Link>
              </>
            )}
          </nav>

          <button
            className="md:hidden"
            onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
          >
            {mobileMenuOpen ? <X className="w-6 h-6" /> : <Menu className="w-6 h-6" />}
          </button>
        </div>
      </div>

      <AnimatePresence>
        {mobileMenuOpen && (
          <motion.div
            initial={{ opacity: 0, height: 0 }}
            animate={{ opacity: 1, height: 'auto' }}
            exit={{ opacity: 0, height: 0 }}
            className="md:hidden border-t border-border"
          >
            <nav className="px-4 py-4 space-y-3">
              {currentUser ? (
                <>
                  <Link to="/" className="block py-2 hover:text-primary transition-colors">
                    Explore
                  </Link>
                  <Link to="/dashboard" className="block py-2 hover:text-primary transition-colors">
                    Dashboard
                  </Link>
                  <Link to="/chat" className="block py-2 hover:text-primary transition-colors">
                    Messages
                  </Link>
                  <Link to={`/profile/${currentUser._id}`} className="block py-2 hover:text-primary transition-colors">
                    Profile
                  </Link>
                  <Link to="/add-item" className="block">
                    <Button size="sm" className="w-full gap-2">
                      <Plus className="w-4 h-4" />
                      List Item
                    </Button>
                  </Link>
                  <button
                    onClick={logout}
                    className="block w-full text-left py-2 text-muted-foreground hover:text-foreground transition-colors"
                  >
                    Logout
                  </button>
                </>
              ) : (
                <>
                  <Link to="/login" className="block">
                    <Button variant="ghost" size="sm" className="w-full">
                      Login
                    </Button>
                  </Link>
                  <Link to="/signup" className="block">
                    <Button size="sm" className="w-full">
                      Sign Up
                    </Button>
                  </Link>
                </>
              )}
            </nav>
          </motion.div>
        )}
      </AnimatePresence>
    </header>
  );
}
