import React, { useState, useEffect } from 'react';
import { useLocation, useNavigate } from 'react-router-dom';
import { loadStripe } from '@stripe/stripe-js';
import { Elements, CardElement, useStripe, useElements } from '@stripe/react-stripe-js';
import { ArrowLeft, CreditCard, Lock, CheckCircle, Package, User, Mail, DollarSign } from 'lucide-react';
import Navbar from '../components/Navbar';
import api from '../services/api';

const PaymentPage = () => {
  const location = useLocation();
  const navigate = useNavigate();
  const [processing, setProcessing] = useState(false);
  const [error, setError] = useState(null);
  const [success, setSuccess] = useState(false);
  const [orderData, setOrderData] = useState(null);

  // Get request data from navigation state
  useEffect(() => {
    console.log('🛒 PaymentPage - Location state:', location.state);
    
    // Handle both buyer and seller request data structures
    if (location.state?.request) {
      console.log('🛒 PaymentPage - Using seller request data:', location.state.request);
      setOrderData(location.state.request);
    } else if (location.state?.requestDetails) {
      console.log('🛒 PaymentPage - Using buyer request data:', location.state.requestDetails);
      // Convert buyer request data to expected format
      const buyerRequestData = {
        _id: location.state.requestId,
        listingId: location.state.listingId,
        listingTitle: location.state.title,
        listingImage: location.state.imageUrl,
        buyerId: location.state.buyerId,
        buyerName: location.state.buyerName,
        sellerId: location.state.sellerId,
        sellerName: location.state.sellerName,
        quantity: 1,
        unitPrice: location.state.requestDetails?.listing?.price || location.state.amount,
        totalAmount: location.state.requestDetails?.negotiatedPrice || location.state.requestDetails?.offerPrice || location.state.amount,
        message: location.state.description || '',
        ...location.state.requestDetails
      };
      setOrderData(buyerRequestData);
    } else {
      console.log('🛒 PaymentPage - No request data found, redirecting...');
      // If no request data, redirect back to appropriate dashboard
      const userRole = localStorage.getItem('userRole');
      if (userRole === 'buyer') {
        navigate('/buyer-dashboard');
      } else {
        navigate('/seller-dashboard');
      }
    }
  }, [location.state, navigate]);

  // Initialize Stripe with your publishable key
  const stripePromise = loadStripe(process.env.REACT_APP_STRIPE_PUBLISHABLE_KEY || 'pk_test_51234567890abcdef');

  if (!orderData) {
    return (
      <div className="min-h-screen bg-gray-50">
        <Navbar />
        <div className="pt-20 flex items-center justify-center">
          <div className="text-center">
            <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-green-500 mx-auto mb-4"></div>
            <p className="text-gray-600">Loading payment details...</p>
          </div>
        </div>
      </div>
    );
  }

  return (
    <Elements stripe={stripePromise}>
      <PaymentForm 
        orderData={orderData} 
        onBack={() => {
          const userRole = localStorage.getItem('userRole');
          if (userRole === 'buyer') {
            navigate('/buyer-dashboard');
          } else {
            navigate('/seller-dashboard');
          }
        }}
        onSuccess={() => {
          setSuccess(true);
          const userRole = localStorage.getItem('userRole');
          if (userRole === 'buyer') {
            setTimeout(() => navigate('/buyer-dashboard'), 3000);
          } else {
            setTimeout(() => navigate('/seller-dashboard'), 3000);
          }
        }}
      />
    </Elements>
  );
};

