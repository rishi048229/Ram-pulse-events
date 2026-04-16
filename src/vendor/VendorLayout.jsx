import React from 'react';
import { Outlet } from 'react-router-dom';
import VendorNavbar from './components/VendorNavbar';

export default function VendorLayout() {
  return (
    <div className="flex flex-col min-h-screen bg-[#FAF9F6] selection:bg-brand-orange selection:text-white">
      <VendorNavbar />
      <main className="flex-1 pt-20">
        <Outlet />
      </main>
      <footer className="bg-white border-t border-brand-cream/50 py-12">
        <div className="max-w-[1200px] mx-auto px-6 text-center">
          <p className="text-brand-brown/50 text-sm font-semibold">
            &copy; {new Date().getFullYear()} Infiesta – Infinite Celebrations. All rights reserved.
          </p>
        </div>
      </footer>
    </div>
  );
}
