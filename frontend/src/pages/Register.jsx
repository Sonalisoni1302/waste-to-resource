import React, { useState, useEffect } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
 
const Register = () => {
  const [formData, setFormData] = useState({
    name: '',
    email: '',
    password: '',
    confirmPassword: '',
    role: 'buyer',
    location: '',
    phone: ''
  });
  const [isLoading, setIsLoading] = useState(false);
 
  const { register, isAuthenticated, error, clearError } = useAuth();
  const navigate = useNavigate();
 
  // Redirect if already authenticated
  useEffect(() => {
    if (isAuthenticated) {
      navigate('/', { replace: true });
    }
  }, [isAuthenticated]); // Remove navigate dependency
 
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
 
  const handleSubmit = async (e) => {
    e.preventDefault();
    
    
    if (formData.password !== formData.confirmPassword) {
      alert('Passwords do not match');
      return;
    }
 
    setIsLoading(true);
 
    try {
      const result = await register(formData);
      
      if (result.success) {
        // Redirect based on user role
        if (result.user.role === 'seller') {
          navigate('/seller-dashboard', { replace: true });
        } else if (result.user.role === 'buyer') {
          navigate('/buyer-dashboard', { replace: true });
        } else {
          navigate('/', { replace: true });
        }
      } else {
      }
    } catch (error) {
      console.error('❌ Registration error:', error);
    } finally {
      setIsLoading(false);
    }
  };
 
  return (
    <div className="h-screen bg-green-20 flex items-center justify-center p-4 sm:p-6 overflow-hidden">
      <div className="max-w-4xl w-full h-full max-h-[80vh] bg-white border border-ink/10 rounded-2xl overflow-hidden grid grid-cols-1 lg:grid-cols-2 shadow-sm">

        {/* Left brand panel — lighter green, stays fixed in place */}
        <div className="hidden lg:flex relative bg-gradient-to-br from-primary-200 via-primary-300 to-primary-400 flex-col justify-between p-12 overflow-hidden text-ink h-full">
          {/* decorative waves */}
          <svg
            className="absolute inset-x-0 bottom-0 w-full"
            viewBox="0 0 400 220"
            preserveAspectRatio="none"
            style={{ height: '50%' }}
          >
            <path d="M0,120 C80,180 180,60 400,130 L400,220 L0,220 Z" fill="rgba(255,255,255,0.25)" />
            <path d="M0,150 C100,90 220,190 400,110 L400,220 L0,220 Z" fill="rgba(255,255,255,0.18)" />
            <path d="M0,180 C120,140 260,220 400,160 L400,220 L0,220 Z" fill="#5A8748" fillOpacity="0.55" />
          </svg>

          <Link to="/" className="relative z-10 flex items-center gap-2">
            <div className="w-7 h-7 bg-green-700 rounded-md relative">
              <span className="absolute inset-[6px] border-2 border-primary-200 rounded-sm"></span>
            </div>
            <span className="font-display text-lg font-bold text-primary-800">Waste-to-Resource</span>
          </Link>

          <div className="relative z-10">
            <div className="inline-flex items-center gap-2 font-mono text-xs font-semibold text-primary-800 bg-white/50 px-3 py-1.5 rounded-full mb-6">
              <span className="w-1.5 h-1.5 rounded-full bg-primary-700 animate-pulse"></span>
              join the circular economy
            </div>
            <h1 className="font-display text-4xl font-bold leading-tight mb-4 text-primary-800">
              Create your<br />account
            </h1>
            <p className="text-primary-800/80 max-w-xs leading-relaxed">
              List what you no longer need or find materials nearby — start turning waste into a resource today.
            </p>
          </div>

          <p className="relative z-10 font-mono text-xs text-primary-800/70">
            Building a circular economy, together.
          </p>
        </div>

        {/* Right form panel — scrolls internally, card height stays fixed */}
        <div className="h-full overflow-y-auto p-8 sm:p-12">
          <h2 className="font-display text-3xl font-bold text-ink mb-2">
            Sign up
          </h2>
          <p className="text-sm text-ink-soft mb-8">
            Or{' '}
            <Link to="/login" className="font-semibold text-primary-600 hover:text-primary-700">
              sign in to your existing account
            </Link>
          </p>

          <form className="space-y-5" onSubmit={handleSubmit}>
            {error && (
              <div className="bg-red-50 border border-red-200 text-red-600 text-sm px-4 py-3 rounded-lg">
                {error}
              </div>
            )}

            <div>
              <label htmlFor="name" className="block text-sm font-medium text-ink mb-1.5">
                Full name
              </label>
              <input
                id="name"
                name="name"
                type="text"
                required
                value={formData.name}
                onChange={handleChange}
                className="w-full px-4 py-3 text-sm border border-ink/15 rounded-lg bg-green-20 placeholder-ink-soft text-ink focus:outline-none focus:ring-2 focus:ring-primary-400"
                placeholder="Enter your full name"
              />
            </div>

            <div>
              <label htmlFor="email" className="block text-sm font-medium text-ink mb-1.5">
                Email address
              </label>
              <input
                id="email"
                name="email"
                type="email"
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
                required
                value={formData.password}
                onChange={handleChange}
                className="w-full px-4 py-3 text-sm border border-ink/15 rounded-lg bg-green-20 placeholder-ink-soft text-ink focus:outline-none focus:ring-2 focus:ring-primary-400"
                placeholder="Create a password"
              />
              <p className="mt-1.5 text-xs text-ink-soft">
                At least 6 characters, with one uppercase letter, one lowercase letter, and one number.
              </p>
            </div>

            <div>
              <label htmlFor="confirmPassword" className="block text-sm font-medium text-ink mb-1.5">
                Confirm password
              </label>
              <input
                id="confirmPassword"
                name="confirmPassword"
                type="password"
                required
                value={formData.confirmPassword}
                onChange={handleChange}
                className="w-full px-4 py-3 text-sm border border-ink/15 rounded-lg bg-green-20 placeholder-ink-soft text-ink focus:outline-none focus:ring-2 focus:ring-primary-400"
                placeholder="Confirm your password"
              />
            </div>

            <div>
              <label htmlFor="location" className="block text-sm font-medium text-ink mb-1.5">
                Location
              </label>
              <input
                id="location"
                name="location"
                type="text"
                required
                minLength={3}
                maxLength={100}
                value={formData.location}
                onChange={handleChange}
                className="w-full px-4 py-3 text-sm border border-ink/15 rounded-lg bg-green-20 placeholder-ink-soft text-ink focus:outline-none focus:ring-2 focus:ring-primary-400"
                placeholder="City, State"
              />
            </div>

            <div>
              <label htmlFor="phone" className="block text-sm font-medium text-ink mb-1.5">
                Phone <span className="text-ink-soft font-normal">(optional)</span>
              </label>
              <input
                id="phone"
                name="phone"
                type="tel"
                value={formData.phone}
                onChange={handleChange}
                className="w-full px-4 py-3 text-sm border border-ink/15 rounded-lg bg-green-20 placeholder-ink-soft text-ink focus:outline-none focus:ring-2 focus:ring-primary-400"
                placeholder="+1 555 000 0000"
              />
            </div>

            <div>
              <label className="block text-sm font-medium text-ink mb-2">
                I want to
              </label>
              <div className="flex gap-2">
                <button
                  type="button"
                  onClick={() => setFormData(prev => ({ ...prev, role: 'buyer' }))}
                  className={`flex-1 px-4 py-2.5 rounded-lg text-sm font-mono border transition-colors ${
                    formData.role === 'buyer'
                      ? 'bg-green-700 text-white border-green-700'
                      : 'bg-green-20 text-ink-soft border-ink/15 hover:border-primary-400'
                  }`}
                >
                  buy materials
                </button>
                <button
                  type="button"
                  onClick={() => setFormData(prev => ({ ...prev, role: 'seller' }))}
                  className={`flex-1 px-4 py-2.5 rounded-lg text-sm font-mono border transition-colors ${
                    formData.role === 'seller'
                      ? 'bg-green-700 text-white border-green-700'
                      : 'bg-green-20 text-ink-soft border-ink/15 hover:border-primary-400'
                  }`}
                >
                  sell materials
                </button>
              </div>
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
                  Creating account...
                </>
              ) : (
                'Signup'
              )}
            </button>
          </form>
        </div>
      </div>
    </div>
  );
};

export default Register;