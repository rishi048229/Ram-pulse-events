import React, { useEffect, useState } from 'react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import {
  LayoutDashboard, UserCircle, Package, CalendarCheck, MessageCircle,
  Wallet, BarChart3, Settings, ShieldCheck, LogOut, Sparkles, ChevronLeft,
  Image as ImageIcon, Camera, Target, ClipboardList, Crown, Bell,
} from 'lucide-react';
import api from '../../utils/api';
import { useVendor } from '../VendorContext';

const NAV_GROUPS = [
  {
    label: 'Main',
    links: [
      { name: 'Dashboard', path: '/portal/dashboard', icon: LayoutDashboard },
      { name: 'Leads', path: '/portal/leads', icon: Target },
      { name: 'Bookings', path: '/portal/bookings', icon: CalendarCheck },
      { name: 'Messages', path: '/portal/messages', icon: MessageCircle },
      { name: 'Notifications', path: '/portal/notifications', icon: Bell, badge: 'unread' },
    ],
  },
  {
    label: 'Business',
    links: [
      { name: 'Profile', path: '/portal/profile', icon: UserCircle },
      { name: 'Listing & Booking Rules', path: '/portal/listing', icon: ClipboardList },
      { name: 'Services & Packages', path: '/portal/services', icon: Package },
      { name: 'Portfolio Gallery', path: '/portal/profile?tab=gallery', icon: ImageIcon },
      { name: 'Verification', path: '/portal/profile?tab=verification', icon: ShieldCheck },
    ],
  },
  {
    label: 'Insights',
    links: [
      { name: 'Analytics', path: '/portal/analytics', icon: BarChart3 },
      { name: 'Payments', path: '/portal/payments', icon: Wallet },
      { name: 'Plans & Leads', path: '/portal/plans', icon: Crown },
    ],
  },
  {
    label: 'System',
    links: [
      { name: 'Settings', path: '/portal/settings', icon: Settings },
    ],
  },
];

