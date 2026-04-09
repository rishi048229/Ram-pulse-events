import React from 'react';
import { Link, useLocation } from 'react-router-dom';
import { User, Search, Menu, Tent } from 'lucide-react';

export default function Navbar() {
  const location = useLocation();

  const isActive = (path) => location.pathname === path 
    ? 'text-brand-orange after:w-full' 
    : 'text-brand-brown after:w-0';

  return (
    <nav className="fixed top-0 left-0 w-full h-20 bg-brand-cream shadow-sm z-[100] transition-all duration-300">
      <div className="max-w-[1200px] mx-auto h-full px-6 flex items-center justify-between">
        <Link to="/" className="flex items-center gap-3 text-2xl font-bold text-brand-orange">
          <Tent className="w-8 h-8" />
          <span>Ram Pulse Events</span>
        </Link>
        
        <div className="hidden md:flex gap-8 items-center">
          {[
            { name: 'Home', path: '/' },
            { name: 'Vendors', path: '/vendors' },
            { name: 'Plan Event', path: '/plan' },
            { name: 'Explore Services', path: '/services' },
            { name: 'My Events', path: '/my-events' },
          ].map((link) => (
            <Link 
              key={link.path}
              to={link.path} 
              className={`font-medium relative py-2 transition-colors duration-300 hover:text-brand-orange group ${isActive(link.path)}`}
            >
              {link.name}
              <span className={`absolute bottom-0 left-0 h-0.5 bg-brand-orange transition-all duration-300 group-hover:w-full ${location.pathname === link.path ? 'w-full' : 'w-0'}`}></span>
            </Link>
          ))}
        </div>

        <div className="flex items-center gap-4">
          <button className="w-10 h-10 flex items-center justify-center rounded-full text-brand-brown transition-all hover:bg-brand-orange-light hover:text-white" aria-label="Search">
            <Search size={20} />
          </button>
          <button className="w-10 h-10 flex items-center justify-center rounded-full bg-white border border-brand-orange-light text-brand-brown transition-all hover:bg-brand-orange-light hover:text-white" aria-label="User Profile">
            <User size={20} />
          </button>
          <button className="md:hidden w-10 h-10 flex items-center justify-center rounded-full text-brand-brown transition-all hover:bg-brand-orange-light hover:text-white" aria-label="Menu">
            <Menu size={24} />
          </button>
        </div>
      </div>
    </nav>
  );
}
