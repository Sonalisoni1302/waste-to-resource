const express = require('express');
const { protect } = require('../middleware/auth');
const router = express.Router();

// Import controller
const {
  createPaymentIntent,
  confirmPayment,
  getPaymentMethods,
  createStripeCustomer,
  handleWebhook
} = require('../controllers/paymentController');

// Apply authentication to all routes except webhook
router.use((req, res, next) => {
  if (req.path === '/webhook') {
    return next();
  }
  protect(req, res, next);
});

// @route   POST /api/payments/create-payment-intent
// @desc    Create payment intent for Stripe
// @access  Private
router.post('/create-payment-intent', createPaymentIntent);

// @route   POST /api/payments/confirm
// @desc    Confirm payment and update order
// @access  Private
router.post('/confirm', confirmPayment);

// @route   GET /api/payments/methods
// @desc    Get customer's payment methods
// @access  Private
router.get('/methods', getPaymentMethods);

// @route   POST /api/payments/create-customer
// @desc    Create Stripe customer account
// @access  Private
router.post('/create-customer', createStripeCustomer);

// @route   POST /api/payments/webhook
// @desc    Handle Stripe webhook events
// @access  Public
router.post('/webhook', handleWebhook);

module.exports = router;
