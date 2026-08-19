import React, { useState, useEffect, useRef } from 'react';
import { useAuth } from '../context/AuthContext';
import api from '../services/api';
import { Send, X, MessageCircle, User } from 'lucide-react';

const ChatComponent = ({ chatId, onClose }) => {
  const [messages, setMessages] = useState([]);
  const [newMessage, setNewMessage] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const [chat, setChat] = useState(null);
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
        setMessages(prev => [...prev, response.data.data.message]);
        setNewMessage('');
        scrollToBottom();
      }
    } catch (error) {
      console.error('Error sending message:', error);
    }
  };

  const handleCloseChat = async () => {
    try {
      await api.put(`/chats/${chatId}/close`);
      setChat(prev => ({ ...prev, status: 'closed' }));
    } catch (error) {
      console.error('Error closing chat:', error);
    }
  };

  if (isLoading) {
    return (
      <div className="flex items-center justify-center h-64">
        <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-primary-600"></div>
      </div>
    );
  }

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-ink/40">
      <div className="bg-white rounded-2xl border border-ink/10 shadow-lg w-full max-w-4xl h-[85vh] max-h-[700px] flex flex-col m-4">
        {/* Chat Header */}
        <div className="flex items-center justify-between p-4 border-b border-ink/10">
          <div className="flex items-center space-x-3">
            <div className="w-10 h-10 bg-primary-500 rounded-lg flex items-center justify-center">
              <MessageCircle className="w-5 h-5 text-white" />
            </div>
            <div>
              <h3 className="font-display text-base font-bold text-ink">
                {chat?.listing?.title || 'Chat'}
              </h3>
              <p className="text-sm text-ink-soft">
                {chat?.participants?.find(p => p._id !== user.id)?.name || 'Seller'}
              </p>
            </div>
          </div>
          <div className="flex items-center space-x-3">
            <span className={`font-mono px-2.5 py-1 text-xs font-semibold rounded-full ${
              chat?.status === 'active' 
                ? 'bg-primary-50 text-primary-700' 
                : 'bg-paper-soft text-ink-soft'
            }`}>
              {chat?.status || 'active'}
            </span>
            <button
              onClick={onClose}
              className="p-2 text-ink-soft hover:text-ink hover:bg-paper-soft rounded-lg transition-colors"
            >
              <X className="w-5 h-5" />
            </button>
          </div>
        </div>

        {/* Messages Container - Scrollable */}
        <div className="flex-1 overflow-y-auto p-4 space-y-3 bg-paper">
          {messages.length === 0 ? (
            <div className="flex flex-col items-center justify-center h-full text-ink-soft">
              <div className="w-14 h-14 rounded-full bg-primary-50 text-primary-600 flex items-center justify-center mb-4">
                <MessageCircle className="w-7 h-7" />
              </div>
              <p className="text-sm font-medium text-ink">No messages yet</p>
              <p className="text-xs text-ink-soft mt-1">Start the conversation with a message</p>
            </div>
          ) : (
            messages.map((message, index) => {
              const isSender = message.sender._id === user._id;
              
              // Debug logging
              console.log('Message alignment debug:', {
                messageSender: message.sender._id,
                currentUserId: user._id,
                isSender: isSender,
                messageText: message.text
              });
              
              return (
                <div
                  key={index}
                  className={`flex ${isSender ? 'justify-end' : 'justify-start'} mb-2`}
                >
                  <div className={`max-w-[70%] p-3 rounded-2xl ${
                    isSender 
                      ? 'bg-primary-500 text-white rounded-br-md' 
                      : 'bg-white text-ink rounded-bl-md border border-ink/10'
                  }`}>
                    {/* Sender Name */}
                    <div className={`text-xs font-medium mb-1 ${
                      isSender ? 'text-primary-100' : 'text-ink-soft'
                    }`}>
                      {isSender ? 'You' : message.sender.name}
                    </div>
                    
                    {/* Message Text */}
                    <p className="text-sm leading-relaxed break-words">{message.text}</p>
                    
                    {/* Timestamp */}
                    <div className={`font-mono text-[11px] mt-1 ${
                      isSender ? 'text-primary-100' : 'text-ink-soft'
                    }`}>
                      {new Date(message.createdAt).toLocaleTimeString([], { 
                        hour: '2-digit', 
                        minute: '2-digit' 
                      })}
                    </div>
                  </div>
                </div>
              );
            })
          )}
          <div ref={messagesEndRef} />
        </div>

        {/* Message Input - Fixed at Bottom */}
        <div className="p-4 border-t border-ink/10 bg-white rounded-b-2xl">
          {chat?.status === 'closed' ? (
            <div className="flex items-center justify-center py-3 px-4 bg-mustard-tint border border-mustard/30 rounded-lg">
              <MessageCircle className="w-4 h-4 text-mustard-text mr-2" />
              <p className="text-sm text-mustard-text font-medium">
                This chat has been closed
              </p>
            </div>
          ) : (
            <form onSubmit={handleSendMessage} className="flex items-center space-x-3">
              <div className="flex-1 relative">
                <input
                  type="text"
                  value={newMessage}
                  onChange={(e) => setNewMessage(e.target.value)}
                  placeholder="Type your message..."
                  className="w-full px-4 py-3 text-sm border border-ink/15 rounded-lg bg-paper focus:outline-none focus:ring-2 focus:ring-primary-400 pr-11 transition-all"
                  disabled={isLoading}
                />
              </div>
              <button
                type="submit"
                disabled={!newMessage.trim() || isLoading}
                className="px-5 py-3 bg-rust-500 text-white rounded-lg text-sm font-semibold hover:bg-rust-600 disabled:opacity-50 disabled:cursor-not-allowed transition-colors flex items-center gap-2"
              >
                <Send className="w-4 h-4" />
                <span className="hidden sm:inline">Send</span>
              </button>
            </form>
          )}
        </div>
      </div>
    </div>
  );
};

export default ChatComponent;