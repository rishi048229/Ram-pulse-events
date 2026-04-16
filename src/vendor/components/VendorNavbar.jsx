import React, { useState } from 'react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import { Tent, Menu, X, LogIn, ChevronRight } from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';
import { useVendor } from '../VendorContext';

const PUBLIC_LINKS = [
  { name: 'Home', path: '/' },
  { name: 'How It Works', path: '#' }, // Temporarily disabled until page created
  { name: 'Benefits', path: '#' },
  { name: 'Reviews', path: '#' },
  { name: 'Pricing', path: '#' },
  { name: 'FAQ', path: '/support' },
];

export default function VendorNavbar() {
  const location = useLocation();
  const navigate = useNavigate();
  const { isLoggedIn, login, vendor } = useVendor();
  const [mobileOpen, setMobileOpen] = useState(false);

  const isActive = (path) => location.pathname === path;

  return (
    <>
      <nav className="fixed top-0 left-0 w-full h-20 bg-white/80 backdrop-blur-xl border-b border-brand-cream/50 z-[100]">
        <div className="max-w-[1200px] mx-auto h-full px-6 flex items-center justify-between">
          <Link to="/" className="flex items-center gap-3">
            <div className="w-10 h-10 bg-gradient-to-br from-brand-orange to-brand-yellow rounded-xl flex items-center justify-center">
              <Tent className="w-5 h-5 text-white" />
            </div>
            <div>
              <span className="text-lg font-bold text-brand-brown">Infiesta</span>
              <span className="text-[10px] font-black uppercase tracking-[0.2em] text-brand-orange block -mt-1">Vendor Portal</span>
            </div>
          </Link>

          {/* Desktop Nav */}
          <div className="hidden lg:flex items-center gap-1">
            {PUBLIC_LINKS.map((link) => (
              <Link
                key={link.path}
                to={link.path}
                className={`px-4 py-2 rounded-xl text-sm font-semibold transition-all ${
                  isActive(link.path)
                    ? 'text-brand-orange bg-brand-orange/5'
                    : 'text-brand-brown/70 hover:text-brand-orange hover:bg-brand-orange/5'
                }`}
              >
                {link.name}
              </Link>
            ))}
          </div>

          {/* Right Actions */}
          <div className="flex items-center gap-3">
            {isLoggedIn ? (
              <div className="hidden sm:flex items-center gap-4">
                <div className="flex flex-col items-end">
                  <span className="text-xs font-black text-brand-brown italic">Welcome,</span>
                  <span className="text-sm font-black text-brand-orange leading-none">{vendor?.name?.split(' ')[0] || 'User'}</span>
                </div>
                <button
                  onClick={() => navigate('/portal/dashboard')}
                  className="flex items-center gap-2 px-5 py-2.5 bg-brand-orange text-white text-sm font-bold rounded-xl hover:brightness-110 transition-all shadow-lg shadow-brand-orange/20"
                >
                  Dashboard <ChevronRight size={16} />
                </button>
              </div>
            ) : (
              <>
                <button
                  onClick={() => navigate('/login')}
                  className="hidden sm:flex items-center gap-2 px-4 py-2.5 text-brand-brown text-sm font-semibold rounded-xl hover:bg-brand-cream transition-all"
                >
                  <LogIn size={16} /> Sign In
                </button>
                <Link
                  to="/join"
                  className="hidden sm:flex items-center gap-2 px-5 py-2.5 bg-brand-orange text-white text-sm font-bold rounded-xl hover:brightness-110 transition-all shadow-lg shadow-brand-orange/20"
                >
                  Join Free
                </Link>
              </>
            )}
            <button
              onClick={() => setMobileOpen(true)}
              className="lg:hidden w-10 h-10 flex items-center justify-center rounded-xl text-brand-brown hover:bg-brand-cream transition-all"
            >
              <Menu size={22} />
            </button>
          </div>
        </div>
      </nav>

      {/* Mobile Menu */}
      <AnimatePresence>
        {mobileOpen && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 z-[200] bg-brand-brown/40 backdrop-blur-sm"
            onClick={() => setMobileOpen(false)}
          >
            <motion.div
              initial={{ x: '100%' }}
              animate={{ x: 0 }}
              exit={{ x: '100%' }}
              transition={{ type: 'spring', damping: 30, stiffness: 300 }}
              className="absolute right-0 top-0 h-full w-80 bg-white shadow-2xl p-6"
              onClick={(e) => e.stopPropagation()}
            >
              <div className="flex justify-between items-center mb-8">
                <span className="font-bold text-brand-brown">Menu</span>
                <button onClick={() => setMobileOpen(false)} className="w-10 h-10 flex items-center justify-center rounded-xl text-brand-brown hover:bg-brand-cream">
                  <X size={20} />
                </button>
              </div>
              <div className="flex flex-col gap-1">
                {PUBLIC_LINKS.map((link) => (
                  <Link
                    key={link.path}
                    to={link.path}
                    onClick={() => setMobileOpen(false)}
                    className={`px-4 py-3 rounded-xl text-sm font-semibold transition-all ${
                      isActive(link.path) ? 'text-brand-orange bg-brand-orange/5' : 'text-brand-brown/70 hover:bg-brand-cream'
                    }`}
                  >
                    {link.name}
                  </Link>
                ))}
              </div>
              <div className="mt-6 pt-6 border-t border-brand-cream flex flex-col gap-3">
                {isLoggedIn ? (
                  <button onClick={() => { navigate('/portal/dashboard'); setMobileOpen(false); }} className="w-full py-3 bg-brand-orange text-white font-bold rounded-xl">
                    Hello, {vendor?.name?.split(' ')[0]}
                  </button>
                ) : (
                  <>
                    <button onClick={() => { navigate('/login'); setMobileOpen(false); }} className="w-full py-3 border border-brand-cream text-brand-brown font-bold rounded-xl hover:bg-brand-cream">
                      Sign In
                    </button>
                    <Link to="/join" onClick={() => setMobileOpen(false)} className="w-full py-3 bg-brand-orange text-white text-center font-bold rounded-xl">
                      Join Free
                    </Link>
                  </>
                )}
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </>
  );
}
