import React, { useState } from 'react';
import { Outlet, Navigate, useLocation } from 'react-router-dom';
import VendorSidebar from './components/VendorSidebar';
import { useVendor } from './VendorContext';

export default function VendorPortalLayout() {
  const { isLoggedIn, vendor } = useVendor();
  const [collapsed, setCollapsed] = useState(false);
  const location = useLocation();

  if (!isLoggedIn) {
    return <Navigate to="/" replace />;
  }

  // Mandatory Onboarding Guard
  // Only allow access to the onboarding page if onboarding is not completed
  const isOnboardingPath = location.pathname === '/portal/onboarding';
  const needsOnboarding = vendor ? !vendor.onboarding_completed : false;

  if (needsOnboarding && !isOnboardingPath) {
    return <Navigate to="/portal/onboarding" replace />;
  }


  // If already onboarded, don't allow back to onboarding page
  if (!needsOnboarding && isOnboardingPath) {
    return <Navigate to="/portal/dashboard" replace />;
  }

  return (
    <div className="min-h-screen bg-[#FAFAFA]">
      <VendorSidebar collapsed={collapsed} onToggle={() => setCollapsed(!collapsed)} />
      
      <main className={`transition-all duration-300 min-h-screen ${collapsed ? 'pl-[72px]' : 'pl-60'}`}>
        <div className="p-6 max-w-[1200px] mx-auto">
          <Outlet />
        </div>
      </main>
    </div>
  );
}
