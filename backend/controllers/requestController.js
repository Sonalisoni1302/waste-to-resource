const Request = require('../models/Request');
const Listing = require('../models/Listing');
const User = require('../models/User');
const { createChatForRequest } = require('./chatController');
const { createNotification } = require('./notificationController');

// @desc    Create a new request
// @route   POST /api/requests
// @access  Private (buyer only)
const createRequest = async (req, res) => {
  try {
    console.log('🔍 Creating request for user:', req.user.id);
    console.log('📋 Request data:', req.body);

    const { listingId, message, offerPrice } = req.body;

    // Validate required fields
    if (!listingId) {
      return res.status(400).json({
        success: false,
        message: 'Listing ID is required'
      });
    }

    // Validate listing exists
    const listing = await Listing.findById(listingId);
    if (!listing) {
      return res.status(404).json({
        success: false,
        message: 'Listing not found'
      });
    }

    // Check if user is not the seller of the listing
    if (listing.seller.toString() === req.user.id) {
      return res.status(400).json({
        success: false,
        message: 'You cannot request to buy your own listing'
      });
    }

    // Check if request already exists for this buyer and listing
    const existingRequest = await Request.findOne({
      buyer: req.user.id,
      listing: listingId,
      status: { $in: ['pending', 'accepted'] }
    });

    if (existingRequest) {
      return res.status(400).json({
        success: false,
        message: 'You have already sent a request for this listing'
      });
    }

    // Get seller information
    const seller = await User.findById(listing.seller);
    if (!seller) {
      return res.status(404).json({
        success: false,
        message: 'Seller not found'
      });
    }

    // Create new request
    const request = new Request({
      buyer: req.user.id,
      seller: listing.seller,
      listing: listingId,
      message: message || '',
      offerPrice: offerPrice || listing.price,
      status: 'pending'
    });

    const savedRequest = await request.save();

    // Create notification for seller about new request
    await createNotification(
      listing.seller,
      'request',
      'New Request Received',
      `New request received for your listing: ${listing.title}`,
      savedRequest._id,
      'request',
      req.user.id,
      'buyer'
    );

    // Create chat for this request
    const chat = await createChatForRequest(
      savedRequest._id,
      req.user.id,
      listing.seller,
      listingId,
      message
    );

    // Populate request with related data
    const populatedRequest = await Request.findById(savedRequest._id)
      .populate('buyer', 'name email')
      .populate('seller', 'name email')
      .populate('listing', 'title price imageUrl');

    console.log('✅ Request created successfully:', savedRequest._id);
    console.log('✅ Chat created successfully:', chat ? chat._id : 'existing');

    res.status(201).json({
      success: true,
      message: 'Request sent successfully',
      data: populatedRequest,
      chat: chat
    });

  } catch (error) {
    console.error('❌ Error creating request:', error);
    res.status(500).json({
      success: false,
      message: 'Server error while creating request',
      error: process.env.NODE_ENV === 'development' ? error.message : undefined
    });
  }
};

// @desc    Get requests for buyer
// @route   GET /api/requests/buyer
// @access  Private (buyer only)
const getBuyerRequests = async (req, res) => {
  try {
    console.log('🔍 Fetching requests for buyer:', req.user.id);

    const requests = await Request.find({ buyer: req.user.id })
      .populate('listing', 'title price imageUrl')
      .populate('seller', 'name email')
      .sort({ createdAt: -1 });

    res.json({
      success: true,
      data: requests
    });

  } catch (error) {
    console.error('❌ Error fetching buyer requests:', error);
    res.status(500).json({
      success: false,
      message: 'Server error while fetching requests'
    });
  }
};

// @desc    Get requests for seller
// @route   GET /api/requests/seller
// @access  Private (seller only)
const getSellerRequests = async (req, res) => {
  try {
    console.log('🔍 Fetching requests for seller:', req.user.id);

    const requests = await Request.find({ seller: req.user.id })
      .populate('listing', 'title price imageUrl')
      .populate('buyer', 'name email')
      .sort({ createdAt: -1 });

    res.json({
      success: true,
      data: requests
    });

  } catch (error) {
    console.error('❌ Error fetching seller requests:', error);
    res.status(500).json({
      success: false,
      message: 'Server error while fetching requests'
    });
  }
};

