// /frontend/src/pages/Staff.jsx
import React, { useState, useEffect } from 'react';
import axios from 'axios';
import { toast } from 'sonner';
import { useForm } from '@tanstack/react-form';
import { zodValidator } from '@tanstack/zod-form-adapter';
import { z } from 'zod';
import Modal from '../components/Modal';
import ConfirmModal from '../components/ConfirmModal';

function Staff() {
  const [users, setUsers] = useState([]);
  
  // Modal States
  const [editingId, setEditingId] = useState(null);
  const [isFormModalOpen, setIsFormModalOpen] = useState(false);

  const [sortOrder, setSortOrder] = useState('asc');
  
  // Confirm Delete States
  const [deleteData, setDeleteData] = useState({ isOpen: false, id: null, username: '' });

  // --- NEW: Search & Filter States ---
  const [searchTerm, setSearchTerm] = useState('');
  const [filterRole, setFilterRole] = useState('All');

  // --- NEW: Filter Logic ---
const displayedStaff = users
  .filter(user => {
    const matchesSearch = user.username.toLowerCase().includes(searchTerm.toLowerCase());
    const matchesRole = filterRole === 'All' || user.role === filterRole;
    return matchesSearch && matchesRole;
  })
  .sort((a, b) => {
    if (sortOrder === 'asc') return a.username.localeCompare(b.username);
    return b.username.localeCompare(a.username);
  });

  const fetchUsers = async () => {
    try {
      const response = await axios.get('http://localhost:5000/api/users');
      setUsers(response.data);
    } catch (error) {
      console.error("Error fetching staff:", error);
    }
  };

  useEffect(() => { fetchUsers(); }, []);

  // Triggered by the ConfirmModal
  const executeDelete = async () => {
    try {
      await axios.delete(`http://localhost:5000/api/users/${deleteData.id}`);
      toast.success(`${deleteData.username} has been removed.`);
      fetchUsers(); 
    } catch (error) {
      toast.error('Failed to delete staff member.');
    }
  };

  const userForm = useForm({
    validatorAdapter: zodValidator(),
    defaultValues: { username: '', password: '', role: 'cashier' },
    onSubmit: async ({ value }) => {
      try {
        if (editingId) {
          await axios.put(`http://localhost:5000/api/users/${editingId}`, value);
          toast.success('Staff account updated!');
        } else {
          if (!value.password) {
            toast.error("Password is required for new accounts.");
            return;
          }
          await axios.post('http://localhost:5000/api/users', value);
          toast.success('New staff account created!');
        }
        
        closeFormModal(); 
        fetchUsers();         
      } catch (error) {
        toast.error(error.response?.data?.message || 'Failed to save staff account.');
      }
    }
  });

  const handleEditClick = (user) => {
    setEditingId(user.id);
    userForm.setFieldValue('username', user.username);
    userForm.setFieldValue('role', user.role);
    userForm.setFieldValue('password', ''); 
    setIsFormModalOpen(true);
  };

  const openNewModal = () => {
    setEditingId(null);
    userForm.reset();
    setIsFormModalOpen(true);
  };

  const closeFormModal = () => {
    setIsFormModalOpen(false);
    setTimeout(() => {
      setEditingId(null);
      userForm.reset();
    }, 200);
  };

  return (
    <div className="max-w-5xl mx-auto">
      
      {/* Header Section */}
      <div className="flex justify-between items-center mb-8">
        <div>
          <h1 className="text-3xl font-bold text-slate-800">Staff Management</h1>
          <p className="text-slate-500 mt-1">Manage employee access and administrative roles.</p>
        </div>
        <button 
          onClick={openNewModal}
          className="bg-slate-900 hover:bg-slate-800 text-white font-medium py-2.5 px-5 rounded-lg transition-colors shadow-sm flex items-center gap-2"
        >
          <svg xmlns="http://www.w3.org/2000/svg" width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M16 21v-2a4 4 0 0 0-4-4H6a4 4 0 0 0-4 4v2"/><circle cx="9" cy="7" r="4"/><line x1="19" y1="8" x2="19" y2="14"/><line x1="22" y1="11" x2="16" y2="11"/></svg>
          Add Staff
        </button>
      </div>

      {/* --- NEW: Search & Filter Bar --- */}
      <div className="flex flex-col sm:flex-row gap-4 mb-6 bg-white dark:bg-slate-800 p-4 rounded-xl shadow-sm border border-slate-200 dark:border-slate-700">
        <div className="flex-1 relative">
          <svg xmlns="http://www.w3.org/2000/svg" width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400"><circle cx="11" cy="11" r="8"/><path d="m21 21-4.3-4.3"/></svg>
          <input 
            type="text" 
            placeholder="Search usernames..." 
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            className="w-full pl-10 pr-4 py-2.5 rounded-lg border border-slate-200 dark:border-slate-600 bg-slate-50 dark:bg-slate-900 text-slate-900 dark:text-white focus:outline-none focus:border-blue-500 transition-colors text-sm"
          />
        </div>
        <select 
          value={filterRole} 
          onChange={(e) => setFilterRole(e.target.value)}
          className="sm:w-48 px-4 py-2.5 rounded-lg border border-slate-200 dark:border-slate-600 bg-slate-50 dark:bg-slate-900 text-slate-900 dark:text-white focus:outline-none focus:border-blue-500 transition-colors text-sm font-medium"
        >
          <option value="All">All Roles</option>
          <option value="admin">Admin</option>
          <option value="cashier">Cashier</option>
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
              <th className="p-4 font-medium w-24">ID</th>
              <th className="p-4 font-medium">Username</th>
              <th className="p-4 font-medium">Access Level</th>
              <th className="p-4 font-medium text-right">Actions</th>
            </tr>
          </thead>
          <tbody>
            {displayedStaff.map(user => (
              <tr 
  key={user.id} 
  onDoubleClick={() => handleEditClick(user)}
  className="border-b border-slate-100 last:border-0 hover:bg-slate-50/50 transition-colors cursor-pointer"
>
                <td className="p-4 text-slate-400 font-mono text-sm">#{user.id}</td>
                <td className="p-4 text-slate-800 font-medium">{user.username}</td>
                <td className="p-4">
                  <span className={`px-2.5 py-1 rounded-md text-xs font-bold uppercase tracking-wider 
                    ${user.role === 'admin' ? 'bg-blue-100 text-blue-700' : 'bg-slate-100 text-slate-600'}`}>
                    {user.role}
                  </span>
                </td>
                <td className="p-4 text-right flex justify-end gap-2">
                  <button onClick={() => handleEditClick(user)} className="text-slate-600 hover:text-blue-600 hover:bg-blue-50 px-3 py-1.5 rounded-md transition-colors text-sm font-medium">Edit</button>
                  <button 
                    onClick={() => setDeleteData({ isOpen: true, id: user.id, username: user.username })} 
                    className="text-slate-600 hover:text-red-600 hover:bg-red-50 px-3 py-1.5 rounded-md transition-colors text-sm font-medium"
                  >
                    Delete
                  </button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      {/* Form Modal (Create/Edit) */}
      <Modal 
        isOpen={isFormModalOpen} 
        onClose={closeFormModal}
        title={editingId ? "Edit Staff Account" : "Create Staff Account"}
        description="Set the username, password, and system permissions."
      >
        <form onSubmit={(e) => { e.preventDefault(); e.stopPropagation(); userForm.handleSubmit(); }}>
          <div className="space-y-4 mt-2 mb-6">
            
            <div>
              <label className="block text-slate-700 font-medium mb-1.5 text-sm">Username</label>
              <userForm.Field name="username" validators={{ onChange: z.string().min(3) }} children={(field) => (
                <div>
                  <input value={field.state.value} onChange={(e) => field.handleChange(e.target.value)} className="w-full px-4 py-2.5 rounded-lg border border-slate-300 focus:border-slate-800 focus:ring-slate-200 focus:outline-none focus:ring-4 transition-all bg-slate-50 focus:bg-white" />
                  {field.state.meta.errors.length > 0 && <p className="text-red-500 text-xs mt-1.5 font-medium">{field.state.meta.errors.join(', ')}</p>}
                </div>
              )} />
            </div>

            <div>
              <label className="block text-slate-700 font-medium mb-1.5 text-sm">
                Password {editingId && <span className="text-slate-400 font-normal ml-1">(Leave blank to keep current)</span>}
              </label>
              <userForm.Field name="password" children={(field) => (
                <input type="password" value={field.state.value} onChange={(e) => field.handleChange(e.target.value)} className="w-full px-4 py-2.5 rounded-lg border border-slate-300 focus:border-slate-800 focus:ring-slate-200 focus:outline-none focus:ring-4 transition-all bg-slate-50 focus:bg-white" placeholder="••••••••" />
              )} />
            </div>

            <div>
              <label className="block text-slate-700 font-medium mb-1.5 text-sm">Role Access</label>
              <userForm.Field name="role" children={(field) => (
                <select value={field.state.value} onChange={(e) => field.handleChange(e.target.value)} className="w-full px-4 py-2.5 rounded-lg border border-slate-300 focus:border-slate-800 focus:ring-slate-200 focus:outline-none focus:ring-4 transition-all bg-slate-50 focus:bg-white">
                  <option value="cashier">Cashier (POS Only)</option>
                  <option value="admin">Admin (Full Access)</option>
                </select>
              )} />
            </div>

          </div>

          <div className="flex gap-3 justify-end pt-2 border-t border-slate-100 pt-4">
            <button type="button" onClick={closeFormModal} className="px-4 py-2 text-slate-600 hover:bg-slate-100 font-medium rounded-lg transition-colors">Cancel</button>
            <userForm.Subscribe selector={(state) => [state.canSubmit, state.isSubmitting]} children={([canSubmit, isSubmitting]) => (
              <button type="submit" disabled={!canSubmit} className="bg-slate-900 hover:bg-slate-800 text-white font-medium py-2 px-6 rounded-lg transition-colors disabled:opacity-50">
                {isSubmitting ? 'Saving...' : 'Save Account'}
              </button>
            )} />
          </div>
        </form>
      </Modal>

      {/* NEW: Confirm Delete Modal */}
      <ConfirmModal 
        isOpen={deleteData.isOpen}
        onClose={() => setDeleteData({ isOpen: false, id: null, username: '' })}
        onConfirm={executeDelete}
        title="Delete Staff Member"
        message={`Are you sure you want to permanently delete the account for "${deleteData.username}"? This action cannot be undone.`}
        confirmText="Yes, delete account"
      />

    </div>
  );
}

export default Staff;