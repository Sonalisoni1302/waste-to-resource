import React, { useState, useEffect } from 'react';
import { loadStripe } from '@stripe/stripe-js';
import { Elements, CardElement, useStripe, useElements } from '@stripe/react-stripe-js';
import { X, CreditCard, Lock, CheckCircle } from 'lucide-react';

const PaymentModal = ({ isOpen, onClose, orderData, onPaymentSuccess }) => {
  const [processing, setProcessing] = useState(false);
  const [error, setError] = useState(null);
  const [success, setSuccess] = useState(false);
  const stripe = useStripe();
  const elements = useElements();

  // Initialize Stripe with your publishable key
  const stripePromise = loadStripe('pk_test_51234567890abcdef'); // Replace with your actual Stripe publishable key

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
      const { error, paymentMethod } = await stripe.createPaymentMethod({
        type: 'card',
        card: cardElement,
      });

      if (error) {
        setError(error.message);
        setProcessing(false);
        return;
      }

      // Create payment intent on backend
      const response = await fetch('/api/payments/create-payment-intent', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          amount: orderData.totalAmount * 100, // Convert to cents
          currency: 'inr', // Indian Rupees
          paymentMethodId: paymentMethod.id,
          orderId: orderData._id,
          listingId: orderData.listingId,
        }),
      });

      const { clientSecret } = await response.json();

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
        setTimeout(() => {
          onPaymentSuccess();
          handleClose();
        }, 2000);
      }
    } catch (err) {
      setError(err.message);
    } finally {
      setProcessing(false);
    }
  };

  const handleClose = () => {
    setError(null);
    setSuccess(false);
    setProcessing(false);
    onClose();
  };

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50">
      <div className="bg-white rounded-lg p-6 max-w-md w-full mx-4 max-h-[90vh] overflow-y-auto">
        <div className="flex items-center justify-between mb-4">
          <h2 className="text-xl font-bold text-gray-900">Complete Payment</h2>
          <button
            onClick={handleClose}
            className="text-gray-400 hover:text-gray-600"
          >
            <X className="w-6 h-6" />
          </button>
        </div>

        {/* Order Summary */}
        <div className="mb-6 p-4 bg-gray-50 rounded-lg">
          <h3 className="font-semibold text-gray-900 mb-2">Order Summary</h3>
          <div className="space-y-2">
            <div className="flex justify-between">
              <span className="text-gray-600">Listing:</span>
              <span className="font-medium">{orderData.listingTitle}</span>
            </div>
            <div className="flex justify-between">
              <span className="text-gray-600">Quantity:</span>
              <span className="font-medium">{orderData.quantity}</span>
            </div>
            <div className="flex justify-between">
              <span className="text-gray-600">Unit Price:</span>
              <span className="font-medium">₹{orderData.unitPrice}</span>
            </div>
            <div className="flex justify-between text-lg font-bold text-green-600">
              <span>Total Amount:</span>
              <span>₹{orderData.totalAmount}</span>
            </div>
          </div>
        </div>

        {success ? (
          <div className="text-center py-8">
            <CheckCircle className="w-16 h-16 text-green-600 mx-auto mb-4" />
            <h3 className="text-xl font-bold text-green-600 mb-2">Payment Successful!</h3>
            <p className="text-gray-600">Your order has been confirmed. You will receive a confirmation email shortly.</p>
          </div>
        ) : (
          <form onSubmit={handleSubmit} className="space-y-4">
            {/* Card Element */}
            <div className="p-4 border border-gray-300 rounded-lg">
              <div className="flex items-center mb-3">
                <CreditCard className="w-5 h-5 text-gray-600 mr-2" />
                <label className="text-sm font-medium text-gray-700">Card Details</label>
              </div>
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
                className="p-2"
              />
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
                  Processing...
                </div>
              ) : (
                <div className="flex items-center">
                  <Lock className="w-4 h-4 mr-2" />
                  Pay ₹{orderData.totalAmount}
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
          </form>
        )}
      </div>
    </div>
  );
};

// Wrapper component to provide Stripe context
const PaymentModalWrapper = (props) => {
  const [stripePromise] = useState(() => loadStripe('pk_test_51234567890abcdef'));

  return (
    <Elements stripe={stripePromise}>
      <PaymentModal {...props} />
    </Elements>
  );
};

export default PaymentModalWrapper;
