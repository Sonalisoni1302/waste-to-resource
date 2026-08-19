import React, { useState, useEffect, useRef } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import api from '../services/api';
import { Bell, Check, Trash2, User, Package, DollarSign, MessageSquare, ShoppingBag, CheckCircle } from 'lucide-react';

const NotificationBell = () => {
  const [notifications, setNotifications] = useState([]);
  const [unreadCount, setUnreadCount] = useState(0);
  const [isOpen, setIsOpen] = useState(false);
  const dropdownRef = useRef(null);
  const navigate = useNavigate();
  const { user } = useAuth();

  // Fetch notifications on component mount
  useEffect(() => {
    fetchNotifications();
  }, []);

  // Close dropdown when clicking outside
  useEffect(() => {
    const handleClickOutside = (event) => {
      if (dropdownRef.current && !dropdownRef.current.contains(event.target)) {
        setIsOpen(false);
      }
    };

    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  const fetchNotifications = async () => {
    try {
      const response = await api.get('/notifications');
      if (response.data.success) {
        setNotifications(response.data.data);
        const unread = response.data.data.filter(n => !n.isRead).length;
        setUnreadCount(unread);
      }
    } catch (error) {
      console.error('❌ Error fetching notifications:', error);
    }
  };

  const markAsRead = async (notificationId) => {
    try {
      await api.put(`/notifications/${notificationId}/read`);
      setNotifications(prev => 
        prev.map(n => n._id === notificationId ? { ...n, isRead: true } : n)
      );
      setUnreadCount(prev => Math.max(0, prev - 1));
    } catch (error) {
      console.error('❌ Error marking notification as read:', error);
    }
  };

  const deleteNotification = async (notificationId) => {
    try {
      await api.delete(`/notifications/${notificationId}`);
      setNotifications(prev => {
        const updated = prev.filter(n => n._id !== notificationId);
        const unread = updated.filter(n => !n.isRead).length;
        setUnreadCount(unread);
        return updated;
      });
    } catch (error) {
      console.error('❌ Error deleting notification:', error);
    }
  };

  const handleNotificationClick = (notification) => {
    console.log('🔗 Notification clicked:', notification);
    console.log('🔗 Notification data:', {
      referenceType: notification.referenceType,
      referenceId: notification.referenceId,
      title: notification.title,
      isRead: notification.isRead
    });
    
    // Mark notification as read
    if (!notification.isRead) {
      markAsRead(notification._id);
    }
    
    // Close dropdown
    setIsOpen(false);
    
    // Dynamic navigation based on referenceType and referenceId
    if (notification.referenceId && notification.referenceType) {
      const { referenceType, referenceId } = notification;
      
      console.log('🔗 Navigating to:', { referenceType, referenceId });
      
      switch (referenceType) {
        case 'chat':
          console.log('🔗 Navigating to chat:', `/chat/${referenceId}`);
          navigate(`/chat/${referenceId}`);
          break;
        case 'order':
          console.log('🔗 Navigating to order:', `/orders/${referenceId}`);
          navigate(`/orders/${referenceId}`);
          break;
        case 'listing':
          console.log('🔗 Navigating to listing:', `/listing/${referenceId}`);
          navigate(`/listing/${referenceId}`);
          break;
        case 'request':
          console.log('🔗 Navigating to seller dashboard requests section');
          navigate('/seller-dashboard', { state: { fromNotification: true, showRequests: true } });
          break;
        default:
          console.warn(`Unknown referenceType: ${referenceType}`);
          console.log('🔗 Navigation attempted with data:', { referenceType, referenceId });
      }
    } else {
      console.log('🔗 No navigation data available');
    }
  };

  const clearAllNotifications = async () => {
    try {
      await api.delete('/notifications/clear-all');
      setNotifications([]);
      setUnreadCount(0);
      setIsOpen(false);
    } catch (error) {
      console.error('❌ Error clearing notifications:', error);
    }
  };

  const getNotificationIcon = (type) => {
    switch (type) {
      case 'message':
        return <MessageSquare className="w-4 h-4 text-primary-600" />;
      case 'request':
        return <Package className="w-4 h-4 text-primary-600" />;
      case 'order':
        return <ShoppingBag className="w-4 h-4 text-slate" />;
      case 'payment':
        return <DollarSign className="w-4 h-4 text-mustard-text" />;
      case 'system':
        return <Bell className="w-4 h-4 text-ink-soft" />;
      default:
        return <Bell className="w-4 h-4 text-ink-soft" />;
    }
  };

  const formatTimeAgo = (dateString) => {
    const date = new Date(dateString);
    const now = new Date();
    const diffInSeconds = Math.floor((now - date) / 1000);
    
    if (diffInSeconds < 60) return 'just now';
    if (diffInSeconds < 3600) return `${Math.floor(diffInSeconds / 60)} mins ago`;
    if (diffInSeconds < 86400) return `${Math.floor(diffInSeconds / 3600)} hours ago`;
    if (diffInSeconds < 604800) return `${Math.floor(diffInSeconds / 86400)} days ago`;
    if (diffInSeconds < 2592000) return `${Math.floor(diffInSeconds / 604800)} weeks ago`;
    if (diffInSeconds < 31536000) return `${Math.floor(diffInSeconds / 2592000)} months ago`;
    return `${Math.floor(diffInSeconds / 31536000)} years ago`;
  };

  const renderNotificationGroup = (title, notifications) => {
    if (!notifications.length) return null;

    return (
      <div className="mb-1">
        <h4 className="font-mono text-xs font-semibold text-ink-soft uppercase tracking-wide px-4 pt-3 pb-2">{title}</h4>
        <div>
          {notifications.map(notification => (
            <div key={notification._id} className="flex items-start justify-between gap-3 px-4 py-3 hover:bg-paper transition-colors border-b border-ink/10 last:border-b-0">
              <div className="flex items-start gap-3 min-w-0">
                <div className="flex-shrink-0 mt-0.5">
                  {getNotificationIcon(notification.type)}
                </div>
                <div className="min-w-0">
                  <p className="text-sm text-ink leading-snug">{notification.message}</p>
                  <p className="font-mono text-xs text-ink-soft mt-1">
                    {formatTimeAgo(notification.createdAt)}
                  </p>
                </div>
              </div>
              <div className="flex items-center gap-2 flex-shrink-0">
                {!notification.isRead && (
                  <button
                    onClick={(e) => {
                      e.stopPropagation();
                      markAsRead(notification._id);
                    }}
                    className="text-primary-600 hover:text-primary-800"
                    title="Mark as read"
                  >
                    <Check className="w-3.5 h-3.5" />
                  </button>
                )}
                <button
                  onClick={(e) => {
                    e.stopPropagation();
                    deleteNotification(notification._id);
                  }}
                  className="text-ink-soft hover:text-rust-500"
                  title="Delete notification"
                >
                  <Trash2 className="w-3.5 h-3.5" />
                </button>
              </div>
            </div>
          ))}
        </div>
      </div>
    );
  };

  useEffect(() => {
    if (!user) return;
    
    // Fetch initial notifications
    fetchNotifications();
  }, [user]);

  // Close dropdown when clicking outside
  useEffect(() => {
    const handleClickOutside = (event) => {
      if (dropdownRef.current && !dropdownRef.current.contains(event.target)) {
        setIsOpen(false);
      }
    };

    document.addEventListener('mousedown', handleClickOutside);
    return () => {
      document.removeEventListener('mousedown', handleClickOutside);
    };
  }, [isOpen]);

  const groupedNotifications = {
    today: [],
    yesterday: [],
    earlier: []
  };

  notifications.forEach(notification => {
    const date = new Date(notification.createdAt);
    const now = new Date();
    const diffInSeconds = Math.floor((now - date) / 1000);

    if (diffInSeconds < 86400) {
      groupedNotifications.today.push(notification);
    } else if (diffInSeconds < 172800) {
      groupedNotifications.yesterday.push(notification);
    } else {
      groupedNotifications.earlier.push(notification);
    }
  });

  return (
    <div className="relative" ref={dropdownRef}>
      {/* Notification Bell */}
      <button
        onClick={() => setIsOpen(!isOpen)}
        className="relative p-2.5 text-ink-soft hover:text-primary-600 hover:bg-primary-50 rounded-full transition-colors duration-200"
      >
        <Bell className="h-5 w-5" />
        {unreadCount > 0 && (
          <span className="absolute -top-0.5 -right-0.5 bg-rust-500 text-white text-[10px] font-bold rounded-full h-[18px] min-w-[18px] px-1 flex items-center justify-center">
            {unreadCount > 99 ? '99+' : unreadCount}
          </span>
        )}
      </button>

      {/* Notification Dropdown */}
      {isOpen && (
        <div className="absolute right-0 mt-3 w-80 sm:w-96 bg-white rounded-2xl border border-ink/10 shadow-lg z-50 max-h-96 overflow-hidden">
          {/* Header */}
          <div className="flex items-center justify-between px-4 py-4 border-b border-ink/10">
            <h3 className="font-display text-base font-bold text-ink">Notifications</h3>
            {notifications.length > 0 && (
              <button
                onClick={() => navigate('/notifications')}
                className="font-mono text-xs font-semibold text-primary-600 hover:text-primary-700"
              >
                view all
              </button>
            )}
          </div>

          {/* Notifications List */}
          <div className="max-h-80 overflow-y-auto">
            {notifications.length === 0 ? (
              <div className="text-center py-10 px-4">
                <div className="mx-auto w-10 h-10 rounded-full bg-primary-50 text-primary-600 flex items-center justify-center mb-3">
                  <Bell className="w-5 h-5" />
                </div>
                <p className="text-sm font-medium text-ink">No notifications yet</p>
                <p className="text-xs text-ink-soft mt-1">You'll see updates here</p>
              </div>
            ) : (
              <>
                {renderNotificationGroup('Today', groupedNotifications.today)}
                {renderNotificationGroup('Yesterday', groupedNotifications.yesterday)}
                {renderNotificationGroup('Earlier', groupedNotifications.earlier)}
              </>
            )}
          </div>
        </div>
      )}
    </div>
  );
};

export default NotificationBell;