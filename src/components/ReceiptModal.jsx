// /frontend/src/components/ReceiptModal.jsx

import React from "react";
import dayjs from "dayjs";

function ReceiptModal({ isOpen, onClose, orderData }) {
  if (!isOpen || !orderData) return null;

  const handlePrint = () => window.print();

  return (
    <div className="fixed inset-0 bg-slate-900/40 backdrop-blur-sm flex items-center justify-center z-50 print:bg-transparent print:backdrop-blur-none">
      <div className="bg-white w-full max-w-sm mx-4 rounded-2xl shadow-2xl overflow-hidden flex flex-col print:shadow-none print:w-full print:max-w-none">
        <div className="p-8 pb-4 print:p-0">
          <div className="text-center mb-6 border-b-2 border-dashed border-slate-200 pb-6">
            <h2 className="text-2xl font-black text-slate-800 tracking-tighter uppercase">
              BLUE Ocean Mart
            </h2>
            <p className="text-slate-500 text-sm mt-1">Phnom Penh, Cambodia</p>
          </div>

          <div className="flex justify-between text-xs text-slate-500 mb-2 font-medium">
            <span>Date: {dayjs().format("DD MMM YYYY")}</span>
            <span>Time: {dayjs().format("HH:mm")}</span>
          </div>
          <div className="flex justify-between text-xs text-slate-500 mb-4 font-medium pb-4 border-b-2 border-dashed border-slate-200">
            <span>
              Customer:{" "}
              <span className="font-bold text-slate-700">
                {orderData.customerName}
              </span>
            </span>
            {/* NEW: Cashier Name on Receipt */}
            <span className="text-xs font-bold text-slate-600">
              Served by: {orderData?.cashierName || "Staff"}
            </span>
          </div>

          <table className="w-full text-sm mb-6">
            <thead>
              <tr className="border-b border-slate-200 text-slate-400">
                <th className="text-left pb-2 font-medium">Item</th>
                <th className="text-center pb-2 font-medium">Qty</th>
                <th className="text-right pb-2 font-medium">Price</th>
              </tr>
            </thead>
            <tbody>
              {orderData.cart.map((item, index) => (
                <tr key={index}>
                  <td className="py-2 text-slate-800 font-medium">
                    {item.name}
                  </td>
                  <td className="py-2 text-center text-slate-600">
                    {item.quantity}
                  </td>
                  <td className="py-2 text-right text-slate-800 font-bold">
                    ${(item.price * item.quantity).toFixed(2)}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>

          <div className="border-t-2 border-dashed border-slate-200 pt-4 mb-8">
            <div className="flex justify-between items-center mb-2 text-sm">
              <span className="text-slate-500 font-medium">Subtotal</span>
              <span className="text-slate-800 font-bold">
                ${orderData.subtotal.toFixed(2)}
              </span>
            </div>
            {orderData.discountAmount > 0 && (
              <div className="flex justify-between items-center mb-2 text-sm text-green-600">
                <span className="font-medium">VIP Discount</span>
                <span className="font-bold">
                  -${orderData.discountAmount.toFixed(2)}
                </span>
              </div>
            )}
            <div className="flex justify-between items-center mt-4 pt-4 border-t border-slate-100">
              <span className="text-slate-500 font-medium uppercase tracking-wider text-sm">
                Total Paid
              </span>
              <span className="text-2xl font-black text-slate-800">
                ${orderData.total.toFixed(2)}
              </span>
            </div>
          </div>

          <div className="text-center text-slate-400 text-xs font-medium uppercase tracking-widest pb-4">
            Thank you for your business
          </div>
        </div>

        <div className="bg-slate-50 p-4 flex gap-3 print:hidden">
          <button
            onClick={onClose}
            className="flex-1 bg-white border border-slate-200 hover:bg-slate-100 text-slate-600 font-bold py-3 px-4 rounded-xl transition-colors"
          >
            New Order
          </button>
          <button
            onClick={handlePrint}
            className="flex-1 bg-blue-600 hover:bg-blue-700 text-white font-bold py-3 px-4 rounded-xl transition-colors"
          >
            Print Receipt
          </button>
        </div>
      </div>
    </div>
  );
}

export default ReceiptModal;
