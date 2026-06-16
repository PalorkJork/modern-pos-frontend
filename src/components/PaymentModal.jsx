// /frontend/src/components/PaymentModal.jsx

import React, { useState } from 'react';

function PaymentModal({ isOpen, onClose, totalAmount, onConfirmPayment }) {
  const [paymentMethod, setPaymentMethod] = useState('cash'); // 'cash' or 'khqr'
  const [isProcessing, setIsProcessing] = useState(false);

  if (!isOpen) return null;

  const handleConfirm = () => {
    setIsProcessing(true);
    // Simulate a brief network delay for realism
    setTimeout(() => {
      setIsProcessing(false);
      onConfirmPayment(paymentMethod); 
    }, 800);
  };

  // Generate a dummy QR code URL that includes the total amount
  const dummyQrUrl = `https://api.qrserver.com/v1/create-qr-code/?size=250x250&data=KHQR_PAYMENT_$${totalAmount.toFixed(2)}`;

  return (
    <div className="fixed inset-0 bg-slate-900/50 backdrop-blur-sm flex items-center justify-center z-50">
      <div className="bg-white w-full max-w-md mx-4 rounded-2xl shadow-2xl overflow-hidden flex flex-col animate-in fade-in zoom-in duration-200">
        
        <div className="p-6 border-b border-slate-100 bg-slate-50 text-center">
          <h2 className="text-xl font-bold text-slate-800">Select Payment Method</h2>
          <p className="text-slate-500 text-sm mt-1">Total Due: <span className="font-bold text-blue-600">${totalAmount.toFixed(2)}</span></p>
        </div>

        <div className="p-6">
          {/* Payment Toggles */}
          <div className="flex gap-4 mb-6">
            <button 
              onClick={() => setPaymentMethod('cash')}
              className={`flex-1 py-3 px-4 rounded-xl font-bold border-2 transition-all ${paymentMethod === 'cash' ? 'border-blue-600 bg-blue-50 text-blue-700' : 'border-slate-200 bg-white text-slate-500 hover:border-slate-300'}`}
            >
              💵 Cash
            </button>
            <button 
              onClick={() => setPaymentMethod('khqr')}
              className={`flex-1 py-3 px-4 rounded-xl font-bold border-2 transition-all ${paymentMethod === 'khqr' ? 'border-red-500 bg-red-50 text-red-600' : 'border-slate-200 bg-white text-slate-500 hover:border-slate-300'}`}
            >
              📱 KHQR
            </button>
          </div>

          {/* Dynamic Payment UI */}
          {paymentMethod === 'cash' ? (
            <div className="bg-slate-50 rounded-xl p-6 text-center border border-slate-100">
              <div className="text-4xl mb-3">💵</div>
              <h3 className="font-bold text-slate-700 mb-1">Receive Cash</h3>
              <p className="text-sm text-slate-500">Collect ${totalAmount.toFixed(2)} from the customer.</p>
            </div>
          ) : (
            <div className="bg-slate-50 rounded-xl p-6 text-center border border-slate-100 flex flex-col items-center">
              <div className="bg-white p-2 rounded-xl shadow-sm mb-3">
                <img src={dummyQrUrl} alt="KHQR Code" className="w-40 h-40" />
              </div>
              <h3 className="font-bold text-slate-700 mb-1">Scan to Pay</h3>
              <p className="text-sm text-slate-500">Customer can scan using ABA, ACLEDA, etc.</p>
            </div>
          )}
        </div>

        <div className="p-4 bg-slate-50 border-t border-slate-100 flex gap-3">
          <button 
            onClick={onClose}
            disabled={isProcessing}
            className="flex-1 bg-white border border-slate-200 hover:bg-slate-100 text-slate-600 font-bold py-3 px-4 rounded-xl transition-colors disabled:opacity-50"
          >
            Cancel
          </button>
          <button 
            onClick={handleConfirm}
            disabled={isProcessing}
            className="flex-1 bg-blue-600 hover:bg-blue-700 text-white font-bold py-3 px-4 rounded-xl transition-colors disabled:opacity-50"
          >
            {isProcessing ? 'Processing...' : 'Confirm Received'}
          </button>
        </div>
        
      </div>
    </div>
  );
}

export default PaymentModal;