const PaymentForm = ({ orderData, onBack, onSuccess }) => {
  const [processing, setProcessing] = useState(false);
  const [error, setError] = useState(null);
  const [success, setSuccess] = useState(false);
  const stripe = useStripe();
  const elements = useElements();

  const handleSubmit = async (event) => {
    event.preventDefault();
    setProcessing(true);
    setError(null);

    if (!stripe || !elements) {
      setProcessing(false);
      return;
    }

    const cardElement = elements.getElement(CardElement);
    
    try {
      // Create payment method
      const { error: pmError, paymentMethod } = await stripe.createPaymentMethod({
        type: 'card',
        card: cardElement,
      });

      if (pmError) {
        setError(pmError.message);
        setProcessing(false);
        return;
      }

      console.log('💳 Creating payment intent with data:', {
        amount: orderData.totalAmount * 100,
        currency: 'inr',
        paymentMethodId: paymentMethod.id,
        orderId: 'order-' + orderData._id,
        listingId: orderData.listingId,
      });

      // Create payment intent on backend
      const response = await fetch('/api/payments/create-payment-intent', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${localStorage.getItem('token')}`,
        },
        body: JSON.stringify({
          amount: orderData.totalAmount * 100,
          currency: 'inr', // Indian Rupees
          paymentMethodId: paymentMethod.id,
          orderId: 'order-' + orderData._id,
          listingId: orderData.listingId,
        }),
      });

      if (!response.ok) {
        const errorData = await response.json();
        throw new Error(errorData.message || 'Failed to create payment intent');
      }

      const { clientSecret } = await response.json();
      console.log('✅ Payment intent created, clientSecret:', clientSecret);

      // Confirm payment
      const { error: confirmError } = await stripe.confirmCardPayment(clientSecret, {
        payment_method: {
          card: cardElement,
        },
      });

      if (confirmError) {
        setError(confirmError.message);
      } else {
        setSuccess(true);
        onSuccess();
      }
    } catch (err) {
      console.error('❌ Payment error:', err);
      setError(err.message);
    } finally {
      setProcessing(false);
    }
  };

  return (
    <div className="min-h-screen bg-gray-50">
      <Navbar />
      <div className="pt-20 pb-12 px-4">
        <div className="max-w-4xl mx-auto">
          {/* Header */}
          <div className="mb-8">
            <button
              onClick={onBack}
              className="flex items-center text-gray-600 hover:text-gray-900 mb-4"
            >
              <ArrowLeft className="w-5 h-5 mr-2" />
              Back to Dashboard
            </button>
            <h1 className="text-3xl font-bold text-gray-900">Complete Payment</h1>
            <p className="text-gray-600 mt-2">Secure payment processing for your order</p>
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
            {/* Order Summary */}
            <div className="bg-white rounded-lg shadow-md p-6">
              <h2 className="text-xl font-bold text-gray-900 mb-6">Order Summary</h2>
              
              {/* Product Details */}
              <div className="mb-6">
                <div className="flex items-start space-x-4">
                  {orderData.listingImage ? (
                    <img
                      src={orderData.listingImage}
                      alt={orderData.listingTitle}
                      className="w-20 h-20 object-cover rounded-lg border border-gray-200"
                    />
                  ) : (
                    <div className="w-20 h-20 bg-gray-200 rounded-lg flex items-center justify-center">
                      <Package className="w-8 h-8 text-gray-400" />
                    </div>
                  )}
                  <div className="flex-1">
                    <h3 className="font-semibold text-gray-900">{orderData.listingTitle}</h3>
                    <p className="text-sm text-gray-500">Listing ID: {orderData.listingId}</p>
                    <p className="text-sm text-gray-500">Request ID: {orderData._id}</p>
                  </div>
                </div>
              </div>

              {/* Buyer Information */}
              <div className="mb-6 p-4 bg-gray-50 rounded-lg">
                <h3 className="font-semibold text-gray-900 mb-3 flex items-center">
                  <User className="w-4 h-4 mr-2" />
                  Buyer Information
                </h3>
                <div className="space-y-2">
                  <div className="flex items-center text-sm">
                    <User className="w-4 h-4 mr-2 text-gray-400" />
                    <span className="text-gray-600">Name:</span>
                    <span className="ml-2 font-medium">{orderData.buyerName}</span>
                  </div>
                  <div className="flex items-center text-sm">
                    <Mail className="w-4 h-4 mr-2 text-gray-400" />
                    <span className="text-gray-600">Email:</span>
                    <span className="ml-2 font-medium">{orderData.buyerEmail}</span>
                  </div>
                </div>
              </div>

              {/* Pricing Details */}
              <div className="mb-6">
                <h3 className="font-semibold text-gray-900 mb-3 flex items-center">
                  <DollarSign className="w-4 h-4 mr-2" />
                  Pricing Details
                </h3>
                <div className="space-y-2">
                  <div className="flex justify-between text-sm">
                    <span className="text-gray-600">Quantity:</span>
                    <span className="font-medium">{orderData.quantity}</span>
                  </div>
                  <div className="flex justify-between text-sm">
                    <span className="text-gray-600">Unit Price:</span>
                    <span className="font-medium">₹{orderData.unitPrice}</span>
                  </div>
                  {orderData.negotiatedPrice && (
                    <div className="flex justify-between text-sm">
                      <span className="text-gray-600">Negotiated Price:</span>
                      <span className="font-medium text-green-600">₹{orderData.negotiatedPrice}</span>
                    </div>
                  )}
                  <div className="border-t pt-2 mt-2">
                    <div className="flex justify-between text-lg font-bold text-green-600">
                      <span>Total Amount:</span>
                      <span>₹{orderData.totalAmount}</span>
                    </div>
                  </div>
                </div>
              </div>

              {/* Buyer Message */}
              {orderData.message && (
                <div className="mb-6">
                  <h3 className="font-semibold text-gray-900 mb-2">Buyer Message</h3>
                  <p className="text-sm text-gray-600 bg-gray-50 p-3 rounded-lg">{orderData.message}</p>
                </div>
              )}
            </div>

            {/* Payment Form */}
            <div className="bg-white rounded-lg shadow-md p-6">
              {success ? (
                <div className="text-center py-8">
                  <CheckCircle className="w-16 h-16 text-green-600 mx-auto mb-4" />
                  <h3 className="text-xl font-bold text-green-600 mb-2">Payment Successful!</h3>
                  <p className="text-gray-600 mb-4">Your order has been confirmed. You will receive a confirmation email shortly.</p>
                  <p className="text-sm text-gray-500">Redirecting to dashboard...</p>
                </div>
              ) : (
                <form onSubmit={handleSubmit} className="space-y-6">
                  <h2 className="text-xl font-bold text-gray-900">Payment Information</h2>

                  {/* Card Element */}
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-2">
                      <div className="flex items-center">
                        <CreditCard className="w-4 h-4 mr-2" />
                        Card Information
                      </div>
                    </label>
                    <div className="p-4 border border-gray-300 rounded-lg">
                      <CardElement
                        options={{
                          style: {
                            base: {
                              fontSize: '16px',
                              color: '#424770',
                              '::placeholder': {
                                color: '#aab7c4',
                              },
                            },
                          },
                          hidePostalCode: true,
                        }}
                      />
                    </div>
                  </div>

                  {/* Error Display */}
                  {error && (
                    <div className="bg-red-50 border border-red-200 text-red-700 px-4 py-3 rounded-lg">
                      {error}
                    </div>
                  )}

                  {/* Submit Button */}
                  <button
                    type="submit"
                    disabled={processing || !stripe}
                    className="w-full bg-green-600 text-white py-3 px-4 rounded-lg hover:bg-green-700 disabled:opacity-50 disabled:cursor-not-allowed flex items-center justify-center"
                  >
                    {processing ? (
                      <div className="flex items-center">
                        <div className="animate-spin rounded-full h-4 w-4 border-b-2 border-white mr-2"></div>
                        Processing Payment...
                      </div>
                    ) : (
                      <div className="flex items-center">
                        <Lock className="w-4 h-4 mr-2" />
                        Proceed Payment - ₹{orderData.totalAmount}
                      </div>
                    )}
                  </button>

                  {/* Security Notice */}
                  <div className="text-center text-xs text-gray-500 mt-4">
                    <div className="flex items-center justify-center">
                      <Lock className="w-3 h-3 mr-1" />
                      Your payment information is secure and encrypted
                    </div>
                  </div>

                  {/* Test Information */}
                  <div className="p-4 bg-blue-50 border border-blue-200 rounded-lg">
                    <h3 className="text-sm font-medium text-blue-900 mb-2">Test Information</h3>
                    <div className="text-sm text-blue-700 space-y-1">
                      <p>• Use test card: 4242 4242 4242 4242</p>
                      <p>• Any future expiry date</p>
                      <p>• Any CVC</p>
                      <p>• This will create a test payment</p>
                    </div>
                  </div>
                </form>
              )}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default PaymentPage;
