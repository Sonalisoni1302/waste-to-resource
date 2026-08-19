import React, { useState, useEffect, useRef } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import NotificationBell from './NotificationBell';

const Navbar = () => {
  const [isMenuOpen, setIsMenuOpen] = useState(false);
  const [isProfileMenuOpen, setIsProfileMenuOpen] = useState(false);
  const navigate = useNavigate();
  const { isAuthenticated, user, logout } = useAuth();
  const profileMenuRef = useRef(null);

  const handleNavClick = (path) => {
    setIsMenuOpen(false);
    setIsProfileMenuOpen(false); // Close profile menu on navigation
    navigate(path);
  };

  const handleLogout = async () => {
    try {
      await logout();
      navigate('/');
    } catch (error) {
      console.error('Logout error:', error);
    }
  };

  const handleProfileMenuClick = (action) => {
    setIsProfileMenuOpen(false);
    switch (action) {
      case 'dashboard':
        navigate(user?.role === 'seller' ? '/seller-dashboard' : '/buyer-dashboard');
        break;
      case 'settings':
        navigate('/settings');
        break;
      case 'logout':
        handleLogout();
        break;
      default:
        break;
    }
  };

  // Close profile dropdown when clicking outside
  useEffect(() => {
    const handleClickOutside = (event) => {
      if (profileMenuRef.current && !profileMenuRef.current.contains(event.target)) {
        setIsProfileMenuOpen(false);
      }
    };

    document.addEventListener('mousedown', handleClickOutside);
    return () => {
      document.removeEventListener('mousedown', handleClickOutside);
    };
  }, []);

  return (
    <nav className="bg-paper/95 backdrop-blur border-b border-ink/10 sticky top-0 z-50">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex justify-between h-16 items-center">
          <div className="flex items-center">
            <Link to="/" className="flex-shrink-0 flex items-center">
              <div className="flex items-center space-x-2">
                <div className="w-6 h-6 bg-primary-500 rounded-md relative">
                  <span className="absolute inset-[6px] border-2 border-paper rounded-sm"></span>
                </div>
                <span className="font-display text-lg font-bold text-ink">Waste-to-Resource</span>
              </div>
            </Link>
          </div>

          {/* Desktop Navigation */}
          <div className="hidden md:flex items-center space-x-8">
            <Link
              to="/"
              className="text-ink-soft hover:text-primary-600 px-3 py-2 text-sm font-medium transition-colors duration-200"
            >
              Home
            </Link>
            <Link
              to="/report-waste"
              className="text-ink-soft hover:text-primary-600 px-3 py-2 text-sm font-medium transition-colors duration-200"
            >
              Report waste
            </Link>
            <Link
              to="/centers"
              className="text-ink-soft hover:text-primary-600 px-3 py-2 text-sm font-medium transition-colors duration-200"
            >
              Find centers
            </Link>
            <Link
              to="/marketplace"
              className="text-ink-soft hover:text-primary-600 px-3 py-2 text-sm font-medium transition-colors duration-200"
            >
              Marketplace
            </Link>
            <Link
              to="/about"
              className="text-ink-soft hover:text-primary-600 px-3 py-2 text-sm font-medium transition-colors duration-200"
            >
              About
            </Link>
          </div>

          {/* Desktop Auth Buttons */}
          <div className="hidden md:flex items-center space-x-4">
            {isAuthenticated ? (
              <div className="relative flex items-center space-x-3" ref={profileMenuRef}>
                {/* Notification Bell */}
                <NotificationBell />

                <button
                  onClick={() => setIsProfileMenuOpen(!isProfileMenuOpen)}
                  className="flex items-center space-x-2 text-sm font-medium text-ink-soft hover:text-primary-600 transition-colors duration-200 focus:outline-none focus:ring-2 focus:ring-primary-400 rounded-md px-2 py-1"
                >
                  <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M16 7a4 4 0 11-8 0 4 4 0 018 0zM12 14a7 7 0 00-7 7h14a7 7 0 00-7-7z" />
                  </svg>
                  <span>{user?.name || 'User'}</span>
                  <svg
                    className={`w-4 h-4 transition-transform duration-200 ${isProfileMenuOpen ? 'rotate-180' : ''}`}
                    fill="none"
                    stroke="currentColor"
                    viewBox="0 0 24 24"
                  >
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 9l-7 7-7-7" />
                  </svg>
                </button>

                {/* Profile Dropdown */}
                {isProfileMenuOpen && (
                  <div className="absolute right-0 top-10 mt-2 w-48 bg-white rounded-xl shadow-lg py-1 z-50 border border-ink/10">
                    <div className="px-4 py-2 border-b border-ink/10">
                      <p className="text-sm font-medium text-ink">{user?.name || 'User'}</p>
                      <p className="text-xs font-mono text-ink-soft">{user?.role === 'seller' ? 'seller' : 'buyer'}</p>
                    </div>
                    <button
                      onClick={() => handleProfileMenuClick('dashboard')}
                      className="block w-full text-left px-4 py-2 text-sm text-ink-soft hover:bg-primary-50 hover:text-primary-700 transition-colors duration-200"
                    >
                      Dashboard
                    </button>
                    <button
                      onClick={() => handleProfileMenuClick('settings')}
                      className="block w-full text-left px-4 py-2 text-sm text-ink-soft hover:bg-primary-50 hover:text-primary-700 transition-colors duration-200"
                    >
                      Settings
                    </button>
                    <div className="border-t border-ink/10 mt-1">
                      <button
                        onClick={() => handleProfileMenuClick('logout')}
                        className="block w-full text-left px-4 py-2 text-sm text-green-700 hover:bg-rust-50 transition-colors duration-200"
                      >
                        Logout
                      </button>
                    </div>
                  </div>
                )}
              </div>
            ) : (
              <>
                <button
                  onClick={() => handleNavClick('/login')}
                  className="text-primary-600 hover:text-primary-700 px-4 py-2 rounded-lg text-sm font-semibold border border-primary-500 hover:bg-primary-50 transition-colors duration-200"
                >
                  Login
                </button>
                <button
                  onClick={() => handleNavClick('/register')}
                  className="bg-green-700 text-white hover:bg-rust-600 px-4 py-2 rounded-lg text-sm font-semibold transition-colors duration-200"
                >
                  Signup
                </button>
              </>
            )}
          </div>

          {/* Mobile menu button */}
          <div className="md:hidden flex items-center">
            <button
              onClick={() => setIsMenuOpen(!isMenuOpen)}
              className="text-ink hover:text-primary-600 p-2 rounded-md"
            >
              <svg className="h-6 w-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                {isMenuOpen ? (
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
                ) : (
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 6h16M4 12h16M4 18h16" />
                )}
              </svg>
            </button>
          </div>
        </div>

        {/* Mobile Navigation */}
        {isMenuOpen && (
          <div className="md:hidden border-t border-ink/10">
            <div className="px-2 pt-2 pb-3 space-y-1 sm:px-3">
              <Link
                to="/"
                className="text-ink-soft hover:text-primary-600 block px-3 py-2 rounded-md text-base font-medium"
                onClick={() => setIsMenuOpen(false)}
              >
                Home
              </Link>
              <Link
                to="/report-waste"
                className="text-ink-soft hover:text-primary-600 block px-3 py-2 rounded-md text-base font-medium"
                onClick={() => setIsMenuOpen(false)}
              >
                Report waste
              </Link>
              <Link
                to="/centers"
                className="text-ink-soft hover:text-primary-600 block px-3 py-2 rounded-md text-base font-medium"
                onClick={() => setIsMenuOpen(false)}
              >
                Find centers
              </Link>
              <Link
                to="/marketplace"
                className="text-ink-soft hover:text-primary-600 block px-3 py-2 rounded-md text-base font-medium"
                onClick={() => setIsMenuOpen(false)}
              >
                Marketplace
              </Link>
              <Link
                to="/about"
                className="text-ink-soft hover:text-primary-600 block px-3 py-2 rounded-md text-base font-medium"
                onClick={() => setIsMenuOpen(false)}
              >
                About
              </Link>
              <div className="pt-4 pb-3 border-t border-ink/10">
                {isAuthenticated ? (
                  <>
                    <div className="px-3 py-2">
                      <div className="flex items-center justify-between">
                        <div className="flex items-center space-x-3">
                          <svg className="w-6 h-6 text-ink-soft" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M16 7a4 4 0 11-8 0 4 4 0 018 0zM12 14a7 7 0 00-7 7h14a7 7 0 00-7-7z" />
                          </svg>
                          <div>
                            <div className="text-base font-medium text-ink">
                              {user?.name || 'User'}
                            </div>
                            <div className="text-sm font-mono text-ink-soft">
                              {user?.role === 'seller' ? 'seller' : 'buyer'}
                            </div>
                          </div>
                        </div>
                        <button
                          onClick={() => setIsProfileMenuOpen(!isProfileMenuOpen)}
                          className="text-ink-soft hover:text-ink"
                        >
                          <svg
                            className={`w-4 h-4 transition-transform duration-200 ${isProfileMenuOpen ? 'rotate-180' : ''}`}
                            fill="none"
                            stroke="currentColor"
                            viewBox="0 0 24 24"
                          >
                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 9l-7 7-7-7" />
                          </svg>
                        </button>
                      </div>
                    </div>

                    {/* Mobile Profile Dropdown */}
                    {isProfileMenuOpen && (
                      <div className="mt-2 space-y-1">
                        <button
                          onClick={() => {
                            handleProfileMenuClick('dashboard');
                            setIsMenuOpen(false);
                          }}
                          className="block w-full text-left px-3 py-2 text-base font-medium text-primary-600 hover:bg-primary-50 rounded-md"
                        >
                          Dashboard
                        </button>
                        <button
                          onClick={() => {
                            handleProfileMenuClick('settings');
                            setIsMenuOpen(false);
                          }}
                          className="block w-full text-left px-3 py-2 text-base font-medium text-ink-soft hover:bg-paper-soft rounded-md"
                        >
                          Settings
                        </button>
                        <button
                          onClick={() => {
                            handleProfileMenuClick('logout');
                            setIsMenuOpen(false);
                          }}
                          className="block w-full text-left px-3 py-2 text-base font-medium text-green-700 hover:bg-rust-50 rounded-md"
                        >
                          Logout
                        </button>
                      </div>
                    )}
                  </>
                ) : (
                  <>
                    <button
                      onClick={() => {
                        handleNavClick('/login');
                        setIsMenuOpen(false);
                      }}
                      className="text-primary-600 hover:text-primary-700 block px-3 py-2 rounded-md text-base font-medium w-full text-left"
                    >
                      Login
                    </button>
                    <button
                      onClick={() => {
                        handleNavClick('/register');
                        setIsMenuOpen(false);
                      }}
                      className="bg-green-700 text-white hover:bg-rust-600 block px-3 py-2 rounded-md text-base font-medium w-full text-left mt-2"
                    >
                      Signup
                    </button>
                  </>
                )}
              </div>
            </div>
          </div>
        )}
      </div>
    </nav>
  );
};

export default Navbar;