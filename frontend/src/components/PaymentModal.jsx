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
    <div className="fixed inset-0 bg-ink/30 flex items-center justify-center z-50 p-4">
      <div className="bg-white rounded-2xl border border-ink/10 p-6 max-w-md w-full max-h-[90vh] overflow-y-auto">
        <div className="flex items-center justify-between mb-5">
          <h2 className="font-display text-xl font-bold text-ink">Complete Payment</h2>
          <button
            onClick={handleClose}
            className="text-ink-soft hover:text-ink transition-colors"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Order Summary */}
        <div className="mb-6 p-4 bg-paper rounded-lg border border-ink/10">
          <h3 className="font-mono text-xs font-semibold text-ink-soft uppercase tracking-wide mb-3">Order Summary</h3>
          <div className="space-y-2">
            <div className="flex justify-between text-sm">
              <span className="text-ink-soft">Listing</span>
              <span className="font-medium text-ink">{orderData.listingTitle}</span>
            </div>
            <div className="flex justify-between text-sm">
              <span className="text-ink-soft">Quantity</span>
              <span className="font-medium text-ink">{orderData.quantity}</span>
            </div>
            <div className="flex justify-between text-sm">
              <span className="text-ink-soft">Unit Price</span>
              <span className="font-medium text-ink">₹{orderData.unitPrice}</span>
            </div>
            <div className="flex justify-between pt-2 mt-2 border-t border-ink/10">
              <span className="font-semibold text-ink">Total Amount</span>
              <span className="font-display text-lg font-bold text-primary-600">₹{orderData.totalAmount}</span>
            </div>
          </div>
        </div>

        {success ? (
          <div className="text-center py-8">
            <div className="mx-auto w-14 h-14 rounded-full bg-primary-50 text-primary-600 flex items-center justify-center mb-4">
              <CheckCircle className="w-7 h-7" />
            </div>
            <h3 className="font-display text-xl font-bold text-ink mb-2">Payment Successful!</h3>
            <p className="text-sm text-ink-soft">Your order has been confirmed. You will receive a confirmation email shortly.</p>
          </div>
        ) : (
          <form onSubmit={handleSubmit} className="space-y-4">
            {/* Card Element */}
            <div className="p-4 border border-ink/15 rounded-lg bg-paper">
              <div className="flex items-center gap-2 mb-3">
                <CreditCard className="w-4 h-4 text-ink-soft" />
                <label className="text-sm font-medium text-ink">Card Details</label>
              </div>
              <CardElement
                options={{
                  style: {
                    base: {
                      fontSize: '16px',
                      color: '#22281F',
                      '::placeholder': {
                        color: '#5B6255',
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
              <div className="bg-red-50 border border-red-200 text-red-600 text-sm px-4 py-3 rounded-lg">
                {error}
              </div>
            )}

            {/* Submit Button */}
            <button
              type="submit"
              disabled={processing || !stripe}
              className="w-full flex items-center justify-center gap-2 bg-rust-500 text-white py-3 px-4 rounded-lg text-sm font-semibold hover:bg-rust-600 disabled:opacity-50 disabled:cursor-not-allowed transition-colors"
            >
              {processing ? (
                <>
                  <div className="animate-spin rounded-full h-4 w-4 border-b-2 border-white"></div>
                  Processing...
                </>
              ) : (
                <>
                  <Lock className="w-4 h-4" />
                  Pay ₹{orderData.totalAmount}
                </>
              )}
            </button>

            {/* Security Notice */}
            <div className="flex items-center justify-center gap-1.5 font-mono text-xs text-ink-soft pt-1">
              <Lock className="w-3 h-3" />
              Your payment information is secure and encrypted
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