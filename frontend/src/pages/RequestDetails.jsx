import React, { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import api from '../services/api';
import Navbar from '../components/Navbar';
import {
  ArrowLeft,
  Package,
  Calendar,
  User,
  MapPin,
  DollarSign,
  Clock,
  CheckCircle,
  XCircle,
  MessageSquare
} from 'lucide-react';

const RequestDetails = () => {
  const { id } = useParams();
  const navigate = useNavigate();
  const { user } = useAuth();
  const [request, setRequest] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  useEffect(() => {
    const fetchRequestDetails = async () => {
      try {
        setLoading(true);
        setError(null);
        
        const response = await api.get(`/requests/${id}`);
        
        if (response.data.success) {
          setRequest(response.data.data);
        } else {
          setError(response.data.message || 'Failed to fetch request details');
        }
      } catch (err) {
        console.error('Error fetching request details:', err);
        setError('Failed to load request details');
      } finally {
        setLoading(false);
      }
    };

    fetchRequestDetails();
  }, [id]);

  const handleStatusUpdate = async (newStatus) => {
    try {
      const response = await api.put(`/requests/${id}/status`, { status: newStatus });
      
      if (response.data.success) {
        setRequest(prev => ({ ...prev, status: newStatus }));
      } else {
        setError(response.data.message || 'Failed to update status');
      }
    } catch (err) {
      console.error('Error updating status:', err);
      setError('Failed to update request status');
    }
  };

  const getStatusColor = (status) => {
    switch (status) {
      case 'pending': return 'bg-mustard-tint text-mustard-text';
      case 'accepted': return 'bg-primary-50 text-primary-700';
      case 'rejected': return 'bg-red-50 text-red-600';
      case 'completed': return 'bg-primary-50 text-primary-700';
      default: return 'bg-paper-soft text-ink-soft';
    }
  };

  const getStatusIcon = (status) => {
    switch (status) {
      case 'pending': return <Clock className="w-4 h-4" />;
      case 'accepted': return <CheckCircle className="w-4 h-4" />;
      case 'rejected': return <XCircle className="w-4 h-4" />;
      case 'completed': return <CheckCircle className="w-4 h-4" />;
      default: return <Clock className="w-4 h-4" />;
    }
  };

  if (loading) {
    return (
      <div className="min-h-screen bg-paper">
        <Navbar />
        <div className="max-w-4xl mx-auto px-4 py-8">
          <div className="animate-pulse">
            <div className="bg-white rounded-2xl border border-ink/10 p-6">
              <div className="h-8 bg-paper-soft rounded mb-4"></div>
              <div className="space-y-4">
                <div className="h-4 bg-paper-soft rounded"></div>
                <div className="h-4 bg-paper-soft rounded"></div>
                <div className="h-4 bg-paper-soft rounded w-3/4"></div>
              </div>
            </div>
          </div>
        </div>
      </div>
    );
  }

  if (error) {
    return (
      <div className="min-h-screen bg-paper">
        <Navbar />
        <div className="max-w-4xl mx-auto px-4 py-8">
          <div className="bg-white border border-ink/10 rounded-2xl p-8 text-center">
            <div className="mx-auto w-12 h-12 rounded-full bg-red-50 text-red-500 flex items-center justify-center mb-4">
              <XCircle className="h-6 w-6" />
            </div>
            <h2 className="font-display text-xl font-bold text-ink">Error loading request</h2>
            <p className="text-ink-soft mt-2 text-sm">{error}</p>
            <button
              onClick={() => navigate(-1)}
              className="mt-6 bg-rust-500 text-white py-2.5 px-6 rounded-lg text-sm font-semibold hover:bg-rust-600 transition-colors"
            >
              Go back
            </button>
          </div>
        </div>
      </div>
    );
  }

  if (!request) {
    return (
      <div className="min-h-screen bg-paper">
        <Navbar />
        <div className="max-w-4xl mx-auto px-4 py-8">
          <div className="bg-white border border-ink/10 rounded-2xl p-8 text-center">
            <div className="mx-auto w-12 h-12 rounded-full bg-mustard-tint text-mustard-text flex items-center justify-center mb-4">
              <Package className="h-6 w-6" />
            </div>
            <h2 className="font-display text-xl font-bold text-ink">Request not found</h2>
            <p className="text-ink-soft mt-2 text-sm">The request you're looking for doesn't exist or has been removed.</p>
            <button
              onClick={() => navigate('/buyer-dashboard')}
              className="mt-6 bg-rust-500 text-white py-2.5 px-6 rounded-lg text-sm font-semibold hover:bg-rust-600 transition-colors"
            >
              Back to dashboard
            </button>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-paper">
      <Navbar />
      <div className="max-w-4xl mx-auto px-4 sm:px-6 py-10">
        {/* Header */}
        <div className="bg-white rounded-2xl border border-ink/10 p-6 mb-5">
          <div className="flex items-center justify-between flex-wrap gap-3">
            <div className="flex items-center space-x-3">
              <button
                onClick={() => navigate(-1)}
                className="text-ink-soft hover:text-ink transition-colors"
              >
                <ArrowLeft className="w-5 h-5" />
              </button>
              <h1 className="font-display text-2xl font-bold text-ink">Request Details</h1>
            </div>
            <div className={`font-mono flex items-center gap-1.5 px-3 py-1.5 rounded-full text-xs font-semibold ${getStatusColor(request.status)}`}>
              {getStatusIcon(request.status)}
              {request.status}
            </div>
          </div>
        </div>

        {/* Request Information */}
        <div className="bg-white rounded-2xl border border-ink/10 p-6">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
            {/* Left Column - Request Details */}
            <div className="space-y-6">
              <div>
                <h3 className="font-display text-base font-semibold text-ink mb-3">Request Information</h3>

                <div className="space-y-3">
                  <div className="flex items-start gap-2.5 text-sm">
                    <Package className="w-4 h-4 text-ink-soft mt-0.5 flex-shrink-0" />
                    <div>
                      <span className="font-medium text-ink">Listing: </span>
                      <span className="text-ink-soft">{request.listing?.title || 'N/A'}</span>
                    </div>
                  </div>

                  <div className="flex items-start gap-2.5 text-sm">
                    <MapPin className="w-4 h-4 text-ink-soft mt-0.5 flex-shrink-0" />
                    <div>
                      <span className="font-medium text-ink">Location: </span>
                      <span className="text-ink-soft">{request.listing?.location || 'N/A'}</span>
                    </div>
                  </div>

                  <div className="flex items-start gap-2.5 text-sm">
                    <DollarSign className="w-4 h-4 text-ink-soft mt-0.5 flex-shrink-0" />
                    <div>
                      <span className="font-medium text-ink">Price: </span>
                      {request.negotiatedPrice ? (
                        <span className="inline-flex items-center gap-2">
                          <span className="line-through text-ink-soft">₹{request.listing?.price || 'N/A'}</span>
                          <span className="text-primary-600 font-semibold">₹{request.negotiatedPrice}</span>
                          <span className="font-mono text-xs text-mustard-text bg-mustard-tint px-2 py-0.5 rounded-full">
                            negotiated
                          </span>
                        </span>
                      ) : (
                        <span className="text-ink-soft">₹{request.listing?.price || 'N/A'}</span>
                      )}
                    </div>
                  </div>

                  <div className="flex items-start gap-2.5 text-sm">
                    <Calendar className="w-4 h-4 text-ink-soft mt-0.5 flex-shrink-0" />
                    <div>
                      <span className="font-medium text-ink">Requested: </span>
                      <span className="font-mono text-ink-soft">{new Date(request.createdAt).toLocaleDateString()}</span>
                    </div>
                  </div>
                </div>
              </div>

              <div>
                <h3 className="font-display text-base font-semibold text-ink mb-3">Message</h3>
                <div className="bg-paper rounded-lg border border-ink/10 p-4">
                  <p className="text-sm text-ink">{request.message || 'No message provided'}</p>
                </div>
              </div>
            </div>

            {/* Right Column - Status & Actions */}
            <div className="space-y-6">
              <div>
                <h3 className="font-display text-base font-semibold text-ink mb-3">Status</h3>
                <div className={`p-4 rounded-lg ${getStatusColor(request.status)}`}>
                  <div className="flex items-center gap-2 font-mono text-sm font-semibold">
                    {getStatusIcon(request.status)}
                    {request.status}
                  </div>
                  <p className="text-sm mt-2 opacity-90">
                    {request.status === 'pending' && 'Your request is waiting for seller response.'}
                    {request.status === 'accepted' && 'Seller has accepted your request! You can proceed with payment.'}
                    {request.status === 'rejected' && 'Seller has declined this request.'}
                    {request.status === 'completed' && 'Request has been completed successfully.'}
                  </p>
                </div>
              </div>

              {/* Seller Actions */}
              {user?.role === 'seller' && request.status === 'pending' && (
                <div>
                  <h3 className="font-display text-base font-semibold text-ink mb-3">Actions</h3>
                  <div className="space-y-3">
                    <button
                      onClick={() => handleStatusUpdate('accepted')}
                      className="w-full bg-primary-500 text-white py-2.5 px-4 rounded-lg text-sm font-semibold hover:bg-primary-600 transition-colors flex items-center justify-center gap-2"
                    >
                      <CheckCircle className="w-4 h-4" />
                      Accept Request
                    </button>                    node scripts/seed.js
                    <button
                      onClick={() => handleStatusUpdate('rejected')}
                      className="w-full bg-white text-red-600 border border-red-200 py-2.5 px-4 rounded-lg text-sm font-semibold hover:bg-red-50 transition-colors flex items-center justify-center gap-2"
                    >
                      <XCircle className="w-4 h-4" />
                      Reject Request
                    </button>
                  </div>
                </div>
              )}

              {/* Buyer Actions */}
              {user?.role === 'buyer' && request.status === 'accepted' && (
                <div>
                  <h3 className="font-display text-base font-semibold text-ink mb-3">Next Steps</h3>
                  <div className="space-y-3">
                    <button
                      onClick={() => navigate(`/orders/create/${request._id}`)}
                      className="w-full bg-rust-500 text-white py-2.5 px-4 rounded-lg text-sm font-semibold hover:bg-rust-600 transition-colors flex items-center justify-center gap-2"
                    >
                      <DollarSign className="w-4 h-4" />
                      Proceed to Payment
                    </button>
                    <button
                      onClick={() => navigate(`/chat/${request.chat?._id}`)}
                      className="w-full bg-white text-ink border border-ink/15 py-2.5 px-4 rounded-lg text-sm font-semibold hover:bg-paper-soft transition-colors flex items-center justify-center gap-2"
                    >
                      <MessageSquare className="w-4 h-4" />
                      Chat with Seller
                    </button>
                  </div>
                </div>
              )}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default RequestDetails;