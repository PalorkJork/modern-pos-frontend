// /frontend/src/pages/Dashboard.jsx
import React, { useState, useEffect } from 'react';
import axios from 'axios';
import { BarChart, Bar, XAxis, YAxis, Tooltip, ResponsiveContainer, CartesianGrid } from 'recharts';
import dayjs from 'dayjs';
import isBetween from 'dayjs/plugin/isBetween';
import ReportModal from '../components/ReportModal';
import ReceiptModal from '../components/ReceiptModal';

dayjs.extend(isBetween);

function Dashboard() {
  const [allOrders, setAllOrders] = useState([]);
  const [timeFilter, setTimeFilter] = useState('7days'); 
  const [showReport, setShowReport] = useState(false);

  const [selectedReceiptData, setSelectedReceiptData] = useState(null);

  const fetchOrders = async () => {
    try {
      const response = await axios.get('http://localhost:5000/api/orders');
      setAllOrders(response.data);
    } catch (error) {
      console.error("Error fetching orders:", error);
    }
  };

  useEffect(() => { fetchOrders(); }, []);

  const handleRowDoubleClick = (order) => {
    // Format the database order to match what ReceiptModal expects
    setSelectedReceiptData({
      cart: order.items.map(item => ({
        name: item.Product?.name || 'Deleted Item',
        quantity: item.quantity,
        price: item.priceAtPurchase // Historical price!
      })),
      subtotal: parseFloat(order.totalAmount), // Using total as subtotal for simple history viewing
      discountAmount: 0, 
      total: parseFloat(order.totalAmount),
      customerName: order.Customer?.name || 'Walk-in Customer'
    });
  };

  const filteredOrders = allOrders.filter(order => {
    const orderDate = dayjs(order.createdAt);
    const today = dayjs();
    if (timeFilter === 'today') return orderDate.isSame(today, 'day');
    if (timeFilter === '7days') return orderDate.isAfter(today.subtract(7, 'day'));
    return true; 
  });

  const chartDataMap = {};
  filteredOrders.forEach(order => {
    const key = timeFilter === 'today' 
      ? dayjs(order.createdAt).format('HH:00') 
      : dayjs(order.createdAt).format('MMM DD');
    if (!chartDataMap[key]) chartDataMap[key] = 0;
    chartDataMap[key] += parseFloat(order.totalAmount);
  });

  const chartData = Object.keys(chartDataMap).map(key => ({
    time: key, total: Number(chartDataMap[key].toFixed(2))
  })).reverse(); 

  const totalRevenue = filteredOrders.reduce((sum, order) => sum + parseFloat(order.totalAmount), 0);
  const totalOrders = filteredOrders.length;

  return (
    <>
      <ReportModal 
        isOpen={showReport} 
        onClose={() => setShowReport(false)} 
        orders={filteredOrders} 
        timeFilter={timeFilter} 
        totalRevenue={totalRevenue} 
        totalOrders={totalOrders} 
      />

      <ReceiptModal 
    isOpen={!!selectedReceiptData} 
    onClose={() => setSelectedReceiptData(null)} 
    orderData={selectedReceiptData} 
  />

      <div className="max-w-6xl mx-auto print:hidden">
        
        {/* Dashboard Header */}
        <div className="flex flex-col md:flex-row justify-between items-start md:items-center mb-8 gap-4">
          <div>
            <h1 className="text-3xl font-bold text-slate-800 dark:text-white">Sales Dashboard</h1>
            <p className="text-slate-500 dark:text-slate-400 mt-1">Track revenue and view recent transactions.</p>
          </div>
          
          <div className="flex gap-3">
            <select 
              value={timeFilter} 
              onChange={(e) => setTimeFilter(e.target.value)}
              className="px-4 py-2.5 rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 text-slate-700 dark:text-slate-200 focus:outline-none focus:ring-2 focus:ring-blue-500 transition-colors font-medium cursor-pointer shadow-sm"
            >
              <option value="today">Today</option>
              <option value="7days">Last 7 Days</option>
              <option value="all">All Time</option>
            </select>
            
            <button 
              onClick={() => setShowReport(true)}
              className="bg-indigo-600 hover:bg-indigo-700 text-white font-medium py-2.5 px-5 rounded-lg transition-colors shadow-sm flex items-center gap-2"
            >
              <svg xmlns="http://www.w3.org/2000/svg" width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M14.5 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V7.5L14.5 2z"/><polyline points="14 2 14 8 20 8"/><line x1="16" y1="13" x2="8" y2="13"/><line x1="16" y1="17" x2="8" y2="17"/><line x1="10" y1="9" x2="8" y2="9"/></svg>
              View Report
            </button>
          </div>
        </div>

        {/* Summary Metric Cards */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6 mb-8">
          <div className="bg-white dark:bg-slate-800 p-6 rounded-2xl shadow-sm border border-slate-100 dark:border-slate-700">
            <h3 className="text-sm font-bold text-slate-500 dark:text-slate-400 uppercase tracking-wider mb-1">Total Revenue</h3>
            <p className="text-4xl font-black text-blue-600 dark:text-blue-400">${totalRevenue.toFixed(2)}</p>
          </div>
          <div className="bg-white dark:bg-slate-800 p-6 rounded-2xl shadow-sm border border-slate-100 dark:border-slate-700">
            <h3 className="text-sm font-bold text-slate-500 dark:text-slate-400 uppercase tracking-wider mb-1">Total Orders</h3>
            <p className="text-4xl font-black text-slate-800 dark:text-white">{totalOrders}</p>
          </div>
        </div>
        
        {/* Revenue Graph */}
        <div className="bg-white dark:bg-slate-800 p-6 rounded-2xl shadow-sm border border-slate-100 dark:border-slate-700 mb-8 h-96">
          <h2 className="text-lg font-bold text-slate-800 dark:text-white mb-6">Revenue Timeline</h2>
          <ResponsiveContainer width="100%" height="100%">
            <BarChart data={chartData}>
              <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#cbd5e1" opacity={0.3} />
              <XAxis dataKey="time" stroke="#64748b" tick={{fill: '#64748b'}} />
              <YAxis stroke="#64748b" tickFormatter={(value) => `$${value}`} tick={{fill: '#64748b'}} />
              <Tooltip 
                formatter={(value) => [`$${value}`, "Revenue"]}
                cursor={{fill: 'rgba(148, 163, 184, 0.1)'}} 
                contentStyle={{ borderRadius: '8px', border: 'none', boxShadow: '0 4px 6px -1px rgb(0 0 0 / 0.1)' }}
              />
              <Bar dataKey="total" fill="#4f46e5" radius={[4, 4, 0, 0]} />
            </BarChart>
          </ResponsiveContainer>
        </div>

        {/* ALWAYS VISIBLE: Recent Orders List */}
        <div className="bg-white dark:bg-slate-800 rounded-2xl shadow-sm border border-slate-100 dark:border-slate-700 overflow-hidden mb-8">
          <div className="p-6 border-b border-slate-100 dark:border-slate-700 bg-slate-50/50 dark:bg-slate-800/50">
            <h2 className="text-lg font-bold text-slate-800 dark:text-white">Recent Order List</h2>
          </div>
          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse">
              <thead>
                <tr className="bg-slate-50/50 dark:bg-slate-900/50 text-slate-500 dark:text-slate-400 text-sm border-b border-slate-200 dark:border-slate-700">
                  <th className="p-4 font-medium">Order ID</th>
                  <th className="p-4 font-medium">Date & Time</th>
                  <th className="p-4 font-medium">Customer</th>
                  <th className="p-4 font-medium">Items Sold</th>
                  <th className="p-4 font-medium text-right">Total Amount</th>
                </tr>
              </thead>
              <tbody>
                {filteredOrders.map(order => (
                  <tr 
  key={order.id} 
  onDoubleClick={() => handleRowDoubleClick(order)}
  className="border-b border-slate-100 dark:border-slate-700 hover:bg-slate-50/50 dark:hover:bg-slate-900/50 transition-colors cursor-pointer"
>
                    <td className="p-4 text-slate-800 dark:text-white font-mono text-sm font-medium">#{order.id}</td>
                    <td className="p-4 text-slate-500 dark:text-slate-300 text-sm">{dayjs(order.createdAt).format('MMM D, HH:mm')}</td>
                    <td className="p-4 text-slate-800 dark:text-white text-sm font-medium">
                      {order.Customer ? (
                        <span className="bg-blue-50 dark:bg-blue-900/30 text-blue-700 dark:text-blue-400 px-2.5 py-1 rounded-md">{order.Customer.name}</span>
                      ) : 'Walk-in'}
                    </td>
                    <td className="p-4 text-slate-500 dark:text-slate-300 text-sm">
                      {order.items?.map(i => `${i.Product?.name} (x${i.quantity})`).join(', ') || 'Unknown'}
                    </td>
                    <td className="p-4 text-slate-800 dark:text-white font-bold text-right">${Number(order.totalAmount).toFixed(2)}</td>
                  </tr>
                ))}
                {filteredOrders.length === 0 && (
                  <tr><td colSpan="5" className="p-8 text-center text-slate-400">No orders found for this time period.</td></tr>
                )}
              </tbody>
            </table>
          </div>
        </div>

      </div>
    </>
  );
}

export default Dashboard;