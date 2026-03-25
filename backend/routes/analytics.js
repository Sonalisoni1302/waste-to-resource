const express = require('express');
const { protect } = require('../middleware/auth');
const router = express.Router();

// Import controller
const {
  getSellerAnalytics,
  getSampleAnalytics
} = require('../controllers/analyticsController');

// Apply authentication to all routes
router.use(protect);

// @route   GET /api/analytics/seller
// @desc    Get seller analytics data
// @access  Private (seller only)
router.get('/seller', getSellerAnalytics);

// @route   GET /api/analytics/sample
// @desc    Get sample analytics data for testing
// @access  Private
router.get('/sample', getSampleAnalytics);

module.exports = router;
