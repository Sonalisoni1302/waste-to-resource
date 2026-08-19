import React, { useState, useEffect } from 'react';
import { useLocation, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import api from '../services/api';
import Navbar from '../components/Navbar';
import ChatComponent from '../components/ChatComponent';
import ChatCard from '../components/ChatCard';
import SellerAnalytics from './SellerAnalytics';
import {
  Menu,
  X,
  Package,
  Trash2,
  Edit2,
  TrendingUp,
  Users,
  LogOut,
  MessageCircle
} from 'lucide-react';

const SellerDashboard = () => {
  const location = useLocation();
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const [dashboardData, setDashboardData] = useState(null);
  const [isLoading, setIsLoading] = useState(true);
  const [requests, setRequests] = useState([]);
  const [activeSection, setActiveSection] = useState('listings');
  const [responseModal, setResponseModal] = useState({ isOpen: false, requestId: null, status: '', responseMessage: '' });
  const [toast, setToast] = useState(null);
  const [chats, setChats] = useState([]);
  const [selectedChat, setSelectedChat] = useState(null);
  const [formData, setFormData] = useState({
    title: '',
    wasteType: '',
    weight: '',
    price: '',
    description: '',
    location: ''
  });
  const [imageFile, setImageFile] = useState(null);
  const [formError, setFormError] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [showAddModal, setShowAddModal] = useState(false);
  // const [editingListing, setEditingListing] = useState(null);
  const [listings, setListings] = useState([]);

  const { user, logout } = useAuth();
  const navigate = useNavigate();

  const resetListingForm = () => {
    setFormData({
      title: '',
      wasteType: '',
      weight: '',
      price: '',
      description: '',
      location: ''
    });
    setImageFile(null);
    setFormError('');
  };

  const handleListingFormChange = (e) => {
    const { name, value } = e.target;
    setFormData((prev) => ({ ...prev, [name]: value }));
  };

  const handleAddListing = async (e) => {
    e.preventDefault();
    setFormError('');

    if (!imageFile) {
      setFormError('Please select an image for this listing.');
      return;
    }

    setSubmitting(true);
    try {
      const data = new FormData();
      data.append('title', formData.title);
      data.append('wasteType', formData.wasteType);
      data.append('weight', formData.weight);
      data.append('price', formData.price);
      data.append('description', formData.description);
      data.append('location', formData.location);
      data.append('image', imageFile);

      await api.post('/listings', data, {
        headers: { 'Content-Type': 'multipart/form-data' }
      });

      setShowAddModal(false);
      resetListingForm();
      fetchListings();
      setToast({ type: 'success', message: 'Listing created successfully!' });
    } catch (error) {
      const apiErrors = error.response?.data?.errors;
      const message = apiErrors?.length
        ? apiErrors.map((e) => e.msg || e.message).join(' ')
        : error.response?.data?.message || 'Failed to create listing. Please try again.';
      setFormError(message);
    } finally {
      setSubmitting(false);
    }
  };


  useEffect(() => {
    if (activeSection === 'listings') {
      fetchListings();
    } else if (activeSection === 'requests') {
      fetchRequests();
    } else if (activeSection === 'analytics') {
      fetchDashboardData();
    } else if (activeSection === 'chats') {
      fetchChats();
    }
  }, [activeSection]);

  useEffect(() => {
    fetchChats(); // Load chats on component mount
  }, []);

  // Check if we should show requests section (e.g., from notification)
  useEffect(() => {
    if (location.state?.showRequests || location.state?.fromNotification) {
      setActiveSection('requests');
    }
  }, [location.state]);


  const fetchRequests = async () => {
    try {
      console.log('🔍 Fetching seller requests...');
      const response = await api.get('/requests/seller');
      console.log('📋 Received requests data:', response.data);
      setRequests(response.data.data || []);
      setIsLoading(false);
    } catch (error) {
      console.error('❌ Error fetching requests:', error);
      console.error('❌ Error response:', error.response?.data);
      setIsLoading(false);
    }
  };

  const fetchChats = async () => {
    try {
      console.log('🔍 Fetching seller chats...');
      const response = await api.get('/chats');
      console.log('📋 Received chats data:', response.data);
      setChats(response.data.data || []);
    } catch (error) {
      console.error('❌ Error fetching chats:', error);
      console.error('❌ Error response:', error.response?.data);
      setChats([]);
    }
  };

  const fetchListings = async () => {
    try {
      console.log('🔍 Fetching seller listings...');
      const response = await api.get('/seller/listings');
      console.log('📋 Received listings data:', response.data);
      setListings(response.data.data || []);
      setIsLoading(false);
    } catch (error) {
      console.error('❌ Error fetching listings:', error);
      console.error('❌ Error response:', error.response?.data);
      setIsLoading(false);
    }
  };

  const fetchDashboardData = async () => {
    try {
      const response = await api.get('/seller/dashboard');
      setDashboardData(response.data.data);
    } catch (error) {
      console.error('Error fetching dashboard data:', error);
    } finally {
      setIsLoading(false);
    }
  };

  const handleNavigation = (section) => {
    setActiveSection(section);
    setSidebarOpen(false);

    // Fetch data based on the active section
    switch (section) {
      case 'listings':
        fetchListings();
        break;
      case 'requests':
        fetchRequests();
        break;
      case 'analytics':
        fetchDashboardData();
        break;
      default:
        break;
    }
  };

  const handleResponseSubmit = async () => {
    if (!responseModal.responseMessage.trim()) {
      alert('Please enter a response message');
      return;
    }

    try {
      const response = await api.put(`/requests/${responseModal.requestId}/status`, {
        status: responseModal.status,
        responseMessage: responseModal.responseMessage
      });

      if (response.data.success) {
        alert(`Request ${responseModal.status} successfully!`);
        setResponseModal({ isOpen: false, requestId: null, status: '', responseMessage: '' });
        // Refresh requests list
        fetchRequests();
      } else {
        alert('Failed to respond to request: ' + response.data.message);
      }
    } catch (error) {
      console.error('Error responding to request:', error);
      alert('Error responding to request. Please try again.');
    }
  };

  const showToast = (message, type = 'success') => {
    setToast({ message, type });
    setTimeout(() => setToast(null), 3000);
  };

  const handleLogout = () => {
    logout();
    navigate('/login');
  };

  const handleBuyNow = (request) => {
    // Navigate to payment page with request data
    navigate('/payment', { 
      state: { 
        request: {
          _id: request._id,
          listingId: request.listing?._id,
          listingTitle: request.listing?.title,
          listingImage: request.listing?.imageUrl,
          buyerId: request.buyer?._id,
          buyerName: request.buyer?.name,
          buyerEmail: request.buyer?.email,
          quantity: request.quantity || 1,
          unitPrice: request.negotiatedPrice || request.offerPrice || request.listing?.price,
          totalAmount: (request.negotiatedPrice || request.offerPrice || request.listing?.price) * (request.quantity || 1),
          message: request.message,
          negotiatedPrice: request.negotiatedPrice
        }
      }
    });
  };

  if (isLoading) {
    return (
      <div className="min-h-screen bg-green-20 flex items-center justify-center">
        <div className="text-center">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-primary-500 mx-auto mb-4"></div>
          <p className="text-ink-soft">Loading dashboard...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-green-20">
      <Navbar />

      {/* Page header */}
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pt-10">
        <div className="flex items-start justify-between flex-wrap gap-4 mb-6">
          <div>
            <div className="inline-flex items-center gap-2 font-mono text-xs font-semibold text-primary-700 bg-primary-50 px-3 py-1.5 rounded-full mb-3">
              <span className="w-1.5 h-1.5 rounded-full bg-primary-500 animate-pulse"></span>
              seller dashboard
            </div>
            <h1 className="font-display text-3xl font-bold text-ink">
              Welcome back, {user?.name || 'there'}!
            </h1>
          </div>
          <button
            onClick={handleLogout}
            className="flex items-center gap-2 px-4 py-2 text-sm font-medium text-red-600 hover:bg-red-50 rounded-lg transition-colors"
          >
            <LogOut className="h-4 w-4" />
            Logout
          </button>
        </div>

        {/* Tab navigation */}
        <div className="flex gap-2 overflow-x-auto pb-4 -mx-1 px-1 border-b border-ink/10">
          <button
            onClick={() => handleNavigation('listings')}
            className={`flex-shrink-0 flex items-center gap-2 px-4 py-2 rounded-full text-sm font-mono transition-colors ${activeSection === 'listings'
              ? 'bg-primary-500 text-white'
              : 'bg-white text-ink-soft border border-ink/15 hover:border-primary-400'
              }`}
          >
            <Package className="h-4 w-4" />
            my listings
          </button>

          <button
            onClick={() => handleNavigation('requests')}
            className={`flex-shrink-0 flex items-center gap-2 px-4 py-2 rounded-full text-sm font-mono transition-colors ${activeSection === 'requests'
              ? 'bg-primary-500 text-white'
              : 'bg-white text-ink-soft border border-ink/15 hover:border-primary-400'
              }`}
          >
            <Users className="h-4 w-4" />
            buyer requests
          </button>

          <button
            onClick={() => handleNavigation('analytics')}
            className={`flex-shrink-0 flex items-center gap-2 px-4 py-2 rounded-full text-sm font-mono transition-colors ${activeSection === 'analytics'
              ? 'bg-primary-500 text-white'
              : 'bg-white text-ink-soft border border-ink/15 hover:border-primary-400'
              }`}
          >
            <TrendingUp className="h-4 w-4" />
            analytics
          </button>

          <button
            onClick={() => handleNavigation('chats')}
            className={`flex-shrink-0 flex items-center gap-2 px-4 py-2 rounded-full text-sm font-mono transition-colors ${activeSection === 'chats'
              ? 'bg-primary-500 text-white'
              : 'bg-white text-ink-soft border border-ink/15 hover:border-primary-400'
              }`}
          >
            <MessageCircle className="h-4 w-4" />
            my chats
          </button>
        </div>
      </div>

      {/* Main Content */}
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
            {activeSection === 'listings' && (
              <>
                {/* Page Header */}
                <div className="mb-8">
                  <h1 className="font-display text-2xl font-bold text-ink mb-2">My Listings</h1>
                  <p className="text-ink-soft">Manage your waste material listings</p>
                </div>

                {showAddModal && (
                  <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4">
                    <div className="bg-white rounded-2xl border border-ink/10 max-w-lg w-full max-h-[90vh] overflow-y-auto">
                      <div className="px-6 py-4 border-b border-ink/10 flex justify-between items-center">
                        <h2 className="text-lg font-semibold text-ink">Add New Listing</h2>
                        <button
                          onClick={() => { setShowAddModal(false); resetListingForm(); }}
                          className="text-ink-soft hover:text-ink-soft"
                        >
                          <X className="h-5 w-5" />
                        </button>
                      </div>

                      <form onSubmit={handleAddListing} className="p-6 space-y-4">
                        {formError && (
                          <div className="bg-red-50 border border-red-200 text-red-600 text-sm px-3 py-2 rounded-md">
                            {formError}
                          </div>
                        )}

                        <div>
                          <label className="block text-sm font-medium text-ink">Title</label>
                          <input
                            type="text"
                            name="title"
                            required
                            value={formData.title}
                            onChange={handleListingFormChange}
                            className="mt-1 block w-full px-3 py-2 border border-ink/15 rounded-md text-sm focus:outline-none focus:ring-primary-500 focus:border-primary-500"
                            placeholder="e.g. Cardboard boxes, 20kg bundle"
                          />
                        </div>

                        <div className="grid grid-cols-2 gap-4">
                          <div>
                            <label className="block text-sm font-medium text-ink">Waste Type</label>
                            <select
                              name="wasteType"
                              required
                              value={formData.wasteType}
                              onChange={handleListingFormChange}
                              className="mt-1 block w-full px-3 py-2 border border-ink/15 rounded-md text-sm focus:outline-none focus:ring-primary-500 focus:border-primary-500"
                            >
                              <option value="">Select type</option>
                              <option value="Plastic">Plastic</option>
                              <option value="Paper">Paper</option>
                              <option value="Metal">Metal</option>
                              <option value="Textile">Textile</option>
                              <option value="E-waste">E-waste</option>
                              <option value="Construction">Construction</option>
                            </select>
                          </div>
                          <div>
                            <label className="block text-sm font-medium text-ink">Weight (kg)</label>
                            <input
                              type="number"
                              name="weight"
                              required
                              min="0.1"
                              step="0.1"
                              value={formData.weight}
                              onChange={handleListingFormChange}
                              className="mt-1 block w-full px-3 py-2 border border-ink/15 rounded-md text-sm focus:outline-none focus:ring-primary-500 focus:border-primary-500"
                            />
                          </div>
                        </div>

                        <div>
                          <label className="block text-sm font-medium text-ink">Price (₹)</label>
                          <input
                            type="number"
                            name="price"
                            required
                            min="0"
                            step="0.01"
                            value={formData.price}
                            onChange={handleListingFormChange}
                            className="mt-1 block w-full px-3 py-2 border border-ink/15 rounded-md text-sm focus:outline-none focus:ring-primary-500 focus:border-primary-500"
                          />
                        </div>

                        <div>
                          <label className="block text-sm font-medium text-ink">Description</label>
                          <textarea
                            name="description"
                            required
                            rows={3}
                            minLength={10}
                            maxLength={500}
                            value={formData.description}
                            onChange={handleListingFormChange}
                            className="mt-1 block w-full px-3 py-2 border border-ink/15 rounded-md text-sm focus:outline-none focus:ring-primary-500 focus:border-primary-500"
                            placeholder="At least 10 characters"
                          />
                        </div>

                        <div>
                          <label className="block text-sm font-medium text-ink">Location</label>
                          <input
                            type="text"
                            name="location"
                            required
                            value={formData.location}
                            onChange={handleListingFormChange}
                            className="mt-1 block w-full px-3 py-2 border border-ink/15 rounded-md text-sm focus:outline-none focus:ring-primary-500 focus:border-primary-500"
                            placeholder="City, State"
                          />
                        </div>

                        <div>
                          <label className="block text-sm font-medium text-ink">Image</label>
                          <input
                            type="file"
                            accept="image/*"
                            required
                            onChange={(e) => setImageFile(e.target.files[0] || null)}
                            className="mt-1 block w-full text-sm text-ink-soft"
                          />
                        </div>

                        <div className="flex justify-end gap-3 pt-2">
                          <button
                            type="button"
                            onClick={() => { setShowAddModal(false); resetListingForm(); }}
                            className="px-4 py-2 border border-ink/15 rounded-lg text-ink hover:bg-green-20"
                          >
                            Cancel
                          </button>
                          <button
                            type="submit"
                            disabled={submitting}
                            className="px-4 py-2.5 bg-green-900 text-white rounded-lg text-sm font-semibold hover:bg-green-500 disabled:opacity-50 transition-colors"
                          >
                            {submitting ? 'Creating...' : 'Create Listing'}
                          </button>
                        </div>
                      </form>
                    </div>
                  </div>
                )}

                {/* Listings List */}
                <div className="bg-white rounded-2xl border border-ink/10 overflow-hidden">
                  <div className="px-6 py-4 border-b border-ink/10 flex justify-between items-center">
                    <h2 className="font-display text-lg font-semibold text-ink">Your Listings</h2>
                    <button
                      onClick={() => setShowAddModal(true)}
                      className="px-4 py-2.5 bg-green-700 text-white rounded-lg text-sm font-semibold hover:bg-green-700 transition-colors"
                    >
                      Add New Listing
                    </button>
                  </div>
                  <div className="divide-y divide-ink/10">
                    {listings.length === 0 ? (
                      <div className="text-center py-12">
                        <Package className="mx-auto h-12 w-12 text-ink-soft" />
                        <h3 className="mt-2 text-sm font-medium text-ink">No listings yet</h3>
                        <p className="mt-1 text-sm text-ink-soft">Create your first listing to start selling</p>
                      </div>
                    ) : (
                      listings.map((listing) => (
                        <div key={listing._id} className="p-6 hover:bg-green-20 transition-colors">
                          <div className="flex items-start justify-between">

                            {/* LEFT: Image + Content */}
                            <div className="flex gap-4 flex-1">

                              {/* ✅ IMAGE */}
                              <img
                                src={listing.imageUrl}
                                alt={listing.title}
                                className="w-24 h-24 object-cover rounded-lg border"
                              />

                              {/* TEXT CONTENT */}
                              <div className="flex-1">
                                <h3 className="text-lg font-semibold text-ink">{listing.title}</h3>
                                <p className="text-ink-soft mt-1">{listing.description}</p>

                                <div className="mt-4 grid grid-cols-2 md:grid-cols-4 gap-4">
                                  <div>
                                    <p className="text-sm text-ink-soft">Type</p>
                                    <p className="font-medium">{listing.wasteType}</p>
                                  </div>
                                  <div>
                                    <p className="text-sm text-ink-soft">Weight</p>
                                    <p className="font-medium">{listing.weight} kg</p>
                                  </div>
                                  <div>
                                    <p className="text-sm text-ink-soft">Price</p>
                                    <p className="font-medium">₹{listing.price}</p>
                                  </div>
                                  <div>
                                    <p className="text-sm text-ink-soft">Status</p>
                                    <span className={`inline-flex px-2 py-1 text-xs font-semibold rounded-full ${listing.status === 'available' ? 'bg-primary-100 text-primary-800' :
                                        listing.status === 'sold' ? 'bg-red-100 text-red-800' :
                                          'bg-green-20-soft text-ink'
                                      }`}>
                                      {listing.status || 'available'}
                                    </span>
                                  </div>
                                </div>
                              </div>
                            </div>

                            {/* RIGHT: Actions */}
                            <div className="flex space-x-2 ml-4">
                              <button className="p-2 text-primary-600 hover:bg-primary-50 rounded-lg">
                                <Edit2 className="w-4 h-4" />
                              </button>
                              <button className="p-2 text-red-600 hover:bg-red-50 rounded-lg">
                                <Trash2 className="w-4 h-4" />
                              </button>
                            </div>

                          </div>
                        </div>
                      ))
                    )}
                  </div>
                </div>
              </>
            )}

            {activeSection === 'requests' && (
              <>
                {/* Page Header */}
                <div className="mb-8">
                  <h1 className="font-display text-2xl font-bold text-ink mb-2">Buyer Requests</h1>
                  <p className="text-ink-soft">Manage and respond to requests from buyers</p>
                </div>

                {/* Requests List */}
                <div className="bg-white rounded-2xl border border-ink/10 overflow-hidden">
                  <div className="px-6 py-4 border-b border-ink/10">
                    <h2 className="text-lg font-semibold text-ink">Buyer Requests</h2>
                  </div>
                  <div className="divide-y divide-ink/10">
                    {requests.length > 0 ? (
                      <div className="space-y-4">
                        {console.log('🔍 Rendering requests:', requests.map(r => ({ id: r._id, status: r.status, buyer: r.buyer?.name })))}
                        {requests.map((request) => (
                          <div key={request._id} className="bg-white rounded-2xl border border-ink/10 hover:border-primary-300 transition-all duration-300 overflow-hidden border border-ink/10">
                            <div className="flex flex-col lg:flex-row">
                              {/* Left Side - Request Details */}
                              <div className="flex-1 p-4">
                                {/* Header Section */}
                                <div className="flex items-start justify-between mb-4">
                                  <div className="flex items-center space-x-3">
                                    <div className="w-10 h-10 bg-gradient-to-br from-primary-500 to-purple-600 rounded-full flex items-center justify-center">
                                      <Users className="w-5 h-5 text-white" />
                                    </div>
                                    <div>
                                      <h3 className="text-lg font-bold text-ink">{request.buyer?.name}</h3>
                                      <p className="text-xs text-ink-soft">{request.buyer?.email}</p>
                                    </div>
                                  </div>
                                  <div className="text-right">
                                    <span className={`inline-flex px-3 py-1 text-xs font-semibold rounded-full ${request.status === 'pending' ? 'bg-amber-100 text-amber-800 border border-amber-200' :
                                        request.status === 'accepted' ? 'bg-primary-100 text-primary-800 border border-primary-200' :
                                          'bg-rose-100 text-rose-800 border border-rose-200'
                                      }`}>
                                      {request.status === 'pending' ? '⏳ Pending' :
                                        request.status === 'accepted' ? '✅ Accepted' : '❌ Rejected'}
                                    </span>
                                  </div>
                                </div>

                                {/* Request Details */}
                                <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mb-4">
                                  <div>
                                    <p className="text-sm font-medium text-ink">Product Image</p>
                                    {request.listing?.imageUrl ? (
                                      <img
                                        src={request.listing.imageUrl}
                                        alt={request.listing.title}
                                        className="w-20 h-20 object-cover rounded-lg border border-ink/10"
                                      />
                                    ) : (
                                      <div className="w-20 h-20 bg-green-20-soft rounded-lg flex items-center justify-center">
                                        <Package className="w-8 h-8 text-ink-soft" />
                                      </div>
                                    )}
                                  </div>
                                  <div>
                                    <p className="text-sm font-medium text-ink">Listing</p>
                                    <p className="text-sm text-ink">{request.listing?.title}</p>
                                    <p className="text-xs text-ink-soft">ID: {request.listing?._id}</p>
                                  </div>
                                  <div>
                                    <p className="text-sm font-medium text-ink">Offer Price</p>
                                    {request.negotiatedPrice ? (
                                      <div className="flex items-center space-x-2">
                                        <span className="text-sm text-ink line-through">
                                          ₹{request.offerPrice || request.listing?.price}
                                        </span>
                                        <span className="text-sm text-primary-600 font-semibold">
                                          ₹{request.negotiatedPrice}
                                        </span>
                                        <span className="bg-primary-100 text-primary-800 text-xs px-2 py-1 rounded-full">
                                          Negotiated
                                        </span>
                                      </div>
                                    ) : (
                                      <p className="text-sm text-ink">₹{request.offerPrice || request.listing?.price}</p>
                                    )}
                                  </div>
                                </div>

                                {/* Buyer Message */}
                                {request.message && (
                                  <div className="mb-4">
                                    <p className="text-sm font-medium text-ink mb-1">Buyer Message</p>
                                    <p className="text-sm text-ink-soft bg-green-20 p-3 rounded-lg">{request.message}</p>
                                  </div>
                                )}

                                {/* Response Message */}
                                {request.responseMessage && (
                                  <div className="mb-4">
                                    <p className="text-sm font-medium text-ink mb-1">Your Response</p>
                                    <p className="text-sm text-ink-soft bg-primary-50 p-3 rounded-lg">{request.responseMessage}</p>
                                  </div>
                                )}

                                {/* Timestamps */}
                                <div className="flex items-center justify-between text-xs text-ink-soft mb-4">
                                  <p>Received: {new Date(request.createdAt).toLocaleDateString()} {new Date(request.createdAt).toLocaleTimeString()}</p>
                                  {request.updatedAt && request.updatedAt !== request.createdAt && (
                                    <p>Updated: {new Date(request.updatedAt).toLocaleDateString()}</p>
                                  )}
                                </div>

                                {/* Action Buttons */}
                                {request.status === 'pending' && (
                                  <div className="flex gap-3">
                                    <button
                                      onClick={() => setResponseModal({
                                        isOpen: true,
                                        requestId: request._id,
                                        status: 'accepted',
                                        responseMessage: ''
                                      })}
                                      className="px-4 py-2 text-sm font-medium text-white bg-primary-600 border border-transparent rounded-md hover:bg-primary-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-primary-500"
                                    >
                                      Accept Request
                                    </button>
                                    <button
                                      onClick={() => setResponseModal({
                                        isOpen: true,
                                        requestId: request._id,
                                        status: 'rejected',
                                        responseMessage: ''
                                      })}
                                      className="px-4 py-2 text-sm font-medium text-white bg-red-600 border border-transparent rounded-md hover:bg-red-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-red-500"
                                    >
                                      Reject Request
                                    </button>
                                  </div>
                                )}
                                
                                {/* Debug: Show request status */}
                                <div className="text-xs text-ink-soft mt-2">
                                  Debug: Status = "{request.status}"
                                </div>
                              </div>
                            </div>
                          </div>
                        ))
                      }
                    </div>
                  ) : (
                    <div className="text-center py-12">
                      <Users className="mx-auto h-12 w-12 text-ink-soft" />
                      <h3 className="mt-2 text-sm font-medium text-ink">No requests yet</h3>
                      <p className="mt-1 text-sm text-ink-soft">When buyers send requests, they will appear here</p>
                    </div>
                  )}
                  </div>
                </div>
              </>
            )}

            {activeSection === 'analytics' && (
              <SellerAnalytics />
            )}

            {activeSection === 'chats' && (
              <>
                {/* Page Header */}
                <div className="mb-8">
                  <h1 className="font-display text-2xl font-bold text-ink mb-2">My Chats</h1>
                  <p className="text-ink-soft">View your conversations with buyers</p>
                </div>

                {/* Chats List */}
                <div className="bg-white rounded-2xl border border-ink/10 overflow-hidden">
                  <div className="px-6 py-4 border-b border-ink/10">
                    <h2 className="text-lg font-semibold text-ink">Active Conversations</h2>
                  </div>
                  <div className="divide-y divide-ink/10">
                    {chats.length === 0 ? (
                      <div className="text-center py-12">
                        <MessageCircle className="mx-auto h-12 w-12 text-ink-soft" />
                        <h3 className="mt-2 text-sm font-medium text-ink">No chats yet</h3>
                        <p className="mt-1 text-sm text-ink-soft">When buyers send requests, chats will appear here</p>
                      </div>
                    ) : (
                      chats.map((chat) => (
                        <ChatCard 
                          key={chat._id} 
                          chat={chat} 
                          onChatSelect={setSelectedChat}
                        />
                      ))
                    )}
                  </div>
                </div>
              </>
            )}

            {/* Other sections can be added here */}
      </div>

      {/* Response Modal */}
      {responseModal.isOpen && (
        <div className="fixed inset-0 z-50 overflow-y-auto">
          <div className="flex items-center justify-center min-h-screen px-4">
            <div className="fixed inset-0 bg-ink/30 bg-opacity-75" onClick={() => setResponseModal({ isOpen: false, requestId: null, status: '', responseMessage: '' })}></div>

            <div className="relative bg-white rounded-2xl border border-ink/10 max-w-md w-full p-6">
              <div className="flex items-center justify-between mb-4">
                <h3 className="text-lg font-semibold text-ink">
                  {responseModal.status === 'accepted' ? 'Accept Request' : 'Reject Request'}
                </h3>
                <button
                  onClick={() => setResponseModal({ isOpen: false, requestId: null, status: '', responseMessage: '' })}
                  className="text-ink-soft hover:text-ink-soft"
                >
                  <X className="w-5 h-5" />
                </button>
              </div>

              <div className="mb-4">
                <label className="block text-sm font-medium text-ink mb-2">
                  Response Message
                </label>
                <textarea
                  value={responseModal.responseMessage}
                  onChange={(e) => setResponseModal({ ...responseModal, responseMessage: e.target.value })}
                  className="w-full px-3 py-2 border border-ink/15 rounded-md focus:outline-none focus:ring-2 focus:ring-primary-500"
                  rows="4"
                  placeholder="Enter your response message..."
                />
              </div>

              <div className="flex gap-3">
                <button
                  onClick={() => setResponseModal({ isOpen: false, requestId: null, status: '', responseMessage: '' })}
                  className="flex-1 px-4 py-2 text-ink bg-green-20-soft border border-ink/15 rounded-md hover:bg-green-20-soft"
                >
                  Cancel
                </button>
                <button
                  onClick={handleResponseSubmit}
                  className={`flex-1 px-4 py-2 text-white rounded-md hover:opacity-90 ${responseModal.status === 'accepted'
                      ? 'bg-primary-600 hover:bg-primary-700'
                      : 'bg-red-600 hover:bg-red-700'
                    }`}
                >
                  {responseModal.status === 'accepted' ? 'Accept' : 'Reject'}
                </button>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Chat Modal */}
      {selectedChat && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50">
          <div className="w-full max-w-4xl h-[85vh] max-h-[700px] m-4">
            <ChatComponent 
              chatId={selectedChat._id} 
              onClose={() => setSelectedChat(null)} 
            />
          </div>
        </div>
      )}
    </div>
  );
};

export default SellerDashboard;