import React, { useState } from 'react';
import { MessageSquare, Send, X, Loader2 } from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import api from '../services/api';

const RequestButton = ({ listingId, listingTitle, sellerId, className = '' }) => {
  const { user } = useAuth();
  const [showModal, setShowModal] = useState(false);
  const [message, setMessage] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const [isRequested, setIsRequested] = useState(false);
  const [error, setError] = useState('');

  // Check if user is logged in and is not the seller
  const canRequest = user && user.role === 'buyer' && user.id !== sellerId;

  const handleSubmit = async (e) => {
    e.preventDefault();
    
    if (!canRequest) return;

    setIsLoading(true);
    setError('');

    try {
      console.log('🔍 Sending request for listing:', listingId);
      console.log('📋 Message:', message);

      const response = await api.post('/requests', {
        listingId,
        message: message.trim()
      });

      if (response.data.success) {
        console.log('✅ Request sent successfully:', response.data.data);
        setIsRequested(true);
        setShowModal(false);
        setMessage('');
        
        // Show success message
        alert('Request sent successfully! You can track it in "My Orders" section.');
      } else {
        setError(response.data.message || 'Failed to send request');
      }
    } catch (error) {
      console.error('❌ Error sending request:', error);
      setError(error.response?.data?.message || 'Failed to send request. Please try again.');
    } finally {
      setIsLoading(false);
    }
  };

  const handleOpenModal = () => {
    if (!canRequest) return;
    setShowModal(true);
    setError('');
  };

  const handleCloseModal = () => {
    setShowModal(false);
    setMessage('');
    setError('');
  };

  // Don't render if user is not a buyer or is the seller
  if (!canRequest) {
    return null;
  }

  return (
    <>
      {/* Request Button */}
      <button
        onClick={handleOpenModal}
        disabled={isRequested}
        className={`inline-flex items-center gap-2 px-4 py-2.5 rounded-lg text-sm font-semibold transition-colors duration-200 ${
          isRequested
            ? 'bg-green-20-soft text-ink-soft cursor-not-allowed'
            : 'bg-green-700 text-white hover:bg-green-700'
        } ${className}`}
      >
        {isRequested ? (
          <>
            <Send className="w-4 h-4" />
            Request Sent
          </>
        ) : (
          <>
            <MessageSquare className="w-4 h-4" />
            Request to Buy
          </>
        )}
      </button>

      {/* Request Modal */}
      {showModal && (
        <div className="fixed inset-0 z-50 overflow-y-auto">
          <div className="flex items-center justify-center min-h-screen px-4">
            {/* Backdrop */}
            <div
              className="fixed inset-0 bg-ink/30"
              onClick={handleCloseModal}
            ></div>

            {/* Modal */}
            <div className="relative bg-white rounded-2xl border border-ink/10 max-w-md w-full p-6">
              {/* Header */}
              <div className="flex items-center justify-between mb-5">
                <h3 className="font-display text-lg font-bold text-ink">
                  Request to buy
                </h3>
                <button
                  onClick={handleCloseModal}
                  className="text-ink-soft hover:text-ink transition-colors"
                >
                  <X className="w-5 h-5" />
                </button>
              </div>

              {/* Listing Info */}
              <div className="mb-5 p-3.5 bg-green-20 rounded-lg border border-ink/10">
                <p className="text-sm font-semibold text-ink">{listingTitle}</p>
                <p className="font-mono text-xs text-ink-soft mt-1">id: {listingId}</p>
              </div>

              {/* Form */}
              <form onSubmit={handleSubmit}>
                {/* Message Input */}
                <div className="mb-4">
                  <label htmlFor="message" className="block text-sm font-medium text-ink mb-1.5">
                    Message <span className="text-ink-soft font-normal">(optional)</span>
                  </label>
                  <textarea
                    id="message"
                    value={message}
                    onChange={(e) => setMessage(e.target.value)}
                    placeholder="Add a message to the seller (e.g., questions about the product, delivery preferences, etc.)"
                    className="w-full px-4 py-3 text-sm border border-ink/15 rounded-lg bg-green-20 placeholder-ink-soft text-ink focus:outline-none focus:ring-2 focus:ring-primary-400 resize-none"
                    rows="4"
                    maxLength="500"
                  />
                  <p className="font-mono text-xs text-ink-soft mt-1.5">
                    {message.length}/500 characters
                  </p>
                </div>

                {/* Error Message */}
                {error && (
                  <div className="mb-4 bg-red-50 border border-red-200 text-red-600 text-sm px-4 py-3 rounded-lg">
                    {error}
                  </div>
                )}

                {/* Actions */}
                <div className="flex gap-3">
                  <button
                    type="button"
                    onClick={handleCloseModal}
                    disabled={isLoading}
                    className="flex-1 px-4 py-2.5 text-sm font-semibold text-ink bg-green-20 border border-ink/15 rounded-lg hover:bg-green-20-soft transition-colors disabled:opacity-50"
                  >
                    Cancel
                  </button>
                  <button
                    type="submit"
                    disabled={isLoading}
                    className="flex-1 flex items-center justify-center gap-2 px-4 py-2.5 text-sm font-semibold text-white bg-green-700 rounded-lg hover:bg-green-700 transition-colors disabled:opacity-50"
                  >
                    {isLoading ? (
                      <>
                        <Loader2 className="w-4 h-4 animate-spin" />
                        Sending...
                      </>
                    ) : (
                      <>
                        <Send className="w-4 h-4" />
                        Send Request
                      </>
                    )}
                  </button>
                </div>
              </form>
            </div>
          </div>
        </div>
      )}
    </>
  );
};

export default RequestButton;