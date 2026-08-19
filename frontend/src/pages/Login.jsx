import React, { useState, useEffect } from 'react';
import { Link, useNavigate, useLocation } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';

const Login = () => {
  console.log('🔑 Login component mounted');
  
  const [formData, setFormData] = useState({
    email: '',
    password: ''
  });
  const { login, isAuthenticated, error, clearError, isLoading } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();

  console.log('🔑 Auth state:', { isAuthenticated, isLoading, error });

  // Get redirect path from location state
  const from = location.state?.from?.pathname || '/';

  // Redirect if already authenticated
  useEffect(() => {
    console.log('🔑 Checking authentication, isAuthenticated:', isAuthenticated);
    if (isAuthenticated) {
      console.log('🔑 Redirecting authenticated user to:', from);
      navigate(from, { replace: true });
    }
  }, [isAuthenticated]); // Remove navigate and from dependencies

  // Clear errors on component mount
  useEffect(() => {
    clearError();
  }, []);

  const handleChange = (e) => {
    const { name, value } = e.target;
    setFormData(prev => ({
      ...prev,
      [name]: value
    }));
  };

  const validateForm = () => {
    const newErrors = {};
    
    if (!formData.email) {
      newErrors.email = 'Email is required';
    } else if (!/\S+@\S+\.\S+/.test(formData.email)) {
      newErrors.email = 'Email is invalid';
    }
    
    if (!formData.password) {
      newErrors.password = 'Password is required';
    } else if (formData.password.length < 6) {
      newErrors.password = 'Password must be at least 6 characters';
    }
    
    return newErrors;
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    
    try {
      const result = await login(formData);
      
      if (result.success) {
        // Redirect based on user role
        if (result.user.role === 'seller') {
          navigate('/seller-dashboard', { replace: true });
        } else if (result.user.role === 'buyer') {
          navigate('/buyer-dashboard', { replace: true });
        } else {
          navigate(from, { replace: true });
        }
      }
    } catch (error) {
      console.error('Login error:', error);
    }
  };

  return (
    <div className="min-h-screen bg-green-20 flex items-center justify-center p-4 sm:p-6">
      <div className="max-w-5xl w-full bg-white border border-ink/10 rounded-2xl overflow-hidden grid grid-cols-1 lg:grid-cols-2 shadow-sm">

        {/* Left brand panel */}
        <div className="hidden lg:flex relative bg-primary-500 flex-col justify-between p-12 overflow-hidden text-white">
          {/* decorative waves */}
          <svg
            className="absolute inset-x-0 bottom-0 w-full"
            viewBox="0 0 400 220"
            preserveAspectRatio="none"
            style={{ height: '55%' }}
          >
            <path d="M0,120 C80,180 180,60 400,130 L400,220 L0,220 Z" fill="rgba(241,237,226,0.08)" />
            <path d="M0,150 C100,90 220,190 400,110 L400,220 L0,220 Z" fill="rgba(241,237,226,0.12)" />
            <path d="M0,180 C120,140 260,220 400,160 L400,220 L0,220 Z" fill="#2B4128" />
          </svg>

          <Link to="/" className="relative z-10 flex items-center gap-2">
            <div className="w-7 h-7 bg-green-700 rounded-md relative">
              <span className="absolute inset-[6px] border-2 border-primary-500 rounded-sm"></span>
            </div>
            <span className="font-display text-lg font-bold">Waste-to-Resource</span>
          </Link>

          <div className="relative z-10">
            <div className="inline-flex items-center gap-2 font-mono text-xs font-semibold bg-white/10 px-3 py-1.5 rounded-full mb-6">
              <span className="w-1.5 h-1.5 rounded-full bg-white animate-pulse"></span>
              welcome back
            </div>
            <h1 className="font-display text-4xl font-bold leading-tight mb-4">
              Turn waste into<br />a resource
            </h1>
            <p className="text-primary-100 max-w-xs leading-relaxed">
              Sign in to manage your listings, track requests, and connect with buyers and sellers near you.
            </p>
          </div>

          <p className="relative z-10 font-mono text-xs text-primary-100">
            Building a circular economy, together.
          </p>
        </div>

        {/* Right form panel */}
        <div className="flex flex-col justify-center p-8 sm:p-12">
          <h2 className="font-display text-3xl font-bold text-ink mb-2">
            Login
          </h2>
          <p className="text-sm text-ink-soft mb-8">
            Welcome back — sign in to continue to your account.
          </p>

          <form className="space-y-5" onSubmit={handleSubmit}>
            {error && (
              <div className="bg-red-50 border border-red-200 text-red-600 text-sm px-4 py-3 rounded-lg">
                {error}
              </div>
            )}

            <div>
              <label htmlFor="email" className="block text-sm font-medium text-ink mb-1.5">
                Email address
              </label>
              <input
                id="email"
                name="email"
                type="email"
                autoComplete="email"
                required
                value={formData.email}
                onChange={handleChange}
                className="w-full px-4 py-3 text-sm border border-ink/15 rounded-lg bg-green-20 placeholder-ink-soft text-ink focus:outline-none focus:ring-2 focus:ring-primary-400"
                placeholder="Enter your email"
              />
            </div>

            <div>
              <label htmlFor="password" className="block text-sm font-medium text-ink mb-1.5">
                Password
              </label>
              <input
                id="password"
                name="password"
                type="password"
                autoComplete="current-password"
                required
                value={formData.password}
                onChange={handleChange}
                className="w-full px-4 py-3 text-sm border border-ink/15 rounded-lg bg-green-20 placeholder-ink-soft text-ink focus:outline-none focus:ring-2 focus:ring-primary-400"
                placeholder="Enter your password"
              />
            </div>

            <div className="flex items-center justify-between">
              <div className="flex items-center">
                <input
                  id="remember-me"
                  name="remember-me"
                  type="checkbox"
                  defaultChecked
                  className="h-4 w-4 text-primary-500 focus:ring-primary-400 border-ink/15 rounded"
                />
                <label htmlFor="remember-me" className="ml-2 text-sm text-ink-soft">
                  Remember me
                </label>
              </div>

              <a href="#" className="text-sm font-medium text-ink-soft hover:text-primary-600 italic">
                Forgot your password?
              </a>
            </div>

            <button
              type="submit"
              disabled={isLoading}
              className="w-full flex justify-center items-center gap-2 py-3.5 rounded-lg text-sm font-bold uppercase tracking-wide text-white bg-green-700 hover:bg-green-700 disabled:opacity-50 disabled:cursor-not-allowed transition-colors duration-200"
            >
              {isLoading ? (
                <>
                  <svg className="animate-spin h-4 w-4 text-white" fill="none" viewBox="0 0 24 24">
                    <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"></circle>
                    <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
                  </svg>
                  Signing in...
                </>
              ) : (
                'Login'
              )}
            </button>

            <p className="text-sm text-ink-soft pt-2">
              New user?{' '}
              <Link to="/register" className="font-semibold text-primary-600 hover:text-primary-700">
                Signup
              </Link>
            </p>
          </form>
        </div>
      </div>
    </div>
  );
};

export default Login;