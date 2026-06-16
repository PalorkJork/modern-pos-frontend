// /frontend/src/App.jsx

import React, { useState } from "react";
import { Routes, Route, Navigate, useNavigate } from "react-router-dom";
import { Toaster, toast } from "sonner";

// We will create these page files in the next step!
import Navbar from "./components/Navbar";
import Login from "./pages/Login";
import POS from "./pages/POS";
import Dashboard from "./pages/Dashboard";
import Inventory from "./pages/Inventory";
import Customers from "./pages/Customers";
import Categories from './pages/Categories';
import Staff from './pages/Staff';

function App() {
  // App.jsx only cares about ONE thing: Is the user allowed in?
  const [token, setToken] = useState(localStorage.getItem("pos_token") || null);
  const [currentUser, setCurrentUser] = useState(null);
  const navigate = useNavigate();

  const handleLogout = () => {
    setToken(null);
    setCurrentUser(null);
    localStorage.removeItem("pos_token");
    toast.info("Logged out successfully.");
    navigate("/"); // Send them back to the login screen
  };

  // If they don't have a VIP pass (token), trap them on the Login page
  if (!token) {
    return (
      <>
        <Toaster richColors position="top-center" />
        {/* We pass down the setters so the Login page can update the App's state */}
        <Login setToken={setToken} setCurrentUser={setCurrentUser} />
      </>
    );
  }

  // If they DO have a token, show them the navigation and the secure routes
  // ... (Keep the top half of App.jsx exactly the same) ...

  // If they DO have a token, show them the navigation and the secure routes
  return (
    <div className="min-h-screen bg-slate-50 dark:bg-slate-900 text-slate-900 dark:text-slate-100 transition-colors duration-200">
      <Toaster richColors position="top-center" />

      <Navbar currentUser={currentUser} handleLogout={handleLogout} />

      <div className="p-6 pt-0">
        <Routes>
          <Route path="/" element={<Navigate to="/pos" />} />

          {/* Everyone can access the POS */}
          {/* Update this single line in App.jsx */}
<Route path="/pos" element={currentUser ? <POS currentUser={currentUser} /> : <Navigate to="/login" />} />

          {/* SECURED ROUTES: Only load if role === 'admin' */}
          <Route
            path="/dashboard"
            element={
              currentUser?.role === "admin" ? (
                <Dashboard />
              ) : (
                <Navigate to="/pos" />
              )
            }
          />
          <Route
            path="/inventory"
            element={
              currentUser?.role === "admin" ? (
                <Inventory />
              ) : (
                <Navigate to="/pos" />
              )
            }
          />
          {/* Add this new route: */}
          <Route
            path="/customers"
            element={
              currentUser?.role === "admin" ? (
                <Customers />
              ) : (
                <Navigate to="/pos" />
              )
            }
          />
          <Route 
  path="/staff" 
  element={currentUser?.role === 'admin' ? <Staff /> : <Navigate to="/pos" />} 
/>
          <Route 
  path="/categories" 
  element={currentUser?.role === 'admin' ? <Categories /> : <Navigate to="/pos" />} 
/>
        </Routes>
      </div>
    </div>
  );
}

export default App;
