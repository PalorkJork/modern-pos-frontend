// /frontend/src/components/Modal.jsx
import React, { useEffect } from 'react';

export default function Modal({ isOpen, onClose, title, description, children }) {
  // Prevent scrolling on the background when the modal is open
  useEffect(() => {
    if (isOpen) document.body.style.overflow = 'hidden';
    else document.body.style.overflow = 'unset';
    return () => { document.body.style.overflow = 'unset'; };
  }, [isOpen]);

  if (!isOpen) return null;

  return (
    // Backdrop
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/80 backdrop-blur-sm animate-in fade-in duration-200 p-4 sm:p-0">
      
      {/* Dialog Box */}
      <div className="relative z-50 grid w-full max-w-lg gap-4 bg-white p-6 shadow-lg sm:rounded-xl border border-slate-200 animate-in zoom-in-95 duration-200">
        
        {/* Header Content */}
        <div className="flex flex-col space-y-1.5 text-center sm:text-left">
          <h2 className="text-lg font-semibold leading-none tracking-tight text-slate-900">
            {title}
          </h2>
          {description && (
            <p className="text-sm text-slate-500">
              {description}
            </p>
          )}
        </div>

        {/* Close Button (Top Right X) */}
        <button 
          onClick={onClose}
          className="absolute right-4 top-4 rounded-sm opacity-70 ring-offset-white transition-opacity hover:opacity-100 focus:outline-none focus:ring-2 focus:ring-slate-400 focus:ring-offset-2"
        >
          <svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className="h-4 w-4 text-slate-500">
            <path d="M18 6 6 18"/><path d="m6 6 12 12"/>
          </svg>
          <span className="sr-only">Close</span>
        </button>

        {/* Main Content (Forms go here) */}
        <div className="py-2">
          {children}
        </div>

      </div>
    </div>
  );
}