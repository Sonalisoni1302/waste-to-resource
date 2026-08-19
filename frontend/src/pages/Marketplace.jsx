import React, { useState, useEffect } from 'react';
import Navbar from '../components/Navbar';
import Footer from '../components/Footer';
import ListingCard from '../components/ListingCard';
import { api } from '../services/api';
import { Search, Filter, Package } from 'lucide-react';

const Marketplace = () => {
  const [searchTerm, setSearchTerm] = useState('');
  const [selectedCategory, setSelectedCategory] = useState('all');
  const [sortBy, setSortBy] = useState('newest');
  const [listings, setListings] = useState([]);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState(null);

  const categories = [
    { value: 'all', label: 'All Categories' },
    { value: 'Plastic', label: 'Plastic' },
    { value: 'Paper', label: 'Paper' },
    { value: 'Metal', label: 'Metal' },
    { value: 'Glass', label: 'Glass' },
    { value: 'Construction', label: 'Construction' },
    { value: 'E-waste', label: 'E-waste' },
    { value: 'Organic', label: 'Organic' },
    { value: 'Textile', label: 'Textile' }
  ];

  const sortOptions = [
    { value: 'newest', label: 'Newest First' },
    { value: 'price-low', label: 'Price: Low to High' },
    { value: 'price-high', label: 'Price: High to Low' },
    { value: 'weight-high', label: 'Weight: High to Low' }
  ];

  useEffect(() => {
    fetchListings();
  }, []);

  const fetchListings = async () => {
    try {
      setIsLoading(true);
      console.log('🔄 Fetching listings from API...');
      
      // Add timeout to prevent hanging
      const timeoutPromise = new Promise((_, reject) => {
        setTimeout(() => reject(new Error('Request timeout')), 10000);
      });
      
      const response = await Promise.race([
        api.get('/listings'),
        timeoutPromise
      ]);
      
      console.log('✅ API Response received:', response);
      console.log('✅ Response data:', response.data);
      
      // Handle the exact response structure: {success: true, data: {listings: Array, pagination: {...}}}
      let listingsData = [];
      if (response.data && response.data.success && response.data.data && Array.isArray(response.data.data.listings)) {
        listingsData = response.data.data.listings;
        console.log('Extracted listings:', listingsData);
      } else {
        console.error('Unexpected response structure:', response.data);
        // Try alternative extraction methods
        if (response.data && Array.isArray(response.data.listings)) {
          listingsData = response.data.listings;
          console.log('Extracted listings (alternative):', listingsData);
        } else if (response.data && response.data.data && Array.isArray(response.data.data)) {
          listingsData = response.data.data;
          console.log('Extracted listings (direct):', listingsData);
        } else {
          setError('Invalid response format from server');
          return;
        }
      }
      
      // Filter only available listings for marketplace
      const availableListings = listingsData.filter(listing => listing.status === 'available');
      console.log('Available listings:', availableListings);
      setListings(availableListings);
      setError(null);
    } catch (error) {
      console.error('❌ Error fetching listings:', error);
      console.error('❌ Error details:', {
        message: error.message,
        status: error.response?.status,
        statusText: error.response?.statusText,
        data: error.response?.data
      });
      
      // Set a more descriptive error message
      if (error.message === 'Request timeout') {
        setError('Request timed out. Please check your internet connection and try again.');
      } else if (error.response?.status === 404) {
        setError('Marketplace service not found. The server may be down.');
      } else if (error.response?.status === 500) {
        setError('Server error. Please try again later.');
      } else {
        setError(`Failed to load listings: ${error.message}`);
      }
    } finally {
      setIsLoading(false);
    }
  };

  // Filter and sort listings
  const filteredListings = listings
    .filter(listing => {
      const matchesSearch = listing.title?.toLowerCase().includes(searchTerm.toLowerCase()) ||
                           listing.wasteType?.toLowerCase().includes(searchTerm.toLowerCase()) ||
                           listing.description?.toLowerCase().includes(searchTerm.toLowerCase()) ||
                           listing.location?.toLowerCase().includes(searchTerm.toLowerCase());
      const matchesCategory = selectedCategory === 'all' || 
                            listing.wasteType?.toLowerCase() === selectedCategory.toLowerCase();
      return matchesSearch && matchesCategory;
    })
    .sort((a, b) => {
      switch (sortBy) {
        case 'price-low':
          return (a.finalPrice || a.suggestedPrice || 0) - (b.finalPrice || b.suggestedPrice || 0);
        case 'price-high':
          return (b.finalPrice || b.suggestedPrice || 0) - (a.finalPrice || a.suggestedPrice || 0);
        case 'weight-high':
          return (b.weight || 0) - (a.weight || 0);
        case 'newest':
        default:
          return new Date(b.createdAt) - new Date(a.createdAt);
      }
    });

  if (isLoading) {
    return (
      <div className="min-h-screen bg-green-20 flex items-center justify-center">
        <div className="text-center">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-primary-600 mx-auto mb-4"></div>
          <p className="text-ink-soft">Loading marketplace listings...</p>
        </div>
      </div>
    );
  }

  if (error) {
    return (
      <div className="min-h-screen bg-green-20 flex items-center justify-center">
        <div className="text-center">
          <Package className="w-16 h-16 text-ink-soft mx-auto mb-4" />
          <h2 className="text-xl font-semibold text-ink mb-2">Unable to Load Listings</h2>
          <p className="text-ink-soft mb-4">{error}</p>
          <button
            onClick={fetchListings}
            className="bg-rust-500 text-white px-6 py-2.5 rounded-lg text-sm font-semibold hover:bg-rust-600 transition-colors"
          >
            Try again
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-green-20">
      <Navbar />

      {/* Hero Section */}
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pt-14 pb-10">
        <div className="inline-flex items-center gap-2 font-mono text-xs font-semibold text-primary-700 bg-primary-50 px-3 py-1.5 rounded-full mb-5">
          <span className="w-1.5 h-1.5 rounded-full bg-primary-500 animate-pulse"></span>
          marketplace
        </div>
        <h1 className="font-display text-3xl md:text-4xl font-bold text-ink mb-3">
          Materials looking for a second life
        </h1>
        <p className="text-ink-soft max-w-xl">
          Browse what other sellers have listed and find the material you need, nearby.
        </p>
      </div>

      {/* Search and Filter Section */}
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pb-10">
        <div className="bg-white border border-ink/10 rounded-2xl p-6">
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mb-5">
            {/* Search */}
            <div className="md:col-span-2 relative">
              <svg
                className="absolute left-3.5 top-1/2 -translate-y-1/2 h-4 w-4 text-ink-soft"
                fill="none"
                stroke="currentColor"
                viewBox="0 0 24 24"
              >
                <path
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  strokeWidth={2}
                  d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z"
                />
              </svg>
              <input
                type="text"
                placeholder="Search by title, waste type, description, or location..."
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                className="w-full pl-10 pr-4 py-2.5 text-sm border border-ink/15 rounded-lg bg-green-20 focus:outline-none focus:ring-2 focus:ring-primary-400"
              />
            </div>

            {/* Sort */}
            <div>
              <select
                value={sortBy}
                onChange={(e) => setSortBy(e.target.value)}
                className="w-full px-3 py-2.5 text-sm border border-ink/15 rounded-lg bg-green-20 focus:outline-none focus:ring-2 focus:ring-primary-400"
              >
                {sortOptions.map(option => (
                  <option key={option.value} value={option.value}>
                    {option.label}
                  </option>
                ))}
              </select>
            </div>
          </div>

          {/* Category Filter - pill chips */}
          <div className="flex flex-wrap gap-2 mb-5">
            {categories.map(category => (
              <button
                key={category.value}
                onClick={() => setSelectedCategory(category.value)}
                className={`px-3 py-1.5 rounded-full text-sm font-mono border transition-colors ${
                  selectedCategory === category.value
                    ? 'bg-primary-500 text-white border-primary-500'
                    : 'bg-green-20 text-ink-soft border-ink/15 hover:border-primary-400'
                }`}
              >
                {category.label.toLowerCase()}
              </button>
            ))}
          </div>

          {/* Results Count */}
          <div className="font-mono text-xs text-ink-soft border-t border-ink/10 pt-4">
            showing {filteredListings.length} of {listings.length} listings
          </div>
        </div>
      </div>

      {/* Listings Grid */}
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pb-16">
        {filteredListings.length > 0 ? (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-5">
            {filteredListings.map(listing => (
              <ListingCard key={listing._id} listing={listing} />
            ))}
          </div>
        ) : (
          <div className="bg-white border border-ink/10 rounded-2xl text-center py-16">
            <svg
              className="mx-auto h-10 w-10 text-ink-soft"
              fill="none"
              stroke="currentColor"
              viewBox="0 0 24 24"
            >
              <path
                strokeLinecap="round"
                strokeLinejoin="round"
                strokeWidth={2}
                d="M9.172 16.172a4 4 0 015.656 0M9 10h.01M15 10h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z"
              />
            </svg>
            <h3 className="mt-3 text-base font-semibold text-ink">No listings found</h3>
            <p className="mt-1 text-sm text-ink-soft">
              Try adjusting your search or filter criteria
            </p>
          </div>
        )}
      </div>

      <Footer />
    </div>
  );
};

export default Marketplace;