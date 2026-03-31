import React from 'react';
import Navbar from '../components/Navbar';
import PaymentTestWrapper from '../components/PaymentTest';

const PaymentTestPage = () => {
  return (
    <div className="min-h-screen bg-gray-50">
      <Navbar />
      <div className="pt-20">
        <PaymentTestWrapper />
      </div>
    </div>
  );
};

export default PaymentTestPage;
