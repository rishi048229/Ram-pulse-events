import React from 'react';
import { motion } from 'framer-motion';
import { Calendar as CalendarIcon, Users, DollarSign, Clock, MapPin, ExternalLink, Plus } from 'lucide-react';

const MOCK_EVENT = {
  id: 1,
  title: "Aarav's 1st Birthday Celebration",
  type: 'Birthday Party',
  date: '2026-05-15',
  guests: 150,
  budget: '₹75,000',
  location: 'Green Valley Club, Pune',
  timeline: [
    { time: '04:00 PM', task: 'Venue Decoration Setup' },
    { time: '06:00 PM', task: 'Guest Arrival & Welcome Drink' },
    { time: '07:00 PM', task: 'Cake Cutting Ceremony' },
    { time: '08:00 PM', task: 'Dinner Buffet Opens' }
  ],
  bookedVendors: [
    { id: 1, name: 'Royal Caterers', type: 'Catering', status: 'Confirmed' },
    { id: 2, name: 'Elite Elements Decor', type: 'Decorators', status: 'Payment Pending' },
    { id: 3, name: 'Capture Moments', type: 'Photographers', status: 'Confirmed' }
  ]
};

export default function MyEvents() {
  return (
    <div className="container mx-auto px-6 py-12">
      <div className="mb-12">
        <h1 className="text-4xl md:text-5xl font-black text-brand-brown">
          My <span className="italic bg-gradient-to-r from-brand-orange to-brand-yellow bg-clip-text text-transparent">Events & Bookings</span>
        </h1>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        {/* Event Meta Card */}
        <motion.div 
          className="lg:col-span-3 bg-brand-brown rounded-[3rem] p-10 md:p-14 text-white shadow-2xl relative overflow-hidden"
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
        >
          {/* Background Decorative Element */}
          <div className="absolute -right-20 -top-20 w-64 h-64 bg-brand-orange/10 rounded-full blur-3xl" />
          
          <div className="flex flex-col md:flex-row md:items-end justify-between gap-8 relative z-10">
            <div className="space-y-4">
              <span className="bg-brand-orange text-white px-4 py-1.5 rounded-full text-[10px] font-black uppercase tracking-widest leading-none inline-block">
                {MOCK_EVENT.type}
              </span>
              <h2 className="text-4xl md:text-6xl font-black leading-tight">{MOCK_EVENT.title}</h2>
            </div>
            <button className="flex items-center gap-2 bg-white/10 hover:bg-white/20 transition-all px-6 py-3 rounded-2xl font-black text-xs uppercase tracking-widest border border-white/5">
              Edit Event <ExternalLink size={14} />
            </button>
          </div>
          
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-12 py-10 border-t border-white/10 mt-12 relative z-10">
            <div className="flex items-center gap-5">
              <div className="w-14 h-14 rounded-2xl bg-white/5 flex items-center justify-center text-brand-orange shadow-inner">
                <CalendarIcon size={24} />
              </div>
              <div className="space-y-1">
                <p className="text-white/30 text-[10px] font-black uppercase tracking-widest">Date</p>
                <p className="text-xl font-black">{MOCK_EVENT.date}</p>
              </div>
            </div>
            <div className="flex items-center gap-5">
              <div className="w-14 h-14 rounded-2xl bg-white/5 flex items-center justify-center text-brand-orange shadow-inner">
                <MapPin size={24} />
              </div>
              <div className="space-y-1">
                <p className="text-white/30 text-[10px] font-black uppercase tracking-widest">Location</p>
                <p className="text-xl font-black">{MOCK_EVENT.location}</p>
              </div>
            </div>
            <div className="flex items-center gap-5">
              <div className="w-14 h-14 rounded-2xl bg-white/5 flex items-center justify-center text-brand-orange shadow-inner">
                <Users size={24} />
              </div>
              <div className="space-y-1">
                <p className="text-white/30 text-[10px] font-black uppercase tracking-widest">Guests</p>
                <p className="text-xl font-black">{MOCK_EVENT.guests}</p>
              </div>
            </div>
            <div className="flex items-center gap-5">
              <div className="w-14 h-14 rounded-2xl bg-brand-orange/20 flex items-center justify-center text-brand-orange shadow-inner">
                <DollarSign size={24} />
              </div>
              <div className="space-y-1">
                <p className="text-brand-orange/60 text-[10px] font-black uppercase tracking-widest">Total Budget</p>
                <p className="text-xl font-black text-brand-orange">{MOCK_EVENT.budget}</p>
              </div>
            </div>
          </div>
        </motion.div>

        {/* Vendors List */}
        <motion.div 
          className="lg:col-span-2 bg-white p-10 rounded-[2.5rem] border border-brand-cream shadow-card"
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.1 }}
        >
          <div className="flex items-center justify-between mb-10">
            <h3 className="text-2xl font-black text-brand-brown uppercase tracking-tight">Booked Vendors</h3>
            <button className="w-10 h-10 rounded-xl bg-brand-cream flex items-center justify-center text-brand-orange hover:bg-brand-orange hover:text-white transition-all">
              <Plus size={20} />
            </button>
          </div>
          
          <div className="space-y-4">
            {MOCK_EVENT.bookedVendors.map(vendor => (
              <div key={vendor.id} className="flex items-center justify-between p-6 rounded-3xl bg-brand-cream/10 border border-brand-cream/50 group hover:border-brand-orange/30 transition-all">
                <div className="space-y-1">
                  <span className="text-[10px] font-black uppercase tracking-widest text-brand-orange/70">{vendor.type}</span>
                  <h4 className="text-xl font-bold text-brand-brown">{vendor.name}</h4>
                </div>
                <div className={`px-4 py-1.5 rounded-full text-[10px] font-black uppercase tracking-widest ${
                  vendor.status === 'Confirmed' 
                    ? 'bg-emerald-50 text-emerald-600 border border-emerald-100' 
                    : 'bg-amber-50 text-amber-600 border border-amber-100'
                }`}>
                  {vendor.status}
                </div>
              </div>
            ))}
          </div>
        </motion.div>

        {/* Timeline */}
        <motion.div 
          className="lg:col-span-1 bg-white p-10 rounded-[2.5rem] border border-brand-cream shadow-card"
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.2 }}
        >
          <h3 className="text-2xl font-black text-brand-brown uppercase tracking-tight mb-10">Event Timeline</h3>
          <div className="space-y-8 relative before:absolute before:left-[11px] before:top-2 before:bottom-2 before:w-0.5 before:bg-brand-cream">
            {MOCK_EVENT.timeline.map((item, index) => (
              <div key={index} className="flex gap-6 relative">
                <div className="w-6 h-6 rounded-full bg-white border-4 border-brand-orange z-10 shrink-0" />
                <div className="space-y-1">
                  <div className="flex items-center gap-2 text-[10px] font-black uppercase tracking-widest text-brand-orange">
                    <Clock size={12} /> {item.time}
                  </div>
                  <div className="font-bold text-brand-brown leading-tight">{item.task}</div>
                </div>
              </div>
            ))}
          </div>
        </motion.div>
      </div>
    </div>
  );
}
