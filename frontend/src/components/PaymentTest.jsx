import React, { useState } from 'react';
import { loadStripe } from '@stripe/stripe-js';
import { Elements, CardElement, useStripe, useElements } from '@stripe/react-stripe-js';
import { CreditCard, Lock } from 'lucide-react';

const PaymentTest = () => {
  const [amount, setAmount] = useState(1000); // ₹1000 in cents
  const [processing, setProcessing] = useState(false);
  const [error, setError] = useState(null);
  const [success, setSuccess] = useState(false);
  
  // Initialize Stripe with your publishable key
  const stripe = loadStripe('pk_test_51234567890abcdef'); // Replace with your actual Stripe publishable key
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
        amount: amount,
        currency: 'inr',
        paymentMethodId: paymentMethod.id,
        orderId: 'test-order-' + Date.now(),
        listingId: 'test-listing-id',
      });

      // Create payment intent on backend
      const response = await fetch('/api/payments/create-payment-intent', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          amount: amount,
          currency: 'inr', // Indian Rupees
          paymentMethodId: paymentMethod.id,
          orderId: 'test-order-' + Date.now(),
          listingId: 'test-listing-id',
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
        setTimeout(() => setSuccess(false), 3000);
      }
    } catch (err) {
      console.error('❌ Payment error:', err);
      setError(err.message);
    } finally {
      setProcessing(false);
    }
  };

  return (
    <div className="min-h-screen bg-gray-50 py-12 px-4">
      <div className="max-w-md mx-auto bg-white rounded-lg shadow-md p-6">
        <div className="mb-6">
          <h2 className="text-2xl font-bold text-gray-900">Test Stripe Payment</h2>
          <p className="text-gray-600">Test payment integration with Stripe</p>
        </div>

        {success && (
          <div className="mb-6 p-4 bg-green-50 border border-green-200 rounded-lg">
            <div className="flex items-center">
              <div className="flex-shrink-0">
                <svg className="h-6 w-6 text-green-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M5 13l4 4L19 7" />
                </svg>
              </div>
              <div className="ml-3">
                <p className="text-sm font-medium text-green-800">Payment Successful!</p>
                <p className="text-sm text-green-700">Test payment completed successfully.</p>
              </div>
            </div>
          </div>
        )}

        <form onSubmit={handleSubmit} className="space-y-6">
          {/* Amount */}
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">
              Amount (₹)
            </label>
            <input
              type="number"
              value={amount / 100}
              onChange={(e) => setAmount(parseInt(e.target.value) * 100)}
              className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-green-500 focus:border-green-500"
              min="1"
              step="0.01"
              required
            />
          </div>

          {/* Card Element */}
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">
              <div className="flex items-center">
                <CreditCard className="w-4 h-4 mr-2" />
                Card Information
              </div>
            </label>
            <div className="p-4 border border-gray-300 rounded-md">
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
            <div className="bg-red-50 border border-red-200 text-red-700 px-4 py-3 rounded-md">
              {error}
            </div>
          )}

          {/* Submit Button */}
          <button
            type="submit"
            disabled={processing || !stripe}
            className="w-full bg-green-600 text-white py-3 px-4 rounded-md hover:bg-green-700 disabled:opacity-50 disabled:cursor-not-allowed flex items-center justify-center"
          >
            {processing ? (
              <div className="flex items-center">
                <div className="animate-spin rounded-full h-4 w-4 border-b-2 border-white mr-2"></div>
                Processing...
              </div>
            ) : (
              <div className="flex items-center">
                <Lock className="w-4 h-4 mr-2" />
                Pay ₹{amount / 100}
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

        {/* Test Information */}
        <div className="mt-6 p-4 bg-blue-50 border border-blue-200 rounded-md">
          <h3 className="text-sm font-medium text-blue-900 mb-2">Test Information</h3>
          <div className="text-sm text-blue-700 space-y-1">
            <p>• Use test card: 4242 4242 4242 4242</p>
            <p>• Any future expiry date</p>
            <p>• Any CVC</p>
            <p>• This will create a test payment</p>
          </div>
        </div>
      </div>
    </div>
  );
};

// Wrapper component to provide Stripe context
const PaymentTestWrapper = () => {
  const [stripePromise] = useState(() => loadStripe('pk_test_51234567890abcdef'));

  return (
    <Elements stripe={stripePromise}>
      <PaymentTest />
    </Elements>
  );
};

export default PaymentTestWrapper;
