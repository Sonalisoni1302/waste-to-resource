const Request = require('../models/Request');
const Order = require('../models/Order');
const Listing = require('../models/Listing');

// @desc    Get seller analytics data
// @route   GET /api/analytics/seller
// @access  Private (seller only)
const getSellerAnalytics = async (req, res) => {
  try {
    const { period = 'monthly', year, month } = req.query;
    const sellerId = req.user.id;
    
    console.log('🔍 Fetching seller analytics:', { sellerId, period, year, month });

    // Validate seller role
    if (req.user.role !== 'seller') {
      return res.status(403).json({
        success: false,
        message: 'Only sellers can access analytics data'
      });
    }

    // Get seller's listings
    const sellerListings = await Listing.find({ seller: sellerId }).select('_id');
    
    if (sellerListings.length === 0) {
      console.log('📊 No listings found for seller, returning empty analytics');
      return res.json({
        success: true,
        data: {
          requests: [],
          payments: [],
          summary: {
            totalRequests: 0,
            totalRevenue: 0,
            successfulPayments: 0,
            conversionRate: 0
          }
        }
      });
    }

    const listingIds = sellerListings.map(listing => listing._id);
    console.log('📦 Found listings:', listingIds.length);

    // Generate period labels
    const periodLabels = generatePeriodLabels(period, year, month);
    console.log('📅 Period labels:', periodLabels);

    // Fetch requests data for each period
    const requestsData = await Promise.all(
      periodLabels.map(async (label, index) => {
        const periodStart = getPeriodStart(period, year, month, index);
        const periodEnd = getPeriodEnd(period, year, month, index);

        const requests = await Request.countDocuments({
          listing: { $in: listingIds },
          createdAt: { $gte: periodStart, $lte: periodEnd }
        });

        return {
          period: label,
          requests: requests
        };
      })
    );

    // Fetch payments data for each period
    const paymentsData = await Promise.all(
      periodLabels.map(async (label, index) => {
        const periodStart = getPeriodStart(period, year, month, index);
        const periodEnd = getPeriodEnd(period, year, month, index);

        const orders = await Order.find({
          listingId: { $in: listingIds },
          status: 'completed',
          createdAt: { $gte: periodStart, $lte: periodEnd }
        });

        const revenue = orders.reduce((sum, order) => sum + (order.totalAmount || 0), 0);
        const payments = orders.length;

        return {
          period: label,
          revenue: revenue,
          payments: payments
        };
      })
    );

    // Calculate summary statistics
    const totalRequests = requestsData.reduce((sum, item) => sum + item.requests, 0);
    const totalRevenue = paymentsData.reduce((sum, item) => sum + item.revenue, 0);
    const successfulPayments = paymentsData.reduce((sum, item) => sum + item.payments, 0);
    const conversionRate = totalRequests > 0 ? (successfulPayments / totalRequests * 100) : 0;

    const summary = {
      totalRequests,
      totalRevenue,
      successfulPayments,
      conversionRate
    };

    console.log('✅ Analytics data fetched:', {
      totalRequests,
      totalRevenue,
      successfulPayments,
      conversionRate: conversionRate.toFixed(1) + '%',
      periods: periodLabels.length
    });

    res.json({
      success: true,
      data: {
        requests: requestsData,
        payments: paymentsData,
        summary
      }
    });

  } catch (error) {
    console.error('❌ Error fetching seller analytics:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to fetch analytics data',
      error: error.message
    });
  }
};

// Helper function to generate period labels
const generatePeriodLabels = (period, year, month) => {
  const labels = [];
  
  if (period === 'yearly') {
    // For yearly view, show all 12 months
    const months = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];
    return months;
  } else {
    // For monthly view, show weeks (more manageable than days)
    const daysInMonth = new Date(year, month, 0).getDate();
    const weeksCount = Math.ceil(daysInMonth / 7);
    
    for (let i = 1; i <= weeksCount; i++) {
      labels.push(`Week ${i}`);
    }
    return labels;
  }
};

// Helper function to get period start date
const getPeriodStart = (period, year, month, index) => {
  const start = new Date();
  
  if (period === 'yearly') {
    start.setFullYear(year, index, 1);
    start.setHours(0, 0, 0, 0);
  } else {
    // For monthly view, calculate week start
    start.setFullYear(year, month - 1, (index * 7) + 1);
    start.setHours(0, 0, 0, 0);
  }
  
  return start;
};

// Helper function to get period end date
const getPeriodEnd = (period, year, month, index) => {
  const end = new Date();
  
  if (period === 'yearly') {
    end.setFullYear(year, index + 1, 0); // Last day of the month
    end.setHours(23, 59, 59, 999);
  } else {
    // For monthly view, calculate week end
    const weekStart = (index * 7) + 1;
    const weekEnd = Math.min(weekStart + 6, new Date(year, month, 0).getDate());
    end.setFullYear(year, month - 1, weekEnd);
    end.setHours(23, 59, 59, 999);
  }
  
  return end;
};

// @desc    Get sample analytics data for testing
// @route   GET /api/analytics/sample
// @access  Private
const getSampleAnalytics = async (req, res) => {
  try {
    const sampleData = {
      requests: [
        { period: 'Week 1', requests: 12 },
        { period: 'Week 2', requests: 18 },
        { period: 'Week 3', requests: 15 },
        { period: 'Week 4', requests: 22 }
      ],
      payments: [
        { period: 'Week 1', revenue: 45000, payments: 8 },
        { period: 'Week 2', revenue: 67000, payments: 12 },
        { period: 'Week 3', revenue: 55000, payments: 10 },
        { period: 'Week 4', revenue: 89000, payments: 15 }
      ],
      summary: {
        totalRequests: 67,
        totalRevenue: 256000,
        successfulPayments: 45,
        conversionRate: 67.2
      }
    };

    res.json({
      success: true,
      data: sampleData
    });
  } catch (error) {
    console.error('❌ Error fetching sample analytics:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to fetch sample analytics data'
    });
  }
};

module.exports = {
  getSellerAnalytics,
  getSampleAnalytics
};