// Set negotiated price for a specific request
const setNegotiatedPrice = async (req, res) => {
  try {
    const { id } = req.params;
    const { negotiatedPrice } = req.body;
    const userId = req.user.id;

    // Validate negotiated price
    if (!negotiatedPrice || negotiatedPrice <= 0) {
      return res.status(400).json({
        success: false,
        message: 'Valid negotiated price is required'
      });
    }

    // Get request with listing details
    const request = await Request.findById(id).populate('listing');

    if (!request) {
      return res.status(404).json({
        success: false,
        message: 'Request not found'
      });
    }

    // Check if user is seller of this listing
    if (request.listing.seller.toString() !== userId) {
      return res.status(403).json({
        success: false,
        message: 'Only seller can set negotiated price'
      });
    }

    // Update request with negotiated price
    const updatedRequest = await Request.findByIdAndUpdate(
      id,
      {
        negotiatedPrice: negotiatedPrice,
        isNegotiated: true,
        updatedAt: Date.now()
      },
      { new: true, runValidators: true }
    ).populate([
      { path: 'buyer', select: 'name email' },
      { path: 'seller', select: 'name email' },
      { path: 'listing', select: 'title price imageUrl' }
    ]);

    // Also update the corresponding chat with negotiated price
    const Chat = require('../models/Chat');
    await Chat.findOneAndUpdate(
      { request: id },
      {
        negotiatedPrice: negotiatedPrice,
        isNegotiated: true,
        updatedAt: Date.now()
      },
      { new: true }
    );

    // Create notification for buyer about negotiated price
    await createNotification(
      request.buyer,
      'status',
      'Price Negotiated',
      `Seller has offered a custom price of ₹${negotiatedPrice} for your request`,
      updatedRequest._id,
      'request',
      userId,
      'seller'
    );

    res.json({
      success: true,
      data: updatedRequest,
      message: 'Negotiated price set successfully'
    });
  } catch (error) {
    console.error('Error setting negotiated price:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to set negotiated price',
      error: error.message
    });
  }
};

// Create a test request for notification testing
const createTestRequest = async (req, res) => {
  try {
    const { title, message, listingId } = req.body;
    const userId = req.user.id;

    // Get listing details
    const Listing = require('../models/Listing');
    const listing = await Listing.findById(listingId);
    
    if (!listing) {
      return res.status(404).json({
        success: false,
        message: 'Listing not found'
      });
    }

    // Create test request
    const Request = require('../models/Request');
    const request = new Request({
      buyer: userId,
      seller: listing.seller,
      listing: listingId,
      message: message || 'Test request for notification system',
      status: 'pending'
    });

    await request.save();

    // Populate for response
    const populatedRequest = await Request.findById(request._id)
      .populate('buyer', 'name email')
      .populate('seller', 'name email')
      .populate('listing', 'title price imageUrl');

    // Create notification for seller
    const { createNotification } = require('./notificationController');
    await createNotification(
      listing.seller,
      'request',
      title || 'New Test Request',
      message || 'Test request created for notification testing',
      request._id,
      'request',
      userId,
      'buyer'
    );

    res.status(201).json({
      success: true,
      data: populatedRequest
    });
  } catch (error) {
    console.error('Error creating test request:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to create test request',
      error: error.message
    });
  }
};

// Get specific request by ID
const getRequestById = async (req, res) => {
  try {
    const { id } = req.params;
    const userId = req.user.id;

    const request = await Request.findById(id)
      .populate('buyer', 'name email')
      .populate('seller', 'name email')
      .populate('listing', 'title price imageUrl wasteType quantity description location');

    if (!request) {
      return res.status(404).json({
        success: false,
        message: 'Request not found'
      });
    }

    // Check if user is authorized to view this request
    if (request.buyer._id.toString() !== userId && request.seller._id.toString() !== userId) {
      return res.status(403).json({
        success: false,
        message: 'Not authorized to view this request'
      });
    }

    res.json({
      success: true,
      data: request
    });
  } catch (error) {
    console.error('Error fetching request:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to fetch request',
      error: error.message
    });
  }
};

// @desc    Update request status (accept/reject)
// @route   PUT /api/requests/:id/status
// @access  Private (seller only)
const updateRequestStatus = async (req, res) => {
  try {
    const { status, responseMessage } = req.body;
    const requestId = req.params.id;

    console.log('🔍 Updating request status:', requestId, '→', status);

    // Validate status
    if (!['accepted', 'rejected'].includes(status)) {
      return res.status(400).json({
        success: false,
        message: 'Invalid status. Must be accepted or rejected'
      });
    }

    // Find request
    const request = await Request.findById(requestId);
    if (!request) {
      return res.status(404).json({
        success: false,
        message: 'Request not found'
      });
    }

    // Verify this request belongs to the seller
    if (request.seller.toString() !== req.user.id) {
      return res.status(403).json({
        success: false,
        message: 'Access denied. This request does not belong to you'
      });
    }

    // Update request
    request.status = status;
    if (responseMessage) {
      request.responseMessage = responseMessage;
    }

    const updatedRequest = await request.save();

    // Populate with related data
    const populatedRequest = await Request.findById(updatedRequest._id)
      .populate('buyer', 'name email')
      .populate('seller', 'name email')
      .populate('listing', 'title price imageUrl');

    console.log('✅ Request status updated:', populatedRequest._id, '→', status);

    res.json({
      success: true,
      message: `Request ${status} successfully`,
      data: populatedRequest
    });

  } catch (error) {
    console.error('❌ Error updating request status:', error);
    res.status(500).json({
      success: false,
      message: 'Server error while updating request status'
    });
  }
};

module.exports = {
  createRequest,
  getBuyerRequests,
  getSellerRequests,
  updateRequestStatus,
  getRequestById,
  setNegotiatedPrice,
  createTestRequest
};
