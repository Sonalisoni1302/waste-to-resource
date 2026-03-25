import React, { useState, useEffect, useRef } from 'react';
import { useAuth } from '../context/AuthContext';
import api from '../services/api';
import { 
  Send, 
  X, 
  MessageCircle, 
  User, 
  DollarSign, 
  Tag, 
  CheckCircle,
  AlertCircle 
} from 'lucide-react';

const ChatWithNegotiation = ({ chatId, onClose }) => {
  const [messages, setMessages] = useState([]);
  const [newMessage, setNewMessage] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const [chat, setChat] = useState(null);
  const [request, setRequest] = useState(null);
  const [showPriceModal, setShowPriceModal] = useState(false);
  const [negotiatedPrice, setNegotiatedPrice] = useState('');
  const [isSettingPrice, setIsSettingPrice] = useState(false);
  const messagesEndRef = useRef(null);
  const { user } = useAuth();

  useEffect(() => {
    if (chatId) {
      fetchChat();
    }
  }, [chatId]);

  useEffect(() => {
    scrollToBottom();
  }, [messages]);

  const fetchChat = async () => {
    try {
      setIsLoading(true);
      const response = await api.get(`/chats/${chatId}`);
      if (response.data.success) {
        setChat(response.data.data);
        setMessages(response.data.data.messages || []);
        // Set request from chat data
        if (response.data.data.request) {
          setRequest(response.data.data.request);
        }
      }
    } catch (error) {
      console.error('Error fetching chat:', error);
    } finally {
      setIsLoading(false);
    }
  };

  const scrollToBottom = () => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  };

  const handleSendMessage = async (e) => {
    e.preventDefault();
    if (!newMessage.trim()) return;

    try {
      const response = await api.post('/chats/message', {
        chatId,
        text: newMessage.trim()
      });

      if (response.data.success) {
        setMessages(prev => [...prev, response.data.data]);
        setNewMessage('');
        scrollToBottom();
      }
    } catch (error) {
      console.error('Error sending message:', error);
    }
  };

  const handleSetNegotiatedPrice = async (e) => {
    e.preventDefault();
    if (!negotiatedPrice || negotiatedPrice <= 0) {
      alert('Please enter a valid price');
      return;
    }

    try {
      setIsSettingPrice(true);
      const response = await api.put(`/requests/${request._id}/set-price`, {
        negotiatedPrice: parseFloat(negotiatedPrice)
      });

      if (response.data.success) {
        setRequest(prev => ({ 
          ...prev, 
          negotiatedPrice: parseFloat(negotiatedPrice),
          isNegotiated: true 
        }));
        setShowPriceModal(false);
        
        // Send a system message about the price negotiation
        const systemMessage = {
          _id: Date.now(),
          sender: { _id: 'system', name: 'System' },
          text: `Seller updated price to ₹${negotiatedPrice}`,
          createdAt: new Date(),
          isSystem: true
        };
        setMessages(prev => [...prev, systemMessage]);
      } else {
        alert(response.data.message || 'Failed to set negotiated price');
      }
    } catch (error) {
      console.error('Error setting negotiated price:', error);
      alert('Failed to set negotiated price');
    } finally {
      setIsSettingPrice(false);
    }
  };

  const isSeller = () => {
    return user?.role === 'seller' && 
           request?.seller?._id === user?._id;
  };

  const getFinalPrice = () => {
    return request?.negotiatedPrice || request?.listing?.price;
  };

  if (isLoading) {
    return (
      <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50">
        <div className="bg-white rounded-lg p-6 max-w-md w-full mx-4">
          <div className="animate-pulse text-center">
            <MessageCircle className="w-12 h-12 text-blue-500 mx-auto mb-4" />
            <p className="text-gray-600">Loading chat...</p>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50">
      <div className="bg-white rounded-lg shadow-2xl w-full max-w-4xl max-h-[90vh] flex flex-col mx-4">
        {/* Chat Header */}
        <div className="bg-gradient-to-r from-blue-500 to-green-500 text-white p-4 rounded-t-lg flex items-center justify-between">
          <div className="flex items-center space-x-3">
            <MessageCircle className="w-6 h-6" />
            <div>
              <h2 className="font-bold text-lg">Negotiation Chat</h2>
              {request && (
                <div className="text-sm opacity-90">
                  {request.listing?.title}
                </div>
              )}
            </div>
          </div>
          <button
            onClick={onClose}
            className="p-2 hover:bg-white hover:bg-opacity-20 rounded-lg transition-colors"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Price Display */}
        {request && (
          <div className="bg-gray-50 border-b border-gray-200 p-4">
            <div className="flex items-center justify-between">
              <div className="flex items-center space-x-4">
                <DollarSign className="w-5 h-5 text-gray-600" />
                <div>
                  <span className="text-sm text-gray-500">Final Price:</span>
                  <div className="flex items-center space-x-2">
                    {request.negotiatedPrice ? (
                      <>
                        <span className="line-through text-gray-400 text-lg">₹{request.listing?.price}</span>
                        <span className="text-green-600 font-bold text-xl">₹{request.negotiatedPrice}</span>
                        <span className="bg-green-100 text-green-800 text-xs px-2 py-1 rounded-full ml-2">
                          <Tag className="w-3 h-3 inline mr-1" />
                          Negotiated
                        </span>
                      </>
                    ) : (
                      <span className="text-gray-900 font-bold text-xl">₹{request.listing?.price}</span>
                    )}
                  </div>
                </div>
              </div>
              
              {/* Seller Actions */}
              {isSeller() && !request.isNegotiated && (
                <button
                  onClick={() => setShowPriceModal(true)}
                  className="bg-blue-600 text-white px-4 py-2 rounded-lg hover:bg-blue-700 transition-colors flex items-center space-x-2"
                >
                  <DollarSign className="w-4 h-4" />
                  Set Custom Price
                </button>
              )}

              {/* Buyer View */}
              {request.isNegotiated && user?.role === 'buyer' && (
                <div className="text-sm text-green-600 flex items-center space-x-1">
                  <CheckCircle className="w-4 h-4" />
                  <span>Seller offered custom price</span>
                </div>
              )}
            </div>
          </div>
        )}

        {/* Messages Container */}
        <div className="flex-1 overflow-y-auto p-4 space-y-3 bg-gray-50">
          {messages.length === 0 ? (
            <div className="flex flex-col items-center justify-center h-full text-gray-500">
              <MessageCircle className="w-16 h-16 text-gray-300 mb-4" />
              <p className="text-lg font-medium">Start the negotiation</p>
              <p className="text-sm">Discuss price and terms with the seller</p>
            </div>
          ) : (
            messages.map((message, index) => {
              const isSender = message.sender._id === user._id;
              const isSystem = message.isSystem;
              
              return (
                <div
                  key={index}
                  className={`flex ${isSystem ? 'justify-center' : isSender ? 'justify-end' : 'justify-start'} mb-2`}
                >
                  <div className={`max-w-[70%] p-3 rounded-lg ${
                    isSystem 
                      ? 'bg-yellow-50 text-yellow-800 border border-yellow-200 text-center text-sm'
                      : isSender 
                        ? 'bg-white text-gray-800 rounded-br-md shadow-sm border border-gray-300' 
                        : 'bg-gray-100 text-gray-800 rounded-bl-md shadow-sm border border-gray-200'
                  }`}>
                    {!isSystem && (
                      <div className={`text-xs font-medium mb-1 ${
                        isSender ? 'text-gray-600' : 'text-gray-600'
                      }`}>
                        {isSender ? 'You' : message.sender.name}
                      </div>
                    )}
                    <div className="text-sm">{message.text}</div>
                    {!isSystem && (
                      <div className={`text-xs mt-1 ${
                        isSender ? 'text-gray-500' : 'text-gray-500'
                      }`}>
                        {new Date(message.createdAt).toLocaleTimeString()}
                      </div>
                    )}
                  </div>
                </div>
              );
            })
          )}
          <div ref={messagesEndRef} />
        </div>

        {/* Message Input */}
        <div className="bg-white border-t border-gray-200 p-4 rounded-b-lg">
          <form onSubmit={handleSendMessage} className="flex items-center space-x-2">
            <input
              type="text"
              value={newMessage}
              onChange={(e) => setNewMessage(e.target.value)}
              placeholder="Type your message..."
              className="flex-1 px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
            />
            <button
              type="submit"
              disabled={!newMessage.trim()}
              className="bg-blue-600 text-white p-2 rounded-lg hover:bg-blue-700 disabled:opacity-50 disabled:cursor-not-allowed transition-colors"
            >
              <Send className="w-5 h-5" />
            </button>
          </form>
        </div>
      </div>

      {/* Price Set Modal */}
      {showPriceModal && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50">
          <div className="bg-white rounded-lg p-6 max-w-md w-full mx-4">
            <h3 className="text-lg font-bold text-gray-900 mb-4">Set Negotiated Price</h3>
            
            <div className="mb-4">
              <label className="block text-sm font-medium text-gray-700 mb-2">
                Custom Price for This Buyer
              </label>
              <div className="relative">
                <span className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-500">₹</span>
                <input
                  type="number"
                  value={negotiatedPrice}
                  onChange={(e) => setNegotiatedPrice(e.target.value)}
                  placeholder="Enter custom price"
                  min="1"
                  step="0.01"
                  className="w-full pl-8 pr-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                />
              </div>
              <p className="text-xs text-gray-500 mt-1">
                This price will only apply to this specific buyer
              </p>
            </div>

            <div className="flex space-x-3">
              <button
                onClick={handleSetNegotiatedPrice}
                disabled={isSettingPrice}
                className="flex-1 bg-blue-600 text-white py-2 px-4 rounded-lg hover:bg-blue-700 disabled:opacity-50 disabled:cursor-not-allowed transition-colors"
              >
                {isSettingPrice ? 'Setting...' : 'Set Price'}
              </button>
              <button
                onClick={() => setShowPriceModal(false)}
                className="flex-1 bg-gray-200 text-gray-800 py-2 px-4 rounded-lg hover:bg-gray-300 transition-colors"
              >
                Cancel
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default ChatWithNegotiation;
