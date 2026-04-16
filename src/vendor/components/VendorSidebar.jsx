import React from 'react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import {
  LayoutDashboard, UserCircle, Package, CalendarCheck, MessageCircle,
  Wallet, BarChart3, Settings, ShieldCheck, LogOut, Sparkles, ChevronLeft,
  Camera, Image as ImageIcon,
} from 'lucide-react';
import { useVendor } from '../VendorContext';

const NAV_GROUPS = [
  {
    label: 'Main',
    links: [
      { name: 'Dashboard', path: '/portal/dashboard', icon: LayoutDashboard },
      { name: 'Bookings', path: '/portal/bookings', icon: CalendarCheck },
      { name: 'Messages', path: '/portal/messages', icon: MessageCircle },
    ],
  },
  {
    label: 'Business',
    links: [
      { name: 'Profile', path: '/portal/profile', icon: UserCircle },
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
    ],
  },
  {
    label: 'System',
    links: [
      { name: 'Settings', path: '/portal/settings', icon: Settings },
    ],
  },
];

export default function VendorSidebar({ collapsed, onToggle }) {
  const location = useLocation();
  const navigate = useNavigate();
  const { vendor, logout } = useVendor();

  const isActive = (path) => {
    if (path.includes('?')) {
      const [base, query] = path.split('?');
      return location.pathname === base && location.search === `?${query}`;
    }
    return location.pathname === path;
  };

  return (
    <aside className={`fixed left-0 top-0 h-full bg-white border-r border-gray-100 z-[90] transition-all duration-300 flex flex-col ${collapsed ? 'w-[72px]' : 'w-60'}`}>
      {/* Logo */}
      <div className="h-14 flex items-center px-4 border-b border-gray-100">
        <Link to="/" className="flex items-center gap-2.5 overflow-hidden">
          <div className="w-8 h-8 min-w-[32px] bg-gradient-to-br from-brand-orange to-brand-yellow rounded-lg flex items-center justify-center">
            <Sparkles className="w-4 h-4 text-white" />
          </div>
          {!collapsed && (
            <div>
              <span className="text-sm font-bold text-brand-brown whitespace-nowrap leading-none block">Infiesta</span>
              <span className="text-[8px] font-bold uppercase tracking-[0.12em] text-brand-orange block">Vendor Portal</span>
            </div>
          )}
        </Link>
      </div>

      {/* Vendor quick-info */}
      {!collapsed && vendor && (
        <div className="px-4 py-3 border-b border-gray-100">
          <div className="flex items-center gap-2.5">
            <img src={vendor.avatar} alt={vendor.name} className="w-8 h-8 rounded-lg object-cover" />
            <div className="min-w-0">
              <p className="text-xs font-semibold text-brand-brown truncate">{vendor.businessName || vendor.business_name}</p>
              <div className="flex items-center gap-1 text-[9px] font-semibold text-emerald-600">
                <ShieldCheck size={9} /> Verified
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Navigation */}
      <nav className="flex-1 py-3 px-2.5 overflow-y-auto space-y-4">
        {NAV_GROUPS.map((group) => (
          <div key={group.label}>
            {!collapsed && (
              <p className="px-2.5 mb-1.5 text-[9px] font-bold uppercase tracking-widest text-gray-400">
                {group.label}
              </p>
            )}
            <div className="space-y-0.5">
              {group.links.map((link) => {
                const Icon = link.icon;
                const active = isActive(link.path);
                const unread = link.name === 'Messages' ? 3 : link.name === 'Bookings' ? 1 : 0;
                return (
                  <Link
                    key={link.path}
                    to={link.path}
                    title={collapsed ? link.name : ''}
                    className={`flex items-center gap-2.5 px-2.5 py-2 rounded-lg text-[13px] font-medium transition-all relative group ${
                      active
                        ? 'bg-brand-orange/10 text-brand-orange font-semibold'
                        : 'text-gray-500 hover:bg-gray-50 hover:text-brand-brown'
                    }`}
                  >
                    <Icon size={18} className="min-w-[18px]" />
                    {!collapsed && <span>{link.name}</span>}
                    {unread > 0 && (
                      <span className={`${collapsed ? 'absolute top-0.5 right-0.5' : 'ml-auto'} w-4 h-4 bg-brand-orange text-white text-[9px] font-bold rounded-full flex items-center justify-center`}>
                        {unread}
                      </span>
                    )}
                    {collapsed && (
                      <div className="absolute left-full ml-2 px-2.5 py-1 bg-gray-800 text-white text-[11px] font-medium rounded-md opacity-0 pointer-events-none group-hover:opacity-100 transition-opacity whitespace-nowrap z-50">
                        {link.name}
                      </div>
                    )}
                  </Link>
                );
              })}
            </div>
          </div>
        ))}
      </nav>

      {/* Bottom actions */}
      <div className="px-2.5 py-3 border-t border-gray-100 space-y-0.5">
        <button
          onClick={onToggle}
          className="w-full flex items-center gap-2.5 px-2.5 py-2 rounded-lg text-[13px] font-medium text-gray-400 hover:bg-gray-50 transition-all"
        >
          <ChevronLeft size={18} className={`min-w-[18px] transition-transform ${collapsed ? 'rotate-180' : ''}`} />
          {!collapsed && <span>Collapse</span>}
        </button>
        <button
          onClick={() => { logout(); navigate('/'); }}
          className="w-full flex items-center gap-2.5 px-2.5 py-2 rounded-lg text-[13px] font-medium text-red-400 hover:bg-red-50 transition-all"
        >
          <LogOut size={18} className="min-w-[18px]" />
          {!collapsed && <span>Sign Out</span>}
        </button>
      </div>
    </aside>
  );
}
