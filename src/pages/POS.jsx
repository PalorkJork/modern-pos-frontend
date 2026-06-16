// /frontend/src/pages/POS.jsx
import React, { useState, useEffect } from 'react';
import axios from 'axios';
import { toast } from 'sonner';
import ReceiptModal from '../components/ReceiptModal';
import PaymentModal from '../components/PaymentModal';
import Modal from '../components/Modal'; // <-- Import the Modal component!

// 1. Receive currentUser as a prop
function POS({ currentUser }) {
  const [products, setProducts] = useState([]);
  const [categories, setCategories] = useState([]);
  const [customers, setCustomers] = useState([]); 
  
  const [activeCategory, setActiveCategory] = useState('All');
  const [productSearch, setProductSearch] = useState(''); 
  const [sortOrder, setSortOrder] = useState('asc'); 
  
  const [searchPhone, setSearchPhone] = useState(''); 
  const [activeCustomer, setActiveCustomer] = useState(null); 
  
  // --- NEW: Quick Add Customer States ---
  const [showNewCustomerModal, setShowNewCustomerModal] = useState(false);
  const [newCustomerName, setNewCustomerName] = useState('');
  const [newCustomerPhone, setNewCustomerPhone] = useState('');

  const [newCustomerRank, setNewCustomerRank] = useState('Normal');

  const [cart, setCart] = useState([]);
  const [showPayment, setShowPayment] = useState(false);
  const [showReceipt, setShowReceipt] = useState(false);
  const [lastOrderData, setLastOrderData] = useState(null);

  const fetchData = async () => {
    try {
      const [productRes, categoryRes, customerRes] = await Promise.all([
        axios.get('http://localhost:5000/api/products'),
        axios.get('http://localhost:5000/api/categories'),
        axios.get('http://localhost:5000/api/customers')
      ]);
      setProducts(productRes.data);
      setCategories(categoryRes.data);
      setCustomers(customerRes.data);
    } catch (error) {
      console.error("Error fetching data:", error);
    }
  };

  useEffect(() => { fetchData(); }, []);

// --- UPGRADED: Quick Register Function ---
  const handleRegisterCustomer = async (e) => {
    e.preventDefault();
    if (!newCustomerName || !newCustomerPhone) return toast.error("Name and Phone are required.");
    
    // Auto-calculate the discount based on the selected rank
    let calculatedDiscount = 0;
    if (newCustomerRank === 'VIP') calculatedDiscount = 0.15; // 15%
    if (newCustomerRank === 'Gold') calculatedDiscount = 0.35; // 35%

    try {
      const res = await axios.post('http://localhost:5000/api/customers', {
        name: newCustomerName,
        phone: newCustomerPhone,
        rank: newCustomerRank,
        discountRate: calculatedDiscount
      });
      
      toast.success(`${newCustomerRank} customer registered!`);
      setCustomers([...customers, res.data]); 
      setActiveCustomer(res.data); 
      
      // Reset all fields
      setNewCustomerName('');
      setNewCustomerPhone('');
      setNewCustomerRank('Normal');
      setShowNewCustomerModal(false);
    } catch (error) {
      toast.error('Failed to register customer. Phone might already exist.');
    }
  };

  const addToCart = (product) => {
    setCart((prevCart) => {
      const existing = prevCart.find(item => item.id === product.id);
      if (existing) return prevCart.map(item => item.id === product.id ? { ...item, quantity: item.quantity + 1 } : item);
      return [...prevCart, { ...product, quantity: 1 }];
    });
  };

  const updateQuantity = (productId, delta) => {
    setCart(prevCart => prevCart.map(item => {
      if (item.id === productId) {
        const newQuantity = item.quantity + delta;
        return newQuantity > 0 ? { ...item, quantity: newQuantity } : item;
      }
      return item;
    }));
  };

  const removeItem = (productId) => {
    setCart(prevCart => prevCart.filter(item => item.id !== productId));
  };

  const handleSearchCustomer = () => {
    if (!searchPhone) return;
    const foundCustomer = customers.find(c => c.phone === searchPhone);
    if (foundCustomer) {
      setActiveCustomer(foundCustomer);
      toast.success(`Found: ${foundCustomer.name}`);
    } else {
      toast.error('Customer not found. You can add them!');
    }
  };

  const clearCustomer = () => {
    setActiveCustomer(null);
    setSearchPhone('');
  };

  const cartSubtotal = cart.reduce((total, item) => total + (item.price * item.quantity), 0);
  const discountRate = activeCustomer ? Number(activeCustomer.discountRate) : 0;
  const discountAmount = cartSubtotal * discountRate;
  const cartTotal = cartSubtotal - discountAmount;

  const initiateCheckout = () => {
    if (cart.length === 0) return;
    setShowPayment(true);
  };

  const processFinalCheckout = async (paymentMethod) => {
    try {
      await axios.post('http://localhost:5000/api/orders/checkout', { 
        cart, 
        totalAmount: cartTotal, 
        customerId: activeCustomer ? activeCustomer.id : null, 
        paymentMethod 
      });
      toast.success('Order processed!');
      
      // 2. Include the cashier name in the receipt data!
      setLastOrderData({ 
        cart: [...cart], 
        subtotal: cartSubtotal, 
        discountAmount, 
        total: cartTotal, 
        customerName: activeCustomer ? activeCustomer.name : 'Walk-in Customer',
        cashierName: currentUser?.username || 'Staff'
      });
      
      setShowPayment(false); setShowReceipt(true); setCart([]); clearCustomer(); fetchData(); 
    } catch (error) {
      toast.error('Checkout failed.'); setShowPayment(false);
    }
  };

  const displayedProducts = products
    .filter(product => {
      const matchesCategory = activeCategory === 'All' || product.categoryId === Number(activeCategory);
      const matchesSearch = product.name.toLowerCase().includes(productSearch.toLowerCase());
      return matchesCategory && matchesSearch;
    })
    .sort((a, b) => {
      if (sortOrder === 'asc') return a.name.localeCompare(b.name);
      return b.name.localeCompare(a.name);
    });

  return (
    <>
      <PaymentModal isOpen={showPayment} onClose={() => setShowPayment(false)} totalAmount={cartTotal} onConfirmPayment={processFinalCheckout} />
      <ReceiptModal isOpen={showReceipt} onClose={() => { setShowReceipt(false); setLastOrderData(null); }} orderData={lastOrderData} />

{/* --- UPGRADED: Quick Add Customer Modal --- */}
      <Modal 
        isOpen={showNewCustomerModal} 
        onClose={() => setShowNewCustomerModal(false)}
        title="Quick Register Customer"
        description="Add a new customer to the loyalty program."
      >
        <form onSubmit={handleRegisterCustomer} className="space-y-4 mt-2 mb-4">
          <div>
            <label className="block text-slate-700 font-medium mb-1.5 text-sm">Full Name</label>
            <input required value={newCustomerName} onChange={(e) => setNewCustomerName(e.target.value)} className="w-full px-4 py-2.5 rounded-lg border border-slate-300 focus:border-slate-800 focus:ring-slate-200 focus:outline-none focus:ring-4 transition-all bg-slate-50 focus:bg-white" placeholder="e.g. John Doe" />
          </div>
          
          <div className="grid grid-cols-2 gap-4">
            <div>
              <label className="block text-slate-700 font-medium mb-1.5 text-sm">Phone Number</label>
              <input required value={newCustomerPhone} onChange={(e) => setNewCustomerPhone(e.target.value)} className="w-full px-4 py-2.5 rounded-lg border border-slate-300 focus:border-slate-800 focus:ring-slate-200 focus:outline-none focus:ring-4 transition-all bg-slate-50 focus:bg-white" placeholder="e.g. 012345678" />
            </div>
            <div>
              <label className="block text-slate-700 font-medium mb-1.5 text-sm">Account Tier</label>
              <select value={newCustomerRank} onChange={(e) => setNewCustomerRank(e.target.value)} className="w-full px-4 py-2.5 rounded-lg border border-slate-300 focus:border-slate-800 focus:ring-slate-200 focus:outline-none focus:ring-4 transition-all bg-slate-50 focus:bg-white">
                <option value="Normal">Normal</option>
                <option value="VIP">VIP (15% Off)</option>
                <option value="Gold">Gold (35% Off)</option>
              </select>
            </div>
          </div>

          <div className="flex gap-3 justify-end border-t border-slate-100 pt-4 mt-6">
            <button type="button" onClick={() => setShowNewCustomerModal(false)} className="px-4 py-2 text-slate-600 hover:bg-slate-100 font-medium rounded-lg transition-colors">Cancel</button>
            <button type="submit" className="bg-slate-900 hover:bg-slate-800 text-white font-medium py-2 px-6 rounded-lg transition-colors">Register</button>
          </div>
        </form>
      </Modal>

      <div className="flex flex-col md:flex-row gap-6 print:hidden h-[calc(100vh-100px)]"> 
        
        {/* LEFT SIDE: Inventory & Filters */}
        <div className="flex-1 flex flex-col min-h-0">
          
          <div className="flex flex-col sm:flex-row gap-4 mb-6">
            <input 
              type="text" 
              placeholder="Search products..." 
              value={productSearch}
              onChange={(e) => setProductSearch(e.target.value)}
              className="flex-1 px-4 py-3 rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 text-slate-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-blue-500 transition-colors"
            />
            <select 
              value={activeCategory} 
              onChange={(e) => setActiveCategory(e.target.value)}
              className="w-full sm:w-1/3 px-4 py-3 rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 text-slate-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-blue-500 transition-colors font-semibold"
            >
              <option value="All">All Categories</option>
              {categories.map(c => <option key={c.id} value={c.id}>{c.name}</option>)}
            </select>
            <select 
              value={sortOrder} 
              onChange={(e) => setSortOrder(e.target.value)}
              className="w-full sm:w-32 px-4 py-3 rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 text-slate-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-blue-500 transition-colors font-semibold"
            >
              <option value="asc">A - Z</option>
              <option value="desc">Z - A</option>
            </select>
          </div>

          <div className="overflow-y-auto flex-1 pr-2 pb-4">
            <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 gap-5">
              {displayedProducts.map(product => (
                <div key={product.id} onClick={() => addToCart(product)} className="group bg-white dark:bg-slate-800 rounded-2xl shadow-sm hover:shadow-xl border border-slate-100 dark:border-slate-700 transition-all duration-300 transform hover:-translate-y-1 cursor-pointer flex flex-col overflow-hidden">
                  <div className="relative w-full aspect-square bg-slate-50 dark:bg-slate-700/30 p-4 flex items-center justify-center overflow-hidden">
                    {product.imageUrl ? (
                      <img src={`http://localhost:5000${product.imageUrl}`} alt={product.name} className="w-full h-full object-contain drop-shadow-md group-hover:scale-105 transition-transform duration-300" />
                    ) : (
                      <span className="text-slate-300 text-sm font-medium">No Image</span>
                    )}
                    <div className="absolute top-3 right-3 bg-white/90 dark:bg-slate-900/90 backdrop-blur-sm px-2 py-1 rounded-lg text-[10px] font-bold text-slate-600 dark:text-slate-300 border border-slate-200/50 dark:border-slate-600/50 shadow-sm">
                      Qty: {product.stockQuantity}
                    </div>
                  </div>
                  <div className="p-4 flex flex-col flex-grow bg-white dark:bg-slate-800">
                    <p className="text-[10px] text-slate-400 dark:text-slate-500 font-bold uppercase tracking-wider mb-1 line-clamp-1">{product.category?.name || 'Uncategorized'}</p>
                    <h2 className="font-bold text-sm text-slate-800 dark:text-white leading-snug mb-3 line-clamp-2">{product.name}</h2>
                    <div className="mt-auto">
                      <span className="inline-block bg-blue-50 dark:bg-blue-900/30 text-blue-700 dark:text-blue-400 font-black text-sm px-3 py-1.5 rounded-xl">${Number(product.price).toFixed(2)}</span>
                    </div>
                  </div>
                </div>
              ))}
              {displayedProducts.length === 0 && (
                <div className="col-span-full py-12 text-center text-slate-400 font-medium">No products match your search.</div>
              )}
            </div>
          </div>
        </div>
        
        {/* RIGHT SIDE: Cart Panel */}
        <div className="w-full md:w-96 bg-white dark:bg-slate-800 rounded-2xl shadow-sm border border-slate-100 dark:border-slate-700 p-6 flex flex-col h-full">
          
          {/* 3. Display Cashier Name */}
          <div className="flex justify-between items-center border-b border-slate-100 dark:border-slate-700 pb-4 mb-4">
            <h2 className="text-xl font-bold text-slate-800 dark:text-white">Current Order</h2>
            <span className="text-xs font-bold text-slate-500 bg-slate-100 dark:bg-slate-700 px-2 py-1 rounded-md">Cashier: {currentUser?.username || 'Staff'}</span>
          </div>

          <div className="mb-4 bg-slate-50 dark:bg-slate-900/50 p-3 rounded-xl border border-slate-200 dark:border-slate-700">
            {activeCustomer ? (
              <div className="flex justify-between items-center">
                <div>
                  <p className="text-sm font-bold text-slate-800 dark:text-white">{activeCustomer.name}</p>
                  <p className="text-xs text-blue-600 dark:text-blue-400 font-bold">{activeCustomer.rank} Account</p>
                </div>
                <button onClick={clearCustomer} className="text-xs text-red-500 hover:text-red-700 font-bold px-2 py-1 bg-red-50 dark:bg-red-900/20 rounded-md transition-colors">Remove</button>
              </div>
            ) : (
              <div className="flex gap-2">
                <input type="text" value={searchPhone} onChange={(e) => setSearchPhone(e.target.value)} onKeyDown={(e) => e.key === 'Enter' && handleSearchCustomer()} placeholder="Customer Phone..." className="flex-1 px-3 py-2 rounded-lg border border-slate-300 dark:border-slate-600 bg-white dark:bg-slate-800 text-slate-900 dark:text-white text-sm focus:outline-none focus:border-blue-500 transition-colors" />
                <button onClick={handleSearchCustomer} className="bg-slate-800 dark:bg-slate-700 hover:bg-slate-900 dark:hover:bg-slate-600 text-white px-3 py-2 rounded-lg text-sm font-bold transition-colors">Find</button>
                {/* 4. Quick Add Button */}
                <button onClick={() => setShowNewCustomerModal(true)} className="bg-emerald-600 hover:bg-emerald-700 text-white px-3 py-2 rounded-lg text-sm font-bold transition-colors" title="New Customer">+</button>
              </div>
            )}
          </div>

          <div className="flex-1 overflow-y-auto mb-4 pr-1">
            {cart.length === 0 ? (
              <div className="flex flex-col items-center justify-center h-full text-slate-400">
                <svg xmlns="http://www.w3.org/2000/svg" width="48" height="48" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1" strokeLinecap="round" strokeLinejoin="round" className="mb-2 opacity-50"><circle cx="9" cy="21" r="1"/><circle cx="20" cy="21" r="1"/><path d="M1 1h4l2.68 13.39a2 2 0 0 0 2 1.61h9.72a2 2 0 0 0 2-1.61L23 6H6"/></svg>
                <p className="font-medium text-sm">Cart is empty</p>
              </div>
            ) : (
              cart.map(item => (
                <div key={item.id} className="flex flex-col mb-3 bg-white dark:bg-slate-900/50 p-3 rounded-xl shadow-sm border border-slate-100 dark:border-slate-700">
                  <div className="flex gap-3 mb-3">
                    <div className="w-12 h-12 bg-slate-50 dark:bg-slate-800 rounded-lg flex items-center justify-center overflow-hidden border border-slate-100 dark:border-slate-700 shrink-0">
                      {item.imageUrl ? <img src={`http://localhost:5000${item.imageUrl}`} alt={item.name} className="w-full h-full object-contain p-1" /> : <span className="text-[9px] text-slate-400 uppercase font-bold text-center leading-tight">No Img</span>}
                    </div>
                    <div className="flex-1">
                      <div className="flex justify-between items-start">
                        <p className="font-bold text-sm text-slate-800 dark:text-white leading-tight pr-2">{item.name}</p>
                        <p className="font-black text-slate-800 dark:text-white ml-2">${(item.price * item.quantity).toFixed(2)}</p>
                      </div>
                      <p className="text-[11px] font-medium text-slate-500 dark:text-slate-400 mt-0.5">${Number(item.price).toFixed(2)} each</p>
                    </div>
                  </div>
                  <div className="flex justify-between items-center mt-auto border-t border-slate-100 dark:border-slate-800 pt-2">
                    <div className="flex items-center gap-1 bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-lg p-1">
                      <button onClick={(e) => { e.stopPropagation(); updateQuantity(item.id, -1); }} className="w-7 h-7 flex items-center justify-center rounded-md bg-white dark:bg-slate-700 hover:bg-slate-200 dark:hover:bg-slate-600 text-slate-600 dark:text-white font-bold transition-colors shadow-sm">-</button>
                      <span className="w-8 text-center text-xs font-bold text-slate-800 dark:text-white">{item.quantity}</span>
                      <button onClick={(e) => { e.stopPropagation(); updateQuantity(item.id, 1); }} className="w-7 h-7 flex items-center justify-center rounded-md bg-white dark:bg-slate-700 hover:bg-slate-200 dark:hover:bg-slate-600 text-slate-600 dark:text-white font-bold transition-colors shadow-sm">+</button>
                    </div>
                    <button onClick={(e) => { e.stopPropagation(); removeItem(item.id); }} className="text-red-500 hover:text-red-700 p-2 rounded-lg hover:bg-red-50 dark:hover:bg-red-900/20 transition-colors flex items-center gap-1" title="Remove Item">
                      <svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M3 6h18"/><path d="M19 6v14c0 1-1 2-2 2H7c-1 0-2-1-2-2V6"/><path d="M8 6V4c0-1 1-2 2-2h4c1 0 2 1 2 2v2"/></svg>
                    </button>
                  </div>
                </div>
              ))
            )}
          </div>
          
          <div className="border-t border-slate-200 dark:border-slate-700 pt-4 mt-auto">
            <div className="flex justify-between items-center mb-2 text-sm text-slate-500 dark:text-slate-400 font-medium">
              <span>Subtotal</span>
              <span className="font-bold text-slate-800 dark:text-white">${cartSubtotal.toFixed(2)}</span>
            </div>
            {discountAmount > 0 && (
              <div className="flex justify-between items-center mb-2 text-sm text-green-600 dark:text-green-400">
                <span className="font-bold">VIP Discount</span>
                <span className="font-bold">-${discountAmount.toFixed(2)}</span>
              </div>
            )}
            <div className="flex justify-between items-end mt-3 pt-3 border-t border-slate-100 dark:border-slate-700 mb-6">
              <span className="text-slate-500 dark:text-slate-400 font-medium uppercase text-xs tracking-wider">Total</span>
              <span className="text-3xl font-black text-blue-600 dark:text-blue-400 leading-none">${cartTotal.toFixed(2)}</span>
            </div>
            
            <button onClick={initiateCheckout} disabled={cart.length === 0} className="w-full bg-blue-600 hover:bg-blue-700 text-white font-bold py-4 px-4 rounded-xl transition-colors disabled:opacity-50 text-lg shadow-lg hover:shadow-xl transform hover:-translate-y-0.5 flex justify-center items-center gap-2">
              Pay ${cartTotal.toFixed(2)}
              <svg xmlns="http://www.w3.org/2000/svg" width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M5 12h14"/><path d="m12 5 7 7-7 7"/></svg>
            </button>
          </div>
        </div>

      </div>
    </>
  );
}

export default POS;