import React from 'react';
import { Link } from 'react-router-dom';
import { Tent, Mail } from 'lucide-react';
// import { Instagram, Facebook, Twitter } from 'lucide-react';

export default function Footer() {
  return (
    <footer className="bg-white border-t border-brand-cream pt-16 mt-auto">
      <div className="container mx-auto px-6 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-10 mb-12">
        <div className="lg:col-span-1">
          <Link to="/" className="flex items-center gap-3 text-2xl font-bold text-brand-orange mb-4">
            <Tent size={28} />
            <span>Ram Pulse Events</span>
          </Link>
          <p className="text-brand-brown-light leading-relaxed mb-6 max-w-xs">
            Your premium partner in crafting unforgettable memories. From concept to execution, we bring your vision to life.
          </p>
          <div className="flex gap-4">
            {/* Social icons are currently unavailable in this lucide-react version and crashed the page. */}
            {/* <a href="#" className="w-10 h-10 rounded-full bg-brand-cream text-brand-orange flex items-center justify-center transition-all hover:bg-brand-orange hover:text-white" aria-label="Instagram"><Instagram size={20} /></a>
            <a href="#" className="w-10 h-10 rounded-full bg-brand-cream text-brand-orange flex items-center justify-center transition-all hover:bg-brand-orange hover:text-white" aria-label="Facebook"><Facebook size={20} /></a>
            <a href="#" className="w-10 h-10 rounded-full bg-brand-cream text-brand-orange flex items-center justify-center transition-all hover:bg-brand-orange hover:text-white" aria-label="Twitter"><Twitter size={20} /></a> */}
          </div>
        </div>

        <div>
          <h4 className="text-lg font-bold text-brand-brown mb-5">Explore</h4>
          <div className="flex flex-col gap-3">
            <Link to="/vendors" className="text-brand-brown-light transition-colors hover:text-brand-orange">Vendors Marketplace</Link>
            <Link to="/services" className="text-brand-brown-light transition-colors hover:text-brand-orange">Services</Link>
            <Link to="/plan" className="text-brand-brown-light transition-colors hover:text-brand-orange">Event Planning</Link>
            <Link to="/my-events" className="text-brand-brown-light transition-colors hover:text-brand-orange">My Bookings</Link>
          </div>
        </div>

        <div>
          <h4 className="text-lg font-bold text-brand-brown mb-5">Event Types</h4>
          <div className="flex flex-col gap-3">
            <a href="#" className="text-brand-brown-light transition-colors hover:text-brand-orange">Weddings</a>
            <a href="#" className="text-brand-brown-light transition-colors hover:text-brand-orange">Birthday Parties</a>
            <a href="#" className="text-brand-brown-light transition-colors hover:text-brand-orange">Corporate Events</a>
            <a href="#" className="text-brand-brown-light transition-colors hover:text-brand-orange">Private Gatherings</a>
          </div>
        </div>

        <div>
          <h4 className="text-lg font-bold text-brand-brown mb-5">Contact Us</h4>
          <div className="flex flex-col gap-3">
            <p className="flex items-center gap-2 text-brand-brown-light"><Mail size={16} /> support@rampulseevents.com</p>
            <p className="text-brand-brown-light">Pune, Maharashtra, India</p>
          </div>
        </div>
      </div>
      
      <div className="pt-6 pb-6 border-t border-brand-cream text-center text-brand-brown-light text-sm">
        <p>&copy; {new Date().getFullYear()} Ram Pulse Events. All rights reserved.</p>
      </div>
    </footer>
  );
}
