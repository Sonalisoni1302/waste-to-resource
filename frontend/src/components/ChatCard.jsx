import React, { useState } from 'react';
import { useAuth } from '../context/AuthContext';
import api from '../services/api';
import { 
  MessageCircle, 
  Package, 
  Edit, 
  Tag,
  CheckCircle,
  IndianRupee,
  X
} from 'lucide-react';

const ChatCard = ({ chat, onChatSelect }) => {
  const { user } = useAuth();
  const [showPriceModal, setShowPriceModal] = useState(false);
  const [negotiatedPrice, setNegotiatedPrice] = useState('');
  const [isUpdatingPrice, setIsUpdatingPrice] = useState(false);
  const [request, setRequest] = useState(chat.request || null);

  const isSeller = user?.role === 'seller' && 
                   (chat.listing?.seller === user?._id || chat.listing?.seller?.toString() === user?._id);

  const otherParticipant = chat.participants?.find(p => p._id !== user?._id);

  const handlePriceUpdate = async (e) => {
    e.preventDefault();
    if (!negotiatedPrice || negotiatedPrice <= 0) {
      alert('Please enter a valid price');
      return;
    }

    try {
      setIsUpdatingPrice(true);
      const response = await api.put(`/requests/${request._id}/set-price`, {
        negotiatedPrice: parseFloat(negotiatedPrice)
      });

      if (response.data.success) {
        setRequest(prev => ({ 
          ...prev, 
          negotiatedPrice: parseFloat(negotiatedPrice),
          isNegotiated: true 
        }));
        
        // Update the chat object with new request data
        chat.request = response.data.data;
        
        setShowPriceModal(false);
        setNegotiatedPrice('');
        
        // Show success message
        alert('Price updated successfully!');
      } else {
        alert(response.data.message || 'Failed to update price');
      }
    } catch (error) {
      console.error('Error updating price:', error);
      alert('Failed to update price');
    } finally {
      setIsUpdatingPrice(false);
    }
  };

  const handleAcceptPrice = () => {
    alert('Price accepted! You can proceed with the transaction.');
    // Optional: Update request status or navigate to payment
  };

  const getFinalPrice = () => {
    return chat.negotiatedPrice || chat.request?.negotiatedPrice || chat.listing?.price;
  };

  const isNegotiated = () => {
    return chat.negotiatedPrice || chat.request?.negotiatedPrice;
  };

  return (
    <>
      <div className="p-5 hover:bg-paper transition-colors border-b border-ink/10 relative">
        <div className="flex items-start gap-4">
          {/* Left Side - Product Image */}
          <div className="flex-shrink-0">
            {chat.listing?.imageUrl ? (
              <img
                src={chat.listing.imageUrl}
                alt={chat.listing.title}
                className="w-16 h-16 object-cover rounded-lg border border-ink/10"
              />
            ) : (
              <div className="w-16 h-16 bg-paper-soft rounded-lg flex items-center justify-center">
                <Package className="w-6 h-6 text-ink-soft" />
              </div>
            )}
          </div>

          {/* Middle - Chat Info */}
          <div
            className="flex-1 cursor-pointer min-w-0"
            onClick={() => onChatSelect(chat)}
          >
            {/* User Info */}
            <div className="flex items-center gap-2.5 mb-2">
              <div className="w-8 h-8 bg-primary-50 rounded-full flex items-center justify-center flex-shrink-0">
                <MessageCircle className="w-4 h-4 text-primary-600" />
              </div>
              <div className="min-w-0">
                <h3 className="font-semibold text-ink text-sm truncate">{otherParticipant?.name}</h3>
                <p className="text-xs text-ink-soft truncate">{otherParticipant?.email}</p>
              </div>
            </div>

            {/* Listing Info */}
            <div className="mb-2">
              <h4 className="font-medium text-ink text-sm">{chat.listing?.title}</h4>
              <p className="text-sm text-ink-soft truncate">{chat.listing?.description?.substring(0, 50)}...</p>
            </div>

            {/* Price Display */}
            <div className="flex items-center gap-2">
              {isNegotiated() ? (
                <div className="flex items-center gap-2">
                  <span className="text-xs text-ink-soft line-through">
                    ₹{chat.listing?.price}
                  </span>
                  <span className="text-primary-600 font-semibold text-sm">
                    ₹{getFinalPrice()}
                  </span>
                  <span className="font-mono text-xs text-mustard-text bg-mustard-tint px-2 py-1 rounded-full flex items-center gap-1">
                    <Tag className="w-3 h-3" />
                    negotiated
                  </span>
                </div>
              ) : (
                <span className="text-ink font-semibold text-sm">
                  ₹{chat.listing?.price}
                </span>
              )}
            </div>
          </div>

          {/* Right Side - Status & Time */}
          <div className="text-right flex-shrink-0">
            <span className={`font-mono inline-flex px-2.5 py-1 text-xs font-semibold rounded-full ${
              chat.status === 'active' ? 'text-primary-700 bg-primary-50' : 'text-ink-soft bg-paper-soft'
            }`}>
              {chat.status}
            </span>
            <p className="font-mono text-xs text-ink-soft mt-1.5">
              {new Date(chat.lastMessageAt).toLocaleDateString()}
            </p>
          </div>
        </div>

        {/* Bottom Right - Small Change Price Button (seller only) */}
        {isSeller && (
          <div className="flex justify-end mt-3">
            <button
              onClick={(e) => {
                e.stopPropagation();
                setShowPriceModal(true);
              }}
              className="bg-rust-500 text-white px-3 py-1.5 rounded-lg hover:bg-rust-600 transition-colors flex items-center gap-1.5 text-xs font-semibold"
              title="Change Price"
            >
              <IndianRupee className="w-3 h-3" />
              Change price
            </button>
          </div>
        )}
      </div>

      {/* Price Update Modal */}
      {showPriceModal && (
        <div className="fixed inset-0 bg-ink/30 flex items-center justify-center z-50 p-4">
          <div className="bg-white rounded-2xl border border-ink/10 p-6 max-w-md w-full">
            <div className="flex items-center justify-between mb-5">
              <h3 className="font-display text-lg font-bold text-ink">
                {isNegotiated() ? 'Update negotiated price' : 'Set negotiated price'}
              </h3>
              <button
                onClick={() => setShowPriceModal(false)}
                className="text-ink-soft hover:text-ink transition-colors"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <form onSubmit={handlePriceUpdate}>
              <div className="mb-5">
                <label className="block text-sm font-medium text-ink mb-1.5">
                  Custom price for {otherParticipant?.name}
                </label>
                <div className="relative">
                  <span className="absolute left-4 top-1/2 -translate-y-1/2 text-ink-soft text-sm">₹</span>
                  <input
                    type="number"
                    value={negotiatedPrice}
                    onChange={(e) => setNegotiatedPrice(e.target.value)}
                    placeholder={isNegotiated() ? `Current: ₹${getFinalPrice()}` : 'Enter custom price'}
                    min="1"
                    step="0.01"
                    className="w-full pl-8 pr-4 py-3 text-sm border border-ink/15 rounded-lg bg-paper focus:outline-none focus:ring-2 focus:ring-primary-400"
                  />
                </div>
                <p className="text-xs text-ink-soft mt-2">
                  This price will only apply to this specific buyer
                </p>
                {isNegotiated() && (
                  <p className="font-mono text-xs text-primary-600 mt-1">
                    current negotiated price: ₹{getFinalPrice()}
                  </p>
                )}
              </div>

              <div className="flex gap-3">
                <button
                  type="submit"
                  disabled={isUpdatingPrice}
                  className="flex-1 flex items-center justify-center gap-2 bg-rust-500 text-white py-2.5 px-4 rounded-lg text-sm font-semibold hover:bg-rust-600 disabled:opacity-50 disabled:cursor-not-allowed transition-colors"
                >
                  {isUpdatingPrice ? (
                    <>
                      <div className="w-4 h-4 border-2 border-white border-t-transparent rounded-full animate-spin"></div>
                      Updating...
                    </>
                  ) : (
                    <>
                      <IndianRupee className="w-4 h-4" />
                      {isNegotiated() ? 'Update Price' : 'Set Price'}
                    </>
                  )}
                </button>
                <button
                  type="button"
                  onClick={() => setShowPriceModal(false)}
                  className="flex-1 bg-paper text-ink border border-ink/15 py-2.5 px-4 rounded-lg text-sm font-semibold hover:bg-paper-soft transition-colors"
                >
                  Cancel
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </>
  );
};

export default ChatCard;