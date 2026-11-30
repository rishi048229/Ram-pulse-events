import React, { useEffect, useState } from 'react';
import { Outlet, Navigate, useLocation, useNavigate } from 'react-router-dom';
import { LayoutDashboard, CalendarCheck, Target, Menu, Bell } from 'lucide-react';
import VendorSidebar from './components/VendorSidebar';
import { useVendor } from './VendorContext';

const BOTTOM_LINKS = [
  { name: 'Home', path: '/portal/dashboard', icon: LayoutDashboard },
  { name: 'Bookings', path: '/portal/bookings', icon: CalendarCheck },
  { name: 'Leads', path: '/portal/leads', icon: Target },
];

export default function VendorPortalLayout() {
  const { isLoggedIn, vendor, loadingProfile } = useVendor();
  const [collapsed, setCollapsed] = useState(false);
  const [mobileOpen, setMobileOpen] = useState(false);
  const location = useLocation();
  const navigate = useNavigate();

  useEffect(() => {
    setMobileOpen(false);
  }, [location.pathname, location.search]);

  if (!isLoggedIn) {
    return <Navigate to="/" replace />;
  }

  if (loadingProfile) {
    return (
      <div className="min-h-screen bg-[#FAFAFA] flex items-center justify-center text-[#5C2D1F]/50 font-black uppercase tracking-widest text-[10px]">
        Loading profile…
      </div>
    );
  }

  const isOnboardingPath = location.pathname === '/portal/onboarding';
  const needsOnboarding = !vendor?.onboarding_completed;

  if (needsOnboarding && !isOnboardingPath) {
    return <Navigate to="/portal/onboarding" replace />;
  }

  if (!needsOnboarding && isOnboardingPath) {
    return <Navigate to="/portal/dashboard" replace />;
  }

  const isOnboarding = isOnboardingPath;

  // Onboarding is a full-screen flow with its own header: no sidebar, no page padding.
  if (isOnboarding) return <Outlet />;

  return (
    <div className="min-h-screen bg-[#FAFAFA] overflow-x-hidden">
      {!isOnboarding && (
        <header className="md:hidden sticky top-0 z-[85] h-14 px-4 bg-white/95 backdrop-blur border-b border-gray-100 flex items-center justify-between">
          <button
            type="button"
            onClick={() => setMobileOpen(true)}
            className="w-10 h-10 rounded-xl border border-gray-100 flex items-center justify-center text-brand-brown"
            aria-label="Open menu"
          >
            <Menu size={20} />
          </button>
          <span className="text-sm font-bold text-brand-brown">Infiesta</span>
          <button
            type="button"
            onClick={() => navigate('/portal/notifications')}
            className="w-10 h-10 rounded-xl border border-gray-100 flex items-center justify-center text-brand-brown"
            aria-label="Notifications"
          >
            <Bell size={18} />
          </button>
        </header>
      )}

      {mobileOpen && (
        <button
          type="button"
          aria-label="Close menu"
          className="md:hidden fixed inset-0 bg-black/40 z-[88]"
          onClick={() => setMobileOpen(false)}
        />
      )}

      <VendorSidebar
        collapsed={collapsed}
        onToggle={() => setCollapsed((v) => !v)}
        mobileOpen={mobileOpen}
        onClose={() => setMobileOpen(false)}
      />

      <main
        className={`min-h-screen min-w-0 transition-all duration-300 ${
          isOnboarding
            ? 'pl-0'
            : collapsed
              ? 'md:pl-[72px]'
              : 'md:pl-60'
        } ${!isOnboarding ? 'pb-20 md:pb-0' : ''}`}
      >
        <div className="p-4 md:p-6 max-w-[1200px] mx-auto w-full">
          {vendor?.verification_status === 'rejected' && (
            <div role="status" className="mb-4 rounded-xl bg-amber-50 border border-amber-200 px-4 py-3 text-sm text-amber-900">
              <span className="font-bold">Verification needs your attention.</span>{' '}
              {vendor.verification_note}{' '}
              <button type="button" onClick={() => navigate('/portal/profile?tab=verification')} className="font-bold underline">
                Upload again
              </button>
            </div>
          )}
          <Outlet />
        </div>
      </main>

      {!isOnboarding && (
        <nav className="md:hidden fixed bottom-0 inset-x-0 z-[85] bg-white border-t border-gray-100 grid grid-cols-4">
          {BOTTOM_LINKS.map((link) => {
            const Icon = link.icon;
            const active = location.pathname === link.path;
            return (
              <button
                key={link.path}
                type="button"
                onClick={() => navigate(link.path)}
                className={`flex flex-col items-center justify-center gap-1 py-2.5 text-[10px] font-semibold ${
                  active ? 'text-brand-orange' : 'text-gray-400'
                }`}
              >
                <Icon size={18} />
                {link.name}
              </button>
            );
          })}
          <button
            type="button"
            onClick={() => setMobileOpen(true)}
            className="flex flex-col items-center justify-center gap-1 py-2.5 text-[10px] font-semibold text-gray-400"
          >
            <Menu size={18} />
            More
          </button>
        </nav>
      )}
    </div>
  );
}
