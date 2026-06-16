// /frontend/src/components/ReportModal.jsx
import React, { useEffect } from 'react';
import dayjs from 'dayjs';

function ReportModal({ isOpen, onClose, orders, timeFilter, totalRevenue, totalOrders }) {
  useEffect(() => {
    if (isOpen) document.body.style.overflow = 'hidden';
    else document.body.style.overflow = 'unset';
    return () => { document.body.style.overflow = 'unset'; };
  }, [isOpen]);

  if (!isOpen) return null;

  const handlePrint = () => window.print();

  const getFilterLabel = () => {
    if (timeFilter === 'today') return 'Today';
    if (timeFilter === '7days') return 'Last 7 Days';
    return 'All Time';
  };

  return (
    <div className="fixed inset-0 z-[70] flex items-center justify-center bg-slate-900/80 backdrop-blur-sm p-4 print:p-0 print:bg-transparent print:backdrop-blur-none">
      
      {/* The "Paper" Container */}
      <div className="bg-white w-full max-w-5xl max-h-[90vh] overflow-y-auto rounded-2xl shadow-2xl flex flex-col print:max-w-none print:shadow-none print:h-auto print:overflow-visible">
        
        {/* Modal Header & Actions (Hidden when printing) */}
        <div className="sticky top-0 bg-slate-800 text-white border-b border-slate-700 p-4 flex justify-between items-center print:hidden rounded-t-2xl z-10 shadow-md">
          <div className="flex items-center gap-2">
            <svg xmlns="http://www.w3.org/2000/svg" width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M14.5 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V7.5L14.5 2z"/><polyline points="14 2 14 8 20 8"/><line x1="16" y1="13" x2="8" y2="13"/><line x1="16" y1="17" x2="8" y2="17"/><line x1="10" y1="9" x2="8" y2="9"/></svg>
            <h2 className="font-bold text-lg">Report Viewer</h2>
          </div>
          <div className="flex gap-3">
            <button onClick={onClose} className="bg-slate-700 hover:bg-slate-600 text-white px-4 py-2 rounded-lg font-medium transition-colors text-sm">
              Close
            </button>
            <button onClick={handlePrint} className="bg-blue-600 hover:bg-blue-500 text-white px-4 py-2 rounded-lg font-medium transition-colors flex items-center gap-2 text-sm shadow-sm">
              <svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><polyline points="6 9 6 2 18 2 18 9"/><path d="M6 18H4a2 2 0 0 1-2-2v-5a2 2 0 0 1 2-2h16a2 2 0 0 1 2 2v5a2 2 0 0 1-2 2h-2"/><rect x="6" y="14" width="12" height="8"/></svg>
              Print / Save PDF
            </button>
          </div>
        </div>

        {/* ---------------- DOCUMENT CONTENT ---------------- */}
        <div className="p-8 md:p-12 print:p-0 text-slate-900 bg-white">
          
          {/* Report Header */}
          <div className="text-center mb-10 border-b-2 border-slate-900 pb-6">
            <h1 className="text-3xl font-black uppercase tracking-widest text-slate-900">Modern Mart</h1>
            <h2 className="text-xl font-bold mt-2 text-slate-600">Official Sales Report</h2>
            <div className="flex justify-center gap-4 text-sm mt-3 text-slate-500 font-medium">
              <span>Report Period: <strong className="text-slate-800">{getFilterLabel()}</strong></span>
              <span>•</span>
              <span>Generated: <strong className="text-slate-800">{dayjs().format('DD MMM YYYY, HH:mm')}</strong></span>
            </div>
          </div>

          {/* Summary Boxes */}
          <div className="flex flex-col sm:flex-row gap-6 mb-10">
            <div className="flex-1 bg-slate-50 p-6 rounded-xl border border-slate-200 print:border-slate-300 print:bg-transparent text-center">
              <p className="text-sm font-bold text-slate-500 uppercase tracking-widest mb-1">Total Revenue</p>
              <p className="text-4xl font-black text-slate-900">${totalRevenue.toFixed(2)}</p>
            </div>
            <div className="flex-1 bg-slate-50 p-6 rounded-xl border border-slate-200 print:border-slate-300 print:bg-transparent text-center">
              <p className="text-sm font-bold text-slate-500 uppercase tracking-widest mb-1">Total Transactions</p>
              <p className="text-4xl font-black text-slate-900">{totalOrders}</p>
            </div>
          </div>

          {/* Data Table */}
          <table className="w-full text-left text-sm border-collapse">
            <thead>
              <tr className="border-b-2 border-slate-900 text-slate-800 bg-slate-50 print:bg-transparent">
                <th className="py-3 px-2 font-bold w-20">ID</th>
                <th className="py-3 px-2 font-bold w-36">Date & Time</th>
                <th className="py-3 px-2 font-bold w-40">Customer</th>
                <th className="py-3 px-2 font-bold">Items Sold</th>
                <th className="py-3 px-2 font-bold text-right w-24">Total</th>
              </tr>
            </thead>
            <tbody>
              {orders.map(order => (
                <tr key={order.id} className="border-b border-slate-200 print:border-slate-300">
                  <td className="py-3 px-2 font-mono text-slate-500">#{order.id}</td>
                  <td className="py-3 px-2">{dayjs(order.createdAt).format('DD/MM/YYYY HH:mm')}</td>
                  <td className="py-3 px-2 font-medium">{order.Customer?.name || 'Walk-in'}</td>
                  <td className="py-3 px-2 text-slate-600">
                    {order.items?.map(i => `${i.Product?.name} (x${i.quantity})`).join(', ') || '-'}
                  </td>
                  <td className="py-3 px-2 font-bold text-right">${Number(order.totalAmount).toFixed(2)}</td>
                </tr>
              ))}
              {orders.length === 0 && (
                <tr>
                  <td colSpan="5" className="py-8 text-center italic text-slate-500">No transactions recorded for this period.</td>
                </tr>
              )}
            </tbody>
          </table>

          {/* Footer */}
          <div className="mt-12 pt-6 border-t border-slate-200 text-center text-xs text-slate-400 font-medium uppercase tracking-widest">
            End of Report
          </div>

        </div>
      </div>
    </div>
  );
}

export default ReportModal;