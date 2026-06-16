// /frontend/src/pages/Categories.jsx
import React, { useState, useEffect } from 'react';
import axios from 'axios';
import { toast } from 'sonner';
import { useForm } from '@tanstack/react-form';
import { zodValidator } from '@tanstack/zod-form-adapter';
import { z } from 'zod';
import Modal from '../components/Modal'; // Import our new Shadcn-style modal

function Categories() {
  const [categories, setCategories] = useState([]);
  const [editingId, setEditingId] = useState(null);
  const [isModalOpen, setIsModalOpen] = useState(false); // Controls the modal

  // --- NEW: Search State ---
  const [searchTerm, setSearchTerm] = useState('');

  const [sortOrder, setSortOrder] = useState('asc');

  // --- NEW: Filter Logic ---
  const displayedCategories = categories
  .filter(cat => cat.name.toLowerCase().includes(searchTerm.toLowerCase()))
  .sort((a, b) => {
    if (sortOrder === 'asc') return a.name.localeCompare(b.name);
    return b.name.localeCompare(a.name);
  });

  const fetchCategories = async () => {
    try {
      const response = await axios.get('http://localhost:5000/api/categories');
      setCategories(response.data);
    } catch (error) {
      console.error("Error fetching categories:", error);
    }
  };

  useEffect(() => { fetchCategories(); }, []);

  const handleDeleteCategory = async (id, name) => {
    if (!window.confirm(`Delete "${name}"?`)) return;
    try {
      await axios.delete(`http://localhost:5000/api/categories/${id}`);
      toast.success('Category deleted.');
      fetchCategories(); 
    } catch (error) {
      toast.error('Cannot delete category. Products are using it.');
    }
  };

  const categoryForm = useForm({
    validatorAdapter: zodValidator(),
    defaultValues: { name: '' },
    onSubmit: async ({ value }) => {
      try {
        if (editingId) {
          await axios.put(`http://localhost:5000/api/categories/${editingId}`, { name: value.name });
          toast.success('Category updated!');
        } else {
          await axios.post('http://localhost:5000/api/categories', { name: value.name });
          toast.success('Category added!');
        }
        closeModal(); 
        fetchCategories();         
      } catch (error) {
        toast.error('Failed to save category.');
      }
    }
  });

  const handleEditClick = (category) => {
    setEditingId(category.id);
    categoryForm.setFieldValue('name', category.name);
    setIsModalOpen(true); // Open the modal for editing
  };

  const openNewModal = () => {
    setEditingId(null);
    categoryForm.reset();
    setIsModalOpen(true);
  };

  const closeModal = () => {
    setIsModalOpen(false);
    setTimeout(() => {
      setEditingId(null);
      categoryForm.reset();
    }, 200); // Wait for closing animation to finish before resetting form
  };

  return (
    <div className="max-w-5xl mx-auto">
      
      {/* Header Section */}
      <div className="flex justify-between items-center mb-8">
        <div>
          <h1 className="text-3xl font-bold text-slate-800">Categories</h1>
          <p className="text-slate-500 mt-1">Manage your store's product classifications.</p>
        </div>
        <button 
          onClick={openNewModal}
          className="bg-slate-900 hover:bg-slate-800 text-white font-medium py-2.5 px-5 rounded-lg transition-colors shadow-sm flex items-center gap-2"
        >
          <svg xmlns="http://www.w3.org/2000/svg" width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M5 12h14"/><path d="M12 5v14"/></svg>
          Add Category
        </button>
      </div>

{/* Replace your current search bar div in Categories with this: */}
<div className="flex gap-4 mb-6 bg-white dark:bg-slate-800 p-4 rounded-xl shadow-sm border border-slate-200 dark:border-slate-700">
  <div className="flex-1 relative">
    <svg xmlns="http://www.w3.org/2000/svg" width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400"><circle cx="11" cy="11" r="8"/><path d="m21 21-4.3-4.3"/></svg>
    <input 
      type="text" 
      placeholder="Search categories..." 
      value={searchTerm}
      onChange={(e) => setSearchTerm(e.target.value)}
      className="w-full pl-10 pr-4 py-2.5 rounded-lg border border-slate-200 dark:border-slate-600 bg-slate-50 dark:bg-slate-900 text-slate-900 dark:text-white focus:outline-none focus:border-blue-500 transition-colors text-sm"
    />
  </div>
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
              <th className="p-4 font-medium">Category Name</th>
              <th className="p-4 font-medium text-right">Actions</th>
            </tr>
          </thead>
          <tbody>
            {displayedCategories.map(cat => (
              <tr 
  key={cat.id} 
  onDoubleClick={() => handleEditClick(cat)}
  className="border-b border-slate-100 last:border-0 hover:bg-slate-50/50 transition-colors cursor-pointer"
>
                <td className="p-4 text-slate-400 font-mono text-sm">#{cat.id}</td>
                <td className="p-4 text-slate-800 font-medium">{cat.name}</td>
                <td className="p-4 text-right flex justify-end gap-2">
                  <button onClick={() => handleEditClick(cat)} className="text-slate-600 hover:text-blue-600 hover:bg-blue-50 px-3 py-1.5 rounded-md transition-colors text-sm font-medium">Edit</button>
                  <button onClick={() => handleDeleteCategory(cat.id, cat.name)} className="text-slate-600 hover:text-red-600 hover:bg-red-50 px-3 py-1.5 rounded-md transition-colors text-sm font-medium">Delete</button>
                </td>
              </tr>
            ))}
            {categories.length === 0 && (
              <tr>
                <td colSpan="3" className="p-8 text-center text-slate-400">No categories found. Click "Add Category" to start.</td>
              </tr>
            )}
          </tbody>
        </table>
      </div>

      {/* The Universal Modal Wrapper */}
      <Modal 
        isOpen={isModalOpen} 
        onClose={closeModal}
        title={editingId ? "Edit Category" : "Create Category"}
        description="Enter the details for the product category below."
      >
        <form onSubmit={(e) => { e.preventDefault(); e.stopPropagation(); categoryForm.handleSubmit(); }}>
          <div className="mb-6 mt-2">
            <label className="block text-slate-700 font-medium mb-2 text-sm">Category Name</label>
            <categoryForm.Field name="name" validators={{ onChange: z.string().min(2, "Must be at least 2 characters") }} children={(field) => (
              <div>
                <input 
                  value={field.state.value} 
                  onChange={(e) => field.handleChange(e.target.value)} 
                  className={`w-full px-4 py-2.5 rounded-lg border ${field.state.meta.errors.length ? 'border-red-500 focus:ring-red-200' : 'border-slate-300 focus:border-slate-800 focus:ring-slate-200'} focus:outline-none focus:ring-4 transition-all bg-slate-50 focus:bg-white`} 
                  placeholder="e.g. Beverages" 
                />
                {field.state.meta.errors.length > 0 && <p className="text-red-500 text-xs mt-1.5 font-medium">{field.state.meta.errors.join(', ')}</p>}
              </div>
            )} />
          </div>

          <div className="flex gap-3 justify-end pt-2">
            <button type="button" onClick={closeModal} className="px-4 py-2 text-slate-600 hover:bg-slate-100 font-medium rounded-lg transition-colors">
              Cancel
            </button>
            <categoryForm.Subscribe selector={(state) => [state.canSubmit, state.isSubmitting]} children={([canSubmit, isSubmitting]) => (
              <button type="submit" disabled={!canSubmit} className="bg-slate-900 hover:bg-slate-800 text-white font-medium py-2 px-6 rounded-lg transition-colors disabled:opacity-50">
                {isSubmitting ? 'Saving...' : 'Save Category'}
              </button>
            )} />
          </div>
        </form>
      </Modal>

    </div>
  );
}

export default Categories;