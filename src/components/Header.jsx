import { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Search, Menu, CalendarHeart, Bell, X } from 'lucide-react';
import logo from '../assets/logo.png';

export default function Header() {
  const [scrolled, setScrolled] = useState(false);
  const [mobileOpen, setMobileOpen] = useState(false);

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 50);
    window.addEventListener('scroll', onScroll);
    return () => window.removeEventListener('scroll', onScroll);
  }, []);

  const icons = [
    { Icon: Search, label: 'Search' },
    { Icon: CalendarHeart, label: 'Events' },
    { Icon: Bell, label: 'Notifications' },
  ];

  return (
    <motion.header
      initial={{ y: -100, opacity: 0 }}
      animate={{ y: 0, opacity: 1 }}
      transition={{ duration: 0.8, ease: [0.25, 0.46, 0.45, 0.94] }}
      className={`fixed top-0 left-0 right-0 z-50 transition-all duration-500 ${
        scrolled
          ? 'bg-[rgba(5,5,8,0.85)] backdrop-blur-xl border-b border-white/[0.06]'
          : 'bg-transparent'
      }`}
    >
      <div className="w-full max-w-[1200px] mx-auto px-6 md:px-10 flex items-center justify-between h-[72px]">
        {/* Logo */}
        <motion.a
          href="#"
          className="group relative flex items-center gap-3 no-underline"
          whileHover={{ scale: 1.03 }}
          whileTap={{ scale: 0.98 }}
        >
          <img 
            src={logo} 
            alt="Ram Pulse Events Logo" 
            className="h-12 md:h-14 w-auto object-contain rounded-xl bg-white/95 p-1.5 shadow-[0_0_15px_rgba(255,255,255,0.05)] group-hover:shadow-[0_0_20px_rgba(212,168,83,0.2)] transition-all duration-300"
          />
          <div className="absolute -inset-2 rounded-2xl bg-gradient-to-r from-[var(--color-gold)]/10 to-[var(--color-purple)]/10 opacity-0 group-hover:opacity-100 transition-opacity duration-500 blur-md -z-10" />
        </motion.a>

        {/* Center spacer */}
        <div className="flex-1" />

        {/* Desktop Icons */}
        <div className="hidden md:flex items-center gap-2">
          {icons.map(({ Icon, label }) => (
            <motion.button
              key={label}
              aria-label={label}
              whileHover={{ scale: 1.12 }}
              whileTap={{ scale: 0.9 }}
              className="group relative w-10 h-10 flex items-center justify-center rounded-xl border border-transparent hover:border-white/[0.08] hover:bg-white/[0.04] transition-all duration-300 cursor-pointer bg-transparent"
            >
              <Icon
                size={18}
                strokeWidth={1.5}
                className="text-[var(--color-text-secondary)] group-hover:text-[var(--color-gold-light)] transition-colors duration-300"
              />
              <div className="absolute inset-0 rounded-xl bg-[var(--color-gold)]/5 opacity-0 group-hover:opacity-100 transition-opacity duration-300" />
            </motion.button>
          ))}
          <div className="w-px h-6 bg-white/[0.06] mx-2" />
          <motion.button
            whileHover={{ scale: 1.05 }}
            whileTap={{ scale: 0.95 }}
            className="btn-primary !py-2.5 !px-6 !text-[0.82rem]"
          >
            Early Access
          </motion.button>
        </div>

        {/* Mobile Menu Toggle */}
        <motion.button
          whileTap={{ scale: 0.9 }}
          onClick={() => setMobileOpen(!mobileOpen)}
          className="md:hidden w-10 h-10 flex items-center justify-center rounded-xl border border-white/[0.08] bg-white/[0.03] cursor-pointer"
        >
          {mobileOpen ? <X size={18} /> : <Menu size={18} />}
        </motion.button>
      </div>

      {/* Mobile Menu */}
      <AnimatePresence>
        {mobileOpen && (
          <motion.div
            initial={{ opacity: 0, height: 0 }}
            animate={{ opacity: 1, height: 'auto' }}
            exit={{ opacity: 0, height: 0 }}
            className="md:hidden bg-[rgba(5,5,8,0.95)] backdrop-blur-xl border-t border-white/[0.06] overflow-hidden"
          >
            <div className="px-6 py-6 flex flex-col gap-4">
              {icons.map(({ Icon, label }) => (
                <button
                  key={label}
                  className="flex items-center gap-3 text-[var(--color-text-secondary)] hover:text-[var(--color-gold-light)] transition-colors py-2 bg-transparent border-none cursor-pointer text-left font-['Inter']"
                >
                  <Icon size={18} strokeWidth={1.5} />
                  {label}
                </button>
              ))}
              <button className="btn-primary mt-2 justify-center">
                Early Access
              </button>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </motion.header>
  );
}
