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

  // Debug logging
  console.log('ChatCard Debug:', {
    userRole: user?.role,
    userId: user?._id,
    listingSeller: chat.listing?.seller,
    isSeller: isSeller,
    chatId: chat._id
  });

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
      <div className="p-6 hover:bg-gray-50 transition-colors border border-gray-100 rounded-lg mb-4 relative">
        <div className="flex items-start space-x-4">
          {/* Left Side - Product Image */}
          <div className="flex-shrink-0">
            {chat.listing?.imageUrl ? (
              <img
                src={chat.listing.imageUrl}
                alt={chat.listing.title}
                className="w-16 h-16 object-cover rounded-lg border border-gray-200"
              />
            ) : (
              <div className="w-16 h-16 bg-gray-200 rounded-lg flex items-center justify-center">
                <Package className="w-6 h-6 text-gray-400" />
              </div>
            )}
          </div>

          {/* Middle - Chat Info */}
          <div 
            className="flex-1 cursor-pointer"
            onClick={() => onChatSelect(chat)}
          >
            {/* User Info */}
            <div className="flex items-center space-x-3 mb-2">
              <div className="w-8 h-8 bg-gradient-to-br from-green-500 to-blue-600 rounded-full flex items-center justify-center">
                <MessageCircle className="w-4 h-4 text-white" />
              </div>
              <div>
                <h3 className="font-semibold text-gray-900">{otherParticipant?.name}</h3>
                <p className="text-xs text-gray-500">{otherParticipant?.email}</p>
              </div>
            </div>

            {/* Listing Info */}
            <div className="mb-2">
              <h4 className="font-medium text-gray-900">{chat.listing?.title}</h4>
              <p className="text-sm text-gray-600">{chat.listing?.description?.substring(0, 50)}...</p>
            </div>

            {/* Price Display */}
            <div className="flex items-center space-x-2">
              {isNegotiated() ? (
                <div className="flex items-center space-x-2">
                  <span className="text-sm text-gray-500 line-through">
                    ₹{chat.listing?.price}
                  </span>
                  <span className="text-green-600 font-semibold text-sm">
                    ₹{getFinalPrice()}
                  </span>
                  <span className="bg-green-100 text-green-800 text-xs px-2 py-1 rounded-full flex items-center">
                    <Tag className="w-3 h-3 mr-1" />
                    Negotiated
                  </span>
                </div>
              ) : (
                <span className="text-gray-900 font-semibold text-sm">
                  ₹{chat.listing?.price}
                </span>
              )}
            </div>
          </div>

          {/* Right Side - Status & Time */}
          <div className="text-right">
            <span className={`inline-flex px-2 py-1 text-xs font-semibold rounded-full ${
              chat.status === 'active' ? 'bg-green-100 text-green-800' : 'bg-gray-100 text-gray-800'
            }`}>
              {chat.status}
            </span>
            <p className="text-xs text-gray-500 mt-1">
              {new Date(chat.lastMessageAt).toLocaleDateString()}
            </p>
          </div>
        </div>

        {/* Bottom Right - Small Change Price Button */}
        <div className="absolute bottom-4 right-4">
          {/* Temporary: Always show button for testing */}
          <button
            onClick={(e) => {
              e.stopPropagation();
              alert('Button clicked! isSeller: ' + isSeller);
              setShowPriceModal(true);
            }}
            className="bg-green-600 text-white px-3 py-1.5 rounded-lg hover:bg-green-700 transition-all duration-200 transform hover:scale-105 flex items-center space-x-1 shadow-md hover:shadow-lg text-sm font-medium"
            title="Change Price"
          >
            <IndianRupee className="w-3 h-3" />
            <span>Change</span>
          </button>
        </div>
      </div>

      {/* Price Update Modal */}
      {showPriceModal && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50">
          <div className="bg-white rounded-lg p-6 max-w-md w-full mx-4">
            <div className="flex items-center justify-between mb-4">
              <h3 className="text-lg font-bold text-gray-900">
                {isNegotiated() ? 'Update Negotiated Price' : 'Set Negotiated Price'}
              </h3>
              <button
                onClick={() => setShowPriceModal(false)}
                className="p-2 text-gray-500 hover:text-gray-700 hover:bg-gray-100 rounded-lg transition-colors"
              >
                <X className="w-5 h-5" />
              </button>
            </div>
            
            <form onSubmit={handlePriceUpdate}>
              <div className="mb-4">
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Custom Price for {otherParticipant?.name}
                </label>
                <div className="relative">
                  <span className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-500">₹</span>
                  <input
                    type="number"
                    value={negotiatedPrice}
                    onChange={(e) => setNegotiatedPrice(e.target.value)}
                    placeholder={isNegotiated() ? `Current: ₹${getFinalPrice()}` : 'Enter custom price'}
                    min="1"
                    step="0.01"
                    className="w-full pl-8 pr-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-green-500 focus:border-transparent"
                  />
                </div>
                <p className="text-xs text-gray-500 mt-2">
                  This price will only apply to this specific buyer
                </p>
                {isNegotiated() && (
                  <p className="text-xs text-green-600 mt-1">
                    Current negotiated price: ₹{getFinalPrice()}
                  </p>
                )}
              </div>

              <div className="flex space-x-3">
                <button
                  type="submit"
                  disabled={isUpdatingPrice}
                  className="flex-1 bg-green-600 text-white py-2 px-4 rounded-lg hover:bg-green-700 disabled:opacity-50 disabled:cursor-not-allowed transition-colors flex items-center justify-center space-x-2"
                >
                  {isUpdatingPrice ? (
                    <>
                      <div className="w-4 h-4 border-2 border-white border-t-transparent rounded-full animate-spin"></div>
                      <span>Updating...</span>
                    </>
                  ) : (
                    <>
                      <IndianRupee className="w-4 h-4" />
                      <span>{isNegotiated() ? 'Update Price' : 'Set Price'}</span>
                    </>
                  )}
                </button>
                <button
                  type="button"
                  onClick={() => setShowPriceModal(false)}
                  className="flex-1 bg-gray-200 text-gray-800 py-2 px-4 rounded-lg hover:bg-gray-300 transition-colors"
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