export default function VendorSidebar({ collapsed, onToggle, mobileOpen = false, onClose }) {
  const location = useLocation();
  const navigate = useNavigate();
  const { vendor, logout } = useVendor();
  const compact = collapsed && !mobileOpen;
  const [unread, setUnread] = useState(0);

  // Unread notifications: checked on every page change and once a minute.
  useEffect(() => {
    let alive = true;
    const check = () => api.get('/notifications/unread-count')
      .then(({ data }) => { if (alive) setUnread(data.unread || 0); })
      .catch(() => {});
    check();
    const timer = setInterval(check, 60000);
    return () => { alive = false; clearInterval(timer); };
  }, [location.pathname]);

  const isActive = (path) => {
    if (path.includes('?')) {
      const [base, query] = path.split('?');
      return location.pathname === base && location.search === `?${query}`;
    }
    return location.pathname === path;
  };

  const avatarUrl = vendor?.profile_image_url || '';

  return (
    <aside
      className={`fixed left-0 top-0 h-full bg-white border-r border-gray-100 z-[90] transition-transform md:transition-all duration-300 flex flex-col w-60 ${
        compact ? 'md:w-[72px]' : 'md:w-60'
      } ${mobileOpen ? 'translate-x-0' : '-translate-x-full'} md:translate-x-0`}
    >
      <div className="h-14 flex items-center px-4 border-b border-gray-100">
        <Link to="/" className="flex items-center gap-2.5 overflow-hidden" onClick={onClose}>
          <div className="w-8 h-8 min-w-[32px] bg-gradient-to-br from-brand-orange to-brand-yellow rounded-lg flex items-center justify-center">
            <Sparkles className="w-4 h-4 text-white" />
          </div>
          {!compact && (
            <div>
              <span className="text-sm font-bold text-brand-brown whitespace-nowrap leading-none block">Infiesta</span>
              <span className="text-[8px] font-bold uppercase tracking-[0.12em] text-brand-orange block">Vendor Portal</span>
            </div>
          )}
        </Link>
      </div>

      {!compact && vendor && (
        <div className="px-4 py-3 border-b border-gray-100">
          <div className="flex flex-col gap-2">
            <div className="flex items-center gap-2.5">
              {avatarUrl ? (
                <img src={avatarUrl} alt="" className="w-8 h-8 rounded-lg object-cover bg-[#FFF0E6]" />
              ) : (
                <div className="w-8 h-8 rounded-lg bg-[#FFF0E6] border border-[#FFD5CC] flex items-center justify-center text-[#D85A30]">
                  <Camera size={14} />
                </div>
              )}
              <div className="min-w-0 flex-1">
                <p className="text-xs font-bold text-brand-brown truncate">{vendor.business_name || vendor.businessName || 'Business Profile'}</p>
                <p className="text-[10px] text-gray-500 truncate font-medium">{vendor.name}</p>
                {(vendor.verified === true || vendor.verified === 'true' || vendor.verification_status === 'verified') && (
                  <div className="flex items-center gap-1 text-[9px] font-semibold text-emerald-600">
                    <ShieldCheck size={9} /> Verified
                  </div>
                )}
              </div>
            </div>
            {(vendor.category || vendor.business_type) && (
              <div className="flex flex-wrap gap-1">
                {vendor.category && (
                  <span className="text-[9px] font-bold px-2 py-0.5 rounded-full bg-brand-orange/10 text-brand-orange truncate max-w-full">
                    {vendor.category}
                  </span>
                )}
                {vendor.business_type && (
                  <span className="text-[9px] font-bold px-2 py-0.5 rounded-full bg-gray-100 text-gray-500 truncate max-w-full">
                    {vendor.business_type}
                  </span>
                )}
              </div>
            )}
            <div className="space-y-1">
              <div className="flex justify-between text-[9px] font-semibold text-gray-500">
                <span>Profile Completion</span>
                <span>{vendor.profile_completed_percentage || 0}%</span>
              </div>
              <div className="h-1.5 w-full bg-gray-100 rounded-full overflow-hidden">
                <div className="h-full bg-brand-orange rounded-full transition-all duration-300" style={{ width: `${vendor.profile_completed_percentage || 0}%` }} />
              </div>
            </div>
          </div>
        </div>
      )}

      <nav className="flex-1 py-3 px-2.5 overflow-y-auto space-y-4">
        {NAV_GROUPS.map((group) => (
          <div key={group.label}>
            {!compact && (
              <p className="px-2.5 mb-1.5 text-[9px] font-bold uppercase tracking-widest text-gray-400">
                {group.label}
              </p>
            )}
            <div className="space-y-0.5">
              {group.links.map((link) => {
                const Icon = link.icon;
                const active = isActive(link.path);
                return (
                  <Link
                    key={link.path}
                    to={link.path}
                    onClick={onClose}
                    title={compact ? link.name : ''}
                    className={`flex items-center gap-2.5 px-2.5 py-2 rounded-lg text-[13px] font-medium transition-all relative group ${
                      active
                        ? 'bg-brand-orange/10 text-brand-orange font-semibold'
                        : 'text-gray-500 hover:bg-gray-50 hover:text-brand-brown'
                    }`}
                  >
                    <Icon size={18} className="min-w-[18px]" />
                    {!compact && <span className="truncate">{link.name}</span>}
                    {link.badge === 'unread' && unread > 0 && (
                      <span className={`ml-auto min-w-[18px] h-[18px] px-1 rounded-full bg-brand-orange text-white text-[10px] font-bold flex items-center justify-center ${compact ? 'absolute top-0.5 right-0.5' : ''}`}>
                        {unread > 99 ? '99+' : unread}
                      </span>
                    )}
                  </Link>
                );
              })}
            </div>
          </div>
        ))}
      </nav>

      <div className="px-2.5 py-3 border-t border-gray-100 space-y-0.5">
        <button
          type="button"
          onClick={onToggle}
          className="hidden md:flex w-full items-center gap-2.5 px-2.5 py-2 rounded-lg text-[13px] font-medium text-gray-400 hover:bg-gray-50 transition-all"
        >
          <ChevronLeft size={18} className={`min-w-[18px] transition-transform ${collapsed ? 'rotate-180' : ''}`} />
          {!compact && <span>Collapse</span>}
        </button>
        <button
          type="button"
          onClick={() => { logout(); navigate('/'); }}
          className="w-full flex items-center gap-2.5 px-2.5 py-2 rounded-lg text-[13px] font-medium text-red-400 hover:bg-red-50 transition-all"
        >
          <LogOut size={18} className="min-w-[18px]" />
          {!compact && <span>Sign Out</span>}
        </button>
      </div>
    </aside>
  );
}
