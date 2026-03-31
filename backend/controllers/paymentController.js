const stripe = require('stripe')(process.env.STRIPE_SECRET_KEY || 'sk_test_51234567890abcdef'); // Replace with your actual Stripe secret key

// @desc    Create payment intent
// @route   POST /api/payments/create-payment-intent
// @access  Private
const createPaymentIntent = async (req, res) => {
  try {
    const { amount, currency = 'inr', paymentMethodId, orderId, listingId } = req.body;
    const userId = req.user.id;

    console.log('💳 Creating payment intent:', { amount, currency, orderId, listingId, userId });

    // Validate required fields
    if (!amount || !paymentMethodId || !orderId) {
      return res.status(400).json({
        success: false,
        message: 'Missing required payment information'
      });
    }

    // Create payment intent with Stripe
    const paymentIntent = await stripe.paymentIntents.create({
      amount: Math.round(amount), // Amount in cents
      currency: currency,
      payment_method: paymentMethodId,
      confirmation_method: 'manual',
      metadata: {
        orderId: orderId,
        listingId: listingId,
        userId: userId,
      },
    });

    console.log('✅ Payment intent created:', paymentIntent.id);

    res.json({
      success: true,
      clientSecret: paymentIntent.client_secret,
    });

  } catch (error) {
    console.error('❌ Error creating payment intent:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to create payment intent',
      error: error.message
    });
  }
};

// @desc    Confirm payment and update order
// @route   POST /api/payments/confirm
// @access  Private
const confirmPayment = async (req, res) => {
  try {
    const { paymentIntentId, orderId } = req.body;
    const userId = req.user.id;

    console.log('💳 Confirming payment:', { paymentIntentId, orderId, userId });

    // Retrieve payment intent from Stripe
    const paymentIntent = await stripe.paymentIntents.retrieve(paymentIntentId);

    if (paymentIntent.status !== 'succeeded') {
      return res.status(400).json({
        success: false,
        message: 'Payment not successful'
      });
    }

    // Update order status in database
    const Order = require('../models/Order');
    await Order.findByIdAndUpdate(orderId, {
      status: 'completed',
      paymentStatus: 'paid',
      paymentIntentId: paymentIntentId,
      paidAt: new Date(),
    });

    console.log('✅ Payment confirmed and order updated:', orderId);

    res.json({
      success: true,
      message: 'Payment confirmed successfully',
      orderStatus: 'completed'
    });

  } catch (error) {
    console.error('❌ Error confirming payment:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to confirm payment',
      error: error.message
    });
  }
};

// @desc    Get payment methods for customer
// @route   GET /api/payments/methods
// @access  Private
const getPaymentMethods = async (req, res) => {
  try {
    const userId = req.user.id;

    // Get user from database to find Stripe customer ID
    const User = require('../models/User');
    const user = await User.findById(userId);

    if (!user || !user.stripeCustomerId) {
      return res.json({
        success: true,
        paymentMethods: []
      });
    }

    // Retrieve customer's payment methods from Stripe
    const paymentMethods = await stripe.paymentMethods.list({
      customer: user.stripeCustomerId,
      type: 'card',
    });

    res.json({
      success: true,
      paymentMethods: paymentMethods.data
    });

  } catch (error) {
    console.error('❌ Error fetching payment methods:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to fetch payment methods',
      error: error.message
    });
  }
};

// @desc    Create Stripe customer
// @route   POST /api/payments/create-customer
// @access  Private
const createStripeCustomer = async (req, res) => {
  try {
    const userId = req.user.id;
    const { email, name } = req.body;

    // Create customer in Stripe
    const customer = await stripe.customers.create({
      email: email,
      name: name,
      metadata: {
        userId: userId,
      },
    });

    // Update user with Stripe customer ID
    const User = require('../models/User');
    await User.findByIdAndUpdate(userId, {
      stripeCustomerId: customer.id,
    });

    console.log('✅ Stripe customer created:', customer.id);

    res.json({
      success: true,
      customerId: customer.id,
    });

  } catch (error) {
    console.error('❌ Error creating Stripe customer:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to create customer account',
      error: error.message
    });
  }
};

// @desc    Handle webhook events from Stripe
// @route   POST /api/payments/webhook
// @access  Public
const handleWebhook = async (req, res) => {
  const sig = req.headers['stripe-signature'];
  const webhookSecret = process.env.STRIPE_WEBHOOK_SECRET || 'whsec_1234567890abcdef'; // Replace with your actual webhook secret

  let event;

  try {
    event = stripe.webhooks.constructEvent(req.body, sig, webhookSecret);
  } catch (err) {
    console.log('❌ Webhook signature verification failed:', err.message);
    return res.status(400).send(`Webhook Error: ${err.message}`);
  }

  // Handle the event
  switch (event.type) {
    case 'payment_intent.succeeded':
      const paymentIntent = event.data.object;
      console.log('💳 Payment succeeded:', paymentIntent.id);
      
      // Update order status
      const Order = require('../models/Order');
      await Order.findOneAndUpdate(
        { paymentIntentId: paymentIntent.id },
        { 
          status: 'completed',
          paymentStatus: 'paid',
          paidAt: new Date(),
        }
      );
      break;

    case 'payment_intent.payment_failed':
      const failedPayment = event.data.object;
      console.log('❌ Payment failed:', failedPayment.id);
      
      // Update order status
      const failedOrder = require('../models/Order');
      await failedOrder.findOneAndUpdate(
        { paymentIntentId: failedPayment.id },
        { 
          status: 'payment_failed',
          paymentStatus: 'failed',
        }
      );
      break;

    default:
      console.log(`🔍 Unhandled event type: ${event.type}`);
  }

  // Return a 200 response to acknowledge receipt of the event
  res.json({ received: true });
};

module.exports = {
  createPaymentIntent,
  confirmPayment,
  getPaymentMethods,
  createStripeCustomer,
  handleWebhook
};
