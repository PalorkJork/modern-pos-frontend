// /frontend/src/pages/Inventory.jsx
import React, { useState, useEffect } from "react";
import axios from "axios";
import { toast } from "sonner";
import { useForm } from "@tanstack/react-form";
import { zodValidator } from "@tanstack/zod-form-adapter";
import { z } from "zod";
import Modal from "../components/Modal";

function Inventory() {
  const [products, setProducts] = useState([]);
  const [categories, setCategories] = useState([]);
  const [editingId, setEditingId] = useState(null);
  const [isModalOpen, setIsModalOpen] = useState(false);

  // Right below your existing searchTerm and filterCategory states:
const [sortOrder, setSortOrder] = useState('asc'); // 'asc' for A-Z, 'desc' for Z-A

  // --- NEW: Search & Filter States ---
  const [searchTerm, setSearchTerm] = useState('');
  const [filterCategory, setFilterCategory] = useState('All');

  // --- NEW: Filter Logic ---
// Replace your current displayedProducts logic with this:
const displayedProducts = products
  .filter(product => {
    const matchesSearch = product.name.toLowerCase().includes(searchTerm.toLowerCase());
    const matchesCategory = filterCategory === 'All' || product.categoryId === Number(filterCategory);
    return matchesSearch && matchesCategory;
  })
  .sort((a, b) => {
    if (sortOrder === 'asc') return a.name.localeCompare(b.name);
    return b.name.localeCompare(a.name);
  });

  const fetchData = async () => {
    try {
      const [prodRes, catRes] = await Promise.all([
        axios.get("http://localhost:5000/api/products"),
        axios.get("http://localhost:5000/api/categories"),
      ]);
      setProducts(prodRes.data);
      setCategories(catRes.data);
    } catch (error) {
      console.error("Error fetching data:", error);
    }
  };

  useEffect(() => {
    fetchData();
  }, []);

  const handleDeleteProduct = async (id, name) => {
    if (!window.confirm(`Delete ${name}?`)) return;
    try {
      await axios.delete(`http://localhost:5000/api/products/${id}`);
      toast.success("Product deleted.");
      fetchData();
    } catch (error) {
      toast.error("Failed to delete product.");
    }
  };

  const productForm = useForm({
    validatorAdapter: zodValidator(),
    defaultValues: {
      name: "",
      price: "",
      stockQuantity: "",
      categoryId: "",
      image: null,
    },
    onSubmit: async ({ value }) => {
      try {
        const formData = new FormData();
        formData.append("name", value.name);
        formData.append("price", Number(value.price));
        formData.append("stockQuantity", Number(value.stockQuantity));
        formData.append(
          "categoryId",
          value.categoryId || categories[0]?.id || 1,
        );
        if (value.image) formData.append("image", value.image);

        if (editingId) {
          await axios.put(
            `http://localhost:5000/api/products/${editingId}`,
            formData,
            { headers: { "Content-Type": "multipart/form-data" } },
          );
          toast.success("Product updated!");
        } else {
          await axios.post("http://localhost:5000/api/products", formData, {
            headers: { "Content-Type": "multipart/form-data" },
          });
          toast.success("Product added!");
        }

        closeModal();
        fetchData();
      } catch (error) {
        toast.error("Server rejected the product data.");
      }
    },
  });

  const handleEditClick = (product) => {
    setEditingId(product.id);
    productForm.setFieldValue("name", product.name);
    productForm.setFieldValue("price", product.price.toString());
    productForm.setFieldValue(
      "stockQuantity",
      product.stockQuantity.toString(),
    );
    productForm.setFieldValue("categoryId", product.categoryId);
    productForm.setFieldValue("image", null);
    setIsModalOpen(true);
  };

  const openNewModal = () => {
    setEditingId(null);
    productForm.reset();
    setIsModalOpen(true);
  };

  const closeModal = () => {
    setIsModalOpen(false);
    setTimeout(() => {
      setEditingId(null);
      productForm.reset();
    }, 200);
  };

  return (
    <div className="max-w-6xl mx-auto">
      {/* Header Section */}
      <div className="flex justify-between items-center mb-8">
        <div>
          <h1 className="text-3xl font-bold text-slate-800">Inventory</h1>
          <p className="text-slate-500 mt-1">
            Manage products, pricing, and stock levels.
          </p>
        </div>
        <button
          onClick={openNewModal}
          className="bg-slate-900 hover:bg-slate-800 text-white font-medium py-2.5 px-5 rounded-lg transition-colors shadow-sm flex items-center gap-2"
        >
          <svg
            xmlns="http://www.w3.org/2000/svg"
            width="18"
            height="18"
            viewBox="0 0 24 24"
            fill="none"
            stroke="currentColor"
            strokeWidth="2"
            strokeLinecap="round"
            strokeLinejoin="round"
          >
            <path d="M5 12h14" />
            <path d="M12 5v14" />
          </svg>
          Add Product
        </button>
      </div>

      {/* --- NEW: Search & Filter Bar --- */}
      <div className="flex flex-col sm:flex-row gap-4 mb-6 bg-white dark:bg-slate-800 p-4 rounded-xl shadow-sm border border-slate-200 dark:border-slate-700">
        <div className="flex-1 relative">
          <svg xmlns="http://www.w3.org/2000/svg" width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400"><circle cx="11" cy="11" r="8"/><path d="m21 21-4.3-4.3"/></svg>
          <input 
            type="text" 
            placeholder="Search products by name..." 
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            className="w-full pl-10 pr-4 py-2.5 rounded-lg border border-slate-200 dark:border-slate-600 bg-slate-50 dark:bg-slate-900 text-slate-900 dark:text-white focus:outline-none focus:border-blue-500 transition-colors text-sm"
          />
        </div>
        <select 
          value={filterCategory} 
          onChange={(e) => setFilterCategory(e.target.value)}
          className="sm:w-64 px-4 py-2.5 rounded-lg border border-slate-200 dark:border-slate-600 bg-slate-50 dark:bg-slate-900 text-slate-900 dark:text-white focus:outline-none focus:border-blue-500 transition-colors text-sm font-medium"
        >
          <option value="All">All Categories</option>
          {categories.map(c => <option key={c.id} value={c.id}>{c.name}</option>)}
        </select>

        {/* Add this <select> right below your Category <select> inside the search bar div: */}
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
      <div className="bg-white dark:bg-slate-800 rounded-xl shadow-sm border border-slate-200 dark:border-slate-700 overflow-hidden">
        <table className="w-full text-left border-collapse">
          <thead>
            <tr className="bg-slate-50/50 dark:bg-slate-900/50 text-slate-500 dark:text-slate-400 text-sm border-b border-slate-200 dark:border-slate-700">
              <th className="p-4 font-medium w-16">Image</th>
              <th className="p-4 font-medium">Name</th>
              <th className="p-4 font-medium">Category</th>
              <th className="p-4 font-medium">Price</th>
              <th className="p-4 font-medium">Stock</th>
              <th className="p-4 font-medium text-right">Actions</th>
            </tr>
          </thead>
          <tbody>
            {/* --- CHANGED: Now mapping over displayedProducts --- */}
            {displayedProducts.map(product => (
              <tr key={product.id} onDoubleClick={() => handleEditClick(product)} className="border-b border-slate-100 dark:border-slate-700 last:border-0 hover:bg-slate-50/50 dark:hover:bg-slate-900/50 transition-colors cursor-pointer">
                <td className="p-4">
                  {product.imageUrl ? (
                    <img src={`http://localhost:5000${product.imageUrl}`} alt={product.name} className="w-10 h-10 object-contain rounded-md border border-slate-200 dark:border-slate-600 bg-white dark:bg-slate-700" />
                  ) : (
                    <div className="w-10 h-10 bg-slate-100 dark:bg-slate-700 rounded-md border border-slate-200 dark:border-slate-600 flex items-center justify-center text-[10px] font-bold text-slate-400 dark:text-slate-500 uppercase">N/A</div>
                  )}
                </td>
                <td className="p-4 text-slate-800 dark:text-white font-medium">{product.name}</td>
                <td className="p-4 text-slate-500 dark:text-slate-400">{product.category?.name || 'Uncategorized'}</td>
                <td className="p-4 text-slate-800 dark:text-white font-bold">${Number(product.price).toFixed(2)}</td>
                <td className="p-4">
                  <span className={`px-2.5 py-1 rounded-md text-xs font-bold ${product.stockQuantity < 10 ? 'bg-red-100 dark:bg-red-900/30 text-red-700 dark:text-red-400' : 'bg-slate-100 dark:bg-slate-700 text-slate-600 dark:text-slate-300'}`}>
                    {product.stockQuantity}
                  </span>
                </td>
                <td className="p-4 text-right flex justify-end gap-2">
                  <button onClick={(e) => { e.stopPropagation(); handleEditClick(product); }} className="text-slate-600 dark:text-slate-400 hover:text-blue-600 dark:hover:text-blue-400 hover:bg-blue-50 dark:hover:bg-blue-900/20 px-3 py-1.5 rounded-md transition-colors text-sm font-medium">Edit</button>
                  <button onClick={(e) => { e.stopPropagation(); handleDeleteProduct(product.id, product.name); }} className="text-slate-600 dark:text-slate-400 hover:text-red-600 dark:hover:text-red-400 hover:bg-red-50 dark:hover:bg-red-900/20 px-3 py-1.5 rounded-md transition-colors text-sm font-medium">Delete</button>
                </td>
              </tr>
            ))}
            {displayedProducts.length === 0 && (
              <tr>
                <td colSpan="6" className="p-12 text-center text-slate-400 dark:text-slate-500 font-medium">No products match your search criteria.</td>
              </tr>
            )}
          </tbody>
        </table>
      </div>

      {/* Modal Overlay */}
      <Modal
        isOpen={isModalOpen}
        onClose={closeModal}
        title={editingId ? "Edit Product" : "Add New Product"}
        description="Enter the item details and upload an image."
      >
        <form
          onSubmit={(e) => {
            e.preventDefault();
            e.stopPropagation();
            productForm.handleSubmit();
          }}
        >
          <div className="space-y-4 mt-2 mb-6">
            <div>
              <label className="block text-slate-700 font-medium mb-1.5 text-sm">
                Product Name
              </label>
              <productForm.Field
                name="name"
                children={(field) => (
                  <input
                    value={field.state.value}
                    onChange={(e) => field.handleChange(e.target.value)}
                    className="w-full px-4 py-2.5 rounded-lg border border-slate-300 focus:border-slate-800 focus:ring-slate-200 focus:outline-none focus:ring-4 transition-all bg-slate-50 focus:bg-white"
                  />
                )}
              />
            </div>

            <div className="grid grid-cols-2 gap-4">
              <div>
                <label className="block text-slate-700 font-medium mb-1.5 text-sm">
                  Price ($)
                </label>
                <productForm.Field
                  name="price"
                  children={(field) => (
                    <input
                      type="number"
                      step="0.01"
                      value={field.state.value}
                      onChange={(e) => field.handleChange(e.target.value)}
                      className="w-full px-4 py-2.5 rounded-lg border border-slate-300 focus:border-slate-800 focus:ring-slate-200 focus:outline-none focus:ring-4 transition-all bg-slate-50 focus:bg-white"
                    />
                  )}
                />
              </div>
              <div>
                <label className="block text-slate-700 font-medium mb-1.5 text-sm">
                  Stock Quantity
                </label>
                <productForm.Field
                  name="stockQuantity"
                  children={(field) => (
                    <input
                      type="number"
                      value={field.state.value}
                      onChange={(e) => field.handleChange(e.target.value)}
                      className="w-full px-4 py-2.5 rounded-lg border border-slate-300 focus:border-slate-800 focus:ring-slate-200 focus:outline-none focus:ring-4 transition-all bg-slate-50 focus:bg-white"
                    />
                  )}
                />
              </div>
            </div>

            <div>
              <label className="block text-slate-700 font-medium mb-1.5 text-sm">
                Category
              </label>
              <productForm.Field
                name="categoryId"
                children={(field) => (
                  <select
                    value={field.state.value}
                    onChange={(e) => field.handleChange(e.target.value)}
                    className="w-full px-4 py-2.5 rounded-lg border border-slate-300 focus:border-slate-800 focus:ring-slate-200 focus:outline-none focus:ring-4 transition-all bg-slate-50 focus:bg-white"
                  >
                    <option value="">Select Category...</option>
                    {categories.map((c) => (
                      <option key={c.id} value={c.id}>
                        {c.name}
                      </option>
                    ))}
                  </select>
                )}
              />
            </div>

            <div>
              <label className="block text-slate-700 font-medium mb-1.5 text-sm">
                Image{" "}
                {editingId && (
                  <span className="text-slate-400 font-normal">
                    (Leave blank to keep existing)
                  </span>
                )}
              </label>
              <productForm.Field
                name="image"
                children={(field) => (
                  <input
                    type="file"
                    accept="image/*"
                    onChange={(e) => field.handleChange(e.target.files[0])}
                    className="w-full px-4 py-2 rounded-lg border border-slate-300 text-sm bg-slate-50"
                  />
                )}
              />
            </div>
          </div>

          <div className="flex gap-3 justify-end pt-2 border-t border-slate-100 pt-4">
            <button
              type="button"
              onClick={closeModal}
              className="px-4 py-2 text-slate-600 hover:bg-slate-100 font-medium rounded-lg transition-colors"
            >
              Cancel
            </button>
            <productForm.Subscribe
              selector={(state) => [state.canSubmit, state.isSubmitting]}
              children={([canSubmit, isSubmitting]) => (
                <button
                  type="submit"
                  disabled={!canSubmit}
                  className="bg-slate-900 hover:bg-slate-800 text-white font-medium py-2 px-6 rounded-lg transition-colors disabled:opacity-50"
                >
                  {isSubmitting ? "Saving..." : "Save Product"}
                </button>
              )}
            />
          </div>
        </form>
      </Modal>
    </div>
  );
}

export default Inventory;
