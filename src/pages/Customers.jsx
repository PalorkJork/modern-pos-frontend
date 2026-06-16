// /frontend/src/pages/Customers.jsx
import React, { useState, useEffect } from 'react';
import axios from 'axios';
import { toast } from 'sonner';
import { useForm } from '@tanstack/react-form';
import { zodValidator } from '@tanstack/zod-form-adapter';
import { z } from 'zod';
import Modal from '../components/Modal';

function Customers() {
  const [customers, setCustomers] = useState([]);
  const [editingId, setEditingId] = useState(null);
  const [isModalOpen, setIsModalOpen] = useState(false);

  // --- NEW: Search & Filter States ---
  const [searchTerm, setSearchTerm] = useState('');
  const [filterRank, setFilterRank] = useState('All');

  const [sortOrder, setSortOrder] = useState('asc');

  // --- NEW: Filter Logic ---
const displayedCustomers = customers
  .filter(customer => {
    const matchesSearch = customer.name.toLowerCase().includes(searchTerm.toLowerCase()) || customer.phone.includes(searchTerm);
    const matchesRank = filterRank === 'All' || customer.rank === filterRank;
    return matchesSearch && matchesRank;
  })
  .sort((a, b) => {
    if (sortOrder === 'asc') return a.name.localeCompare(b.name);
    return b.name.localeCompare(a.name);
  });

  const fetchCustomers = async () => {
    try {
      const response = await axios.get('http://localhost:5000/api/customers');
      setCustomers(response.data);
    } catch (error) {
      console.error("Error fetching customers:", error);
    }
  };

  useEffect(() => { fetchCustomers(); }, []);

  const handleDeleteCustomer = async (id, name) => {
    if (!window.confirm(`Delete ${name}?`)) return;
    try {
      await axios.delete(`http://localhost:5000/api/customers/${id}`);
      toast.success('Customer deleted.');
      fetchCustomers(); 
    } catch (error) {
      toast.error('Failed to delete customer.');
    }
  };

  const customerForm = useForm({
    validatorAdapter: zodValidator(),
    defaultValues: { name: '', phone: '', rank: 'Normal', discountRate: '0.00' },
    onSubmit: async ({ value }) => {
      try {
        const payload = { ...value, discountRate: Number(value.discountRate) };
        if (editingId) {
          await axios.put(`http://localhost:5000/api/customers/${editingId}`, payload);
          toast.success('Customer updated!');
        } else {
          await axios.post('http://localhost:5000/api/customers', payload);
          toast.success('Customer added!');
        }
        closeModal(); 
        fetchCustomers();         
      } catch (error) {
        toast.error('Failed to save customer.');
      }
    }
  });

  const handleEditClick = (customer) => {
    setEditingId(customer.id);
    customerForm.setFieldValue('name', customer.name);
    customerForm.setFieldValue('phone', customer.phone);
    customerForm.setFieldValue('rank', customer.rank);
    customerForm.setFieldValue('discountRate', customer.discountRate.toString());
    setIsModalOpen(true);
  };

  const openNewModal = () => {
    setEditingId(null);
    customerForm.reset();
    setIsModalOpen(true);
  };

  const closeModal = () => {
    setIsModalOpen(false);
    setTimeout(() => {
      setEditingId(null);
      customerForm.reset();
    }, 200);
  };

  return (
    <div className="max-w-6xl mx-auto">
      
      {/* Header Section */}
      <div className="flex justify-between items-center mb-8">
        <div>
          <h1 className="text-3xl font-bold text-slate-800">Customers</h1>
          <p className="text-slate-500 mt-1">Manage loyalty accounts and VIP discounts.</p>
        </div>
        <button 
          onClick={openNewModal}
          className="bg-slate-900 hover:bg-slate-800 text-white font-medium py-2.5 px-5 rounded-lg transition-colors shadow-sm flex items-center gap-2"
        >
          <svg xmlns="http://www.w3.org/2000/svg" width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M16 21v-2a4 4 0 0 0-4-4H6a4 4 0 0 0-4 4v2"/><circle cx="9" cy="7" r="4"/><line x1="19" y1="8" x2="19" y2="14"/><line x1="22" y1="11" x2="16" y2="11"/></svg>
          Add Customer
        </button>
      </div>

      {/* --- NEW: Search & Filter Bar --- */}
      <div className="flex flex-col sm:flex-row gap-4 mb-6 bg-white dark:bg-slate-800 p-4 rounded-xl shadow-sm border border-slate-200 dark:border-slate-700">
        <div className="flex-1 relative">
          <svg xmlns="http://www.w3.org/2000/svg" width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400"><circle cx="11" cy="11" r="8"/><path d="m21 21-4.3-4.3"/></svg>
          <input 
            type="text" 
            placeholder="Search by name or phone..." 
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            className="w-full pl-10 pr-4 py-2.5 rounded-lg border border-slate-200 dark:border-slate-600 bg-slate-50 dark:bg-slate-900 text-slate-900 dark:text-white focus:outline-none focus:border-blue-500 transition-colors text-sm"
          />
        </div>
        <select 
          value={filterRank} 
          onChange={(e) => setFilterRank(e.target.value)}
          className="sm:w-48 px-4 py-2.5 rounded-lg border border-slate-200 dark:border-slate-600 bg-slate-50 dark:bg-slate-900 text-slate-900 dark:text-white focus:outline-none focus:border-blue-500 transition-colors text-sm font-medium"
        >
          <option value="All">All Ranks</option>
          <option value="Normal">Normal</option>
          <option value="VIP">VIP</option>
          <option value="Gold">Gold</option>
        </select>

        <select 
  value={sortOrder} 
  onChange={(e) => setSortOrder(e.target.value)}
  className="sm:w-32 px-4 py-2.5 rounded-lg border border-slate-200 dark:border-slate-600 bg-slate-50 dark:bg-slate-900 text-slate-900 dark:text-white focus:outline-none focus:border-blue-500 transition-colors text-sm font-medium"
>
  <option value="asc">A - Z</option>
  <option value="desc">Z - A</option>
</select>
      </div>

      {/* Full-Width Data Table */}
      <div className="bg-white rounded-xl shadow-sm border border-slate-200 overflow-hidden">
        <table className="w-full text-left border-collapse">
          <thead>
            <tr className="bg-slate-50/50 text-slate-500 text-sm border-b border-slate-200">
              <th className="p-4 font-medium">Name</th>
              <th className="p-4 font-medium">Phone</th>
              <th className="p-4 font-medium">Rank</th>
              <th className="p-4 font-medium">Discount</th>
              <th className="p-4 font-medium text-right">Actions</th>
            </tr>
          </thead>
          <tbody>
            {displayedCustomers.map(customer => (
              <tr 
  key={customer.id} 
  onDoubleClick={() => handleEditClick(customer)}
  className="border-b border-slate-100 last:border-0 hover:bg-slate-50/50 transition-colors cursor-pointer"
>
                <td className="p-4 text-slate-800 font-medium">{customer.name}</td>
                <td className="p-4 text-slate-500">{customer.phone}</td>
                <td className="p-4">
                  <span className={`px-2.5 py-1 rounded-md text-xs font-bold uppercase tracking-wider 
                    ${customer.rank === 'VIP' ? 'bg-purple-100 text-purple-700' : 
                      customer.rank === 'Gold' ? 'bg-amber-100 text-amber-700' : 
                      'bg-slate-100 text-slate-600'}`}>
                    {customer.rank}
                  </span>
                </td>
                <td className="p-4 text-slate-800 font-bold">{(customer.discountRate * 100).toFixed(0)}%</td>
                <td className="p-4 text-right flex justify-end gap-2">
                  <button onClick={() => handleEditClick(customer)} className="text-slate-600 hover:text-blue-600 hover:bg-blue-50 px-3 py-1.5 rounded-md transition-colors text-sm font-medium">Edit</button>
                  <button onClick={() => handleDeleteCustomer(customer.id, customer.name)} className="text-slate-600 hover:text-red-600 hover:bg-red-50 px-3 py-1.5 rounded-md transition-colors text-sm font-medium">Delete</button>
                </td>
              </tr>
            ))}
            {customers.length === 0 && (
              <tr>
                <td colSpan="5" className="p-8 text-center text-slate-400">No customers found. Click "Add Customer" to start.</td>
              </tr>
            )}
          </tbody>
        </table>
      </div>

      {/* Modal Overlay */}
      <Modal 
        isOpen={isModalOpen} 
        onClose={closeModal}
        title={editingId ? "Edit Customer" : "Create Customer"}
        description="Fill out the customer's contact and loyalty tier information."
      >
        <form onSubmit={(e) => { e.preventDefault(); e.stopPropagation(); customerForm.handleSubmit(); }}>
          <div className="space-y-4 mt-2 mb-6">
            
            <div>
              <label className="block text-slate-700 font-medium mb-1.5 text-sm">Full Name</label>
              <customerForm.Field name="name" children={(field) => (
                <input value={field.state.value} onChange={(e) => field.handleChange(e.target.value)} className="w-full px-4 py-2.5 rounded-lg border border-slate-300 focus:border-slate-800 focus:ring-slate-200 focus:outline-none focus:ring-4 transition-all bg-slate-50 focus:bg-white" placeholder="e.g. John Doe" />
              )} />
            </div>

            <div>
              <label className="block text-slate-700 font-medium mb-1.5 text-sm">Phone Number</label>
              <customerForm.Field name="phone" children={(field) => (
                <input value={field.state.value} onChange={(e) => field.handleChange(e.target.value)} className="w-full px-4 py-2.5 rounded-lg border border-slate-300 focus:border-slate-800 focus:ring-slate-200 focus:outline-none focus:ring-4 transition-all bg-slate-50 focus:bg-white" placeholder="e.g. 012345678" />
              )} />
            </div>

            <div className="grid grid-cols-2 gap-4">
              <div>
                <label className="block text-slate-700 font-medium mb-1.5 text-sm">Rank</label>
                {/* Update the Rank Field to this: */}
<customerForm.Field name="rank" children={(field) => (
  <select 
    value={field.state.value} 
    onChange={(e) => {
      const selectedRank = e.target.value;
      field.handleChange(selectedRank); // Update the rank
      
      // Auto-fill the discount!
      if (selectedRank === 'Normal') customerForm.setFieldValue('discountRate', '0.00');
      if (selectedRank === 'VIP') customerForm.setFieldValue('discountRate', '0.15');
      if (selectedRank === 'Gold') customerForm.setFieldValue('discountRate', '0.35');
    }} 
    className="w-full px-4 py-2.5 rounded-lg border border-slate-300 focus:border-slate-800 focus:ring-slate-200 focus:outline-none focus:ring-4 transition-all bg-slate-50 focus:bg-white"
  >
    <option value="Normal">Normal</option>
    <option value="VIP">VIP</option>
    <option value="Gold">Gold</option>
  </select>
)} />
              </div>
              <div>
                <label className="block text-slate-700 font-medium mb-1.5 text-sm">Discount Rate (0.10 = 10%)</label>
                <customerForm.Field name="discountRate" children={(field) => (
                  <input type="number" step="0.01" value={field.state.value} onChange={(e) => field.handleChange(e.target.value)} className="w-full px-4 py-2.5 rounded-lg border border-slate-300 focus:border-slate-800 focus:ring-slate-200 focus:outline-none focus:ring-4 transition-all bg-slate-50 focus:bg-white" />
                )} />
              </div>
            </div>

          </div>

          <div className="flex gap-3 justify-end pt-2 border-t border-slate-100 pt-4">
            <button type="button" onClick={closeModal} className="px-4 py-2 text-slate-600 hover:bg-slate-100 font-medium rounded-lg transition-colors">Cancel</button>
            <customerForm.Subscribe selector={(state) => [state.canSubmit, state.isSubmitting]} children={([canSubmit, isSubmitting]) => (
              <button type="submit" disabled={!canSubmit} className="bg-slate-900 hover:bg-slate-800 text-white font-medium py-2 px-6 rounded-lg transition-colors disabled:opacity-50">
                {isSubmitting ? 'Saving...' : 'Save Customer'}
              </button>
            )} />
          </div>
        </form>
      </Modal>
    </div>
  );
}

export default Customers;