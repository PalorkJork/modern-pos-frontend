// /frontend/src/components/Navbar.jsx
import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';

function Navbar({ currentUser, handleLogout }) {
  const isAdmin = currentUser?.role === 'admin';
  
  // --- NEW: Dark Mode State ---
  const [isDarkMode, setIsDarkMode] = useState(false);

  // Check user's system preference or local storage on load
  useEffect(() => {
    if (localStorage.getItem('theme') === 'dark' || (!('theme' in localStorage) && window.matchMedia('(prefers-color-scheme: dark)').matches)) {
      setIsDarkMode(true);
      document.documentElement.classList.add('dark');
    }
  }, []);

  const toggleDarkMode = () => {
    if (isDarkMode) {
      document.documentElement.classList.remove('dark');
      localStorage.setItem('theme', 'light');
      setIsDarkMode(false);
    } else {
      document.documentElement.classList.add('dark');
      localStorage.setItem('theme', 'dark');
      setIsDarkMode(true);
    }
  };

  return (
    <nav className="bg-white dark:bg-slate-900 border-b border-slate-200 dark:border-slate-800 px-6 py-4 flex justify-between items-center mb-6 shadow-sm transition-colors">
      <div className="flex gap-4">
        <Link to="/pos" className="px-4 py-2 rounded-lg font-bold text-slate-500 hover:bg-slate-100 dark:hover:bg-slate-800 hover:text-blue-600 transition-colors">POS Register</Link>
        {isAdmin && (
          <>
            <Link to="/dashboard" className="px-4 py-2 rounded-lg font-bold text-slate-500 hover:bg-slate-100 dark:hover:bg-slate-800 hover:text-blue-600 transition-colors">Sales Dashboard</Link>
            <Link to="/categories" className="px-4 py-2 rounded-lg font-bold text-slate-500 hover:bg-slate-100 dark:hover:bg-slate-800 hover:text-blue-600 transition-colors">Categories</Link>
            <Link to="/inventory" className="px-4 py-2 rounded-lg font-bold text-slate-500 hover:bg-slate-100 dark:hover:bg-slate-800 hover:text-blue-600 transition-colors">Inventory</Link>
            <Link to="/customers" className="px-4 py-2 rounded-lg font-bold text-slate-500 hover:bg-slate-100 dark:hover:bg-slate-800 hover:text-blue-600 transition-colors">Customers</Link>
            <Link to="/staff" className="px-4 py-2 rounded-lg font-bold text-slate-500 hover:bg-slate-100 dark:hover:bg-slate-800 hover:text-blue-600 transition-colors">Staff</Link>
          </>
        )}
      </div>
      
      <div className="flex items-center gap-4 border-l pl-4 border-slate-200 dark:border-slate-700">
        
        {/* NEW: Dark Mode Button */}
        <button onClick={toggleDarkMode} className="p-2 rounded-full hover:bg-slate-100 dark:hover:bg-slate-800 text-slate-500 transition-colors">
          {isDarkMode ? '☀️' : '🌙'}
        </button>

        <span className="text-sm font-semibold text-slate-600 dark:text-slate-300">
          {currentUser ? `${currentUser.username} (${currentUser.role})` : 'Staff'}
        </span>
        <button onClick={handleLogout} className="bg-slate-100 dark:bg-slate-800 hover:bg-red-100 dark:hover:bg-red-900/30 text-slate-600 dark:text-slate-300 hover:text-red-600 text-sm font-bold py-2 px-4 rounded-lg transition-colors">
          Logout
        </button>
      </div>
    </nav>
  );
}

export default Navbar;