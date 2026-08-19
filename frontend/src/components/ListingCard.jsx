import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { Heart } from 'lucide-react';
import api from '../services/api';
import { useAuth } from '../context/AuthContext';

const ListingCard = ({ listing }) => {
  const [isFavorited, setIsFavorited] = useState(false);
  const [isLoading, setIsLoading] = useState(false);
  const { user } = useAuth();

  useEffect(() => {
    // Check if listing is already favorited
    checkFavoriteStatus();
  }, [listing._id, user]);

  const checkFavoriteStatus = async () => {
    if (!user) return;
    
    try {
      const response = await api.get(`/favorites/check/${listing._id}`);
      setIsFavorited(response.data.isFavorited);
    } catch (error) {
      console.error('Error checking favorite status:', error);
    }
  };

  const toggleFavorite = async (e) => {
    e.preventDefault();
    e.stopPropagation();
    
    if (!user) {
      alert('Please login to save listings');
      return;
    }

    setIsLoading(true);
    
    try {
      if (isFavorited) {
        // Remove from favorites
        await api.delete(`/favorites/${listing._id}`);
        setIsFavorited(false);
      } else {
        // Add to favorites
        await api.post('/favorites', { listingId: listing._id });
        setIsFavorited(true);
      }
    } catch (error) {
      console.error('Error toggling favorite:', error);
      alert('Failed to save listing. Please try again.');
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="bg-white border border-ink/10 rounded-2xl overflow-hidden hover:shadow-lg transition-shadow duration-300 relative">
      {/* Image */}
      <div className="h-44 bg-paper-soft relative">
        <img
          src={listing.imageUrl || listing.image || 'https://via.placeholder.com/400x300?text=Waste+Material'}
          alt={listing.wasteType}
          className="w-full h-full object-cover"
          onError={(e) => {
            console.log('Image failed to load:', listing.imageUrl);
            e.target.src = 'https://via.placeholder.com/400x300?text=Image+Not+Available';
          }}
        />

        {/* Heart Icon - Top Right Corner */}
        <button
          onClick={toggleFavorite}
          disabled={isLoading}
          className={`absolute top-3 right-3 p-2 rounded-full transition-all duration-200 ${
            isFavorited
              ? 'bg-green-700 text-white hover:bg-green-700'
              : 'bg-white text-ink-soft hover:text-green-700'
          } ${isLoading ? 'opacity-50 cursor-not-allowed' : 'cursor-pointer'} shadow-md`}
          title={isFavorited ? 'Remove from saved' : 'Save to favorites'}
        >
          <Heart
            className={`w-4 h-4 ${isFavorited ? 'fill-current' : ''}`}
          />
        </button>

        {/* Status Badge */}
        <div className="absolute top-3 left-3">
          <span className="font-mono text-xs font-semibold text-primary-700 bg-primary-50/95 px-2.5 py-1 rounded-full">
            {(listing.status || 'available').toLowerCase()}
          </span>
        </div>
      </div>

      {/* Content */}
      <div className="p-5">
        <div className="flex items-start justify-between gap-2 mb-1.5">
          <h3 className="text-base font-semibold text-ink leading-snug">
            {listing.title || listing.wasteType}
          </h3>
          <span className="font-mono text-xs text-mustard-text bg-mustard-tint px-2 py-1 rounded-full whitespace-nowrap">
            {listing.wasteType}
          </span>
        </div>
        <p className="text-sm text-ink-soft line-clamp-2 mb-4">
          {listing.description}
        </p>

        {/* Details */}
        <div className="flex flex-wrap gap-2 mb-4">
          {listing.weight && (
            <span className="font-mono text-xs font-semibold text-slate bg-slate-tint px-2.5 py-1 rounded-full">
              {listing.weight}
            </span>
          )}
          {(listing.price || listing.finalPrice) && (
            <span className="font-mono text-xs font-semibold text-slate bg-slate-tint px-2.5 py-1 rounded-full">
              ${listing.price || listing.finalPrice}
            </span>
          )}
        </div>

        <div className="flex items-center gap-1.5 text-xs text-ink-soft mb-4">
          <svg className="w-3.5 h-3.5 flex-shrink-0" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M17.657 16.657L13.414 20.9a1.998 1.998 0 01-2.827 0l-4.244-4.243a8 8 0 1111.314 0z" />
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 11a3 3 0 11-6 0 3 3 0 016 0z" />
          </svg>
          <span className="truncate">{listing.location}</span>
          <span className="mx-1 text-ink/20">·</span>
          <span className="font-mono flex-shrink-0">{new Date(listing.createdAt).toLocaleDateString()}</span>
        </div>

        {/* Action Button */}
        <Link
          to={`/listing/${listing._id}`}
          className="w-full bg-green-700 text-white hover:bg-green-700 text-center py-2.5 px-4 rounded-lg text-sm font-semibold transition-colors duration-200 inline-block"
        >
          View details
        </Link>
      </div>
    </div>
  );
};

export default ListingCard;