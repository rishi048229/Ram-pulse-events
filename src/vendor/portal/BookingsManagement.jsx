import React, { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { 
  Search, Calendar, MapPin, Users, 
  CheckCircle, XCircle, Clock, ChevronRight,
  MoreVertical, MessageSquare, CalendarDays, List,
  Filter, AlertCircle, IndianRupee
} from 'lucide-react';
import { useVendor } from '../VendorContext';

export default function BookingsManagement() {
  const { bookings, updateBookingStatus } = useVendor();
  const [filter, setFilter] = useState('all');
  const [view, setView] = useState('list');
  const [searchQuery, setSearchQuery] = useState('');

  const filteredBookings = bookings.filter(b => {
    const matchesFilter = filter === 'all' || b.status === filter;
    const matchesSearch = b.customerName.toLowerCase().includes(searchQuery.toLowerCase()) || 
                          b.eventType.toLowerCase().includes(searchQuery.toLowerCase());
    return matchesFilter && matchesSearch;
  });

  const stats = [
    { label: 'New Requests', count: bookings.filter(b => b.status === 'pending').length, color: 'text-brand-orange' },
    { label: 'Confirmed', count: bookings.filter(b => b.status === 'confirmed').length, color: 'text-emerald-500' },
    { label: 'Completed', count: bookings.filter(b => b.status === 'completed').length, color: 'text-blue-500' },
  ];

  const getStatusStyles = (status) => {
    switch (status) {
      case 'confirmed': return 'bg-emerald-50 text-emerald-600 border-emerald-100';
      case 'pending': return 'bg-brand-orange/5 text-brand-orange border-brand-orange/10';
      case 'completed': return 'bg-blue-50 text-blue-600 border-blue-100';
      case 'cancelled': return 'bg-red-50 text-red-600 border-red-100';
      default: return 'bg-gray-50 text-gray-600 border-gray-100';
    }
  };

  return (
    <div className="space-y-5 pb-8">
      <header className="flex flex-col md:flex-row justify-between items-start md:items-end gap-4 mb-6">
        <div>
          <h1 className="text-xl font-bold text-brand-brown tracking-tight mb-1">Bookings</h1>
          <p className="text-sm text-gray-400">Manage your event schedule and service requests.</p>
        </div>
        <div className="flex bg-white p-1.5 rounded-2xl border border-brand-cream/50 shadow-sm">
           <button 
             onClick={() => setView('list')}
             className={`px-6 py-2.5 rounded-xl flex items-center gap-2 text-xs font-black uppercase tracking-widest transition-all ${view === 'list' ? 'bg-brand-brown text-white shadow-lg' : 'text-brand-brown/40 hover:bg-brand-cream/20'}`}
           >
             <List size={16} /> List
           </button>
           <button 
             onClick={() => setView('calendar')}
             className={`px-6 py-2.5 rounded-xl flex items-center gap-2 text-xs font-black uppercase tracking-widest transition-all ${view === 'calendar' ? 'bg-brand-brown text-white shadow-lg' : 'text-brand-brown/40 hover:bg-brand-cream/20'}`}
           >
             <CalendarDays size={16} /> Calendar
           </button>
        </div>
      </header>

      {/* Stats Summary */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
        {stats.map((s, i) => (
          <div key={i} className="bg-white p-4 rounded-xl border border-gray-100 shadow-sm">
            <span className="text-[10px] font-black text-brand-brown/40 uppercase tracking-widest block mb-1">{s.label}</span>
            <span className={`text-2xl font-black ${s.color}`}>{s.count}</span>
          </div>
        ))}
        <div className="bg-brand-brown text-white p-6 rounded-[2rem] shadow-lg flex items-center justify-between">
          <div>
            <span className="text-[10px] font-black text-white/40 uppercase tracking-widest block mb-1">Total Revenue</span>
            <span className="text-xl font-black italic">₹2.8L</span>
          </div>
          <TrendingUp size={24} className="text-brand-orange" />
        </div>
      </div>

      {/* Filters & Search */}
      <div className="flex flex-col lg:flex-row gap-4 items-center justify-between bg-white p-4 rounded-xl border border-gray-100 shadow-sm">
        <div className="flex gap-2 p-1 bg-[#FAF9F6] rounded-xl border border-brand-cream/50 overflow-x-auto w-full lg:w-auto no-scrollbar">
          {['all', 'pending', 'confirmed', 'completed', 'cancelled'].map((f) => (
            <button
              key={f}
              onClick={() => setFilter(f)}
              className={`px-5 py-2 rounded-lg text-[10px] font-black uppercase tracking-widest transition-all whitespace-nowrap ${
                filter === f ? 'bg-white text-brand-orange shadow-sm border border-brand-cream/50' : 'text-brand-brown/40 hover:text-brand-brown'
              }`}
            >
              {f === 'pending' ? 'New Requests' : f}
            </button>
          ))}
        </div>

        <div className="flex gap-4 w-full lg:w-auto">
          <div className="relative flex-1 lg:w-80">
            <Search className="absolute left-4 top-1/2 -translate-y-1/2 text-brand-brown/30" size={18} />
            <input
              type="text"
              placeholder="Search customers or events..."
              className="w-full bg-[#FAF9F6] border border-brand-cream/50 rounded-2xl py-3.5 pl-12 pr-4 text-xs font-bold text-brand-brown placeholder:text-brand-brown/30 focus:outline-none focus:border-brand-orange transition-all"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
            />
          </div>
          <button className="p-3.5 bg-[#FAF9F6] text-brand-brown border border-brand-cream/50 rounded-2xl hover:bg-brand-orange/5 transition-colors">
            <Filter size={20} />
          </button>
        </div>
      </div>

      {view === 'list' ? (
        <div className="space-y-6">
          <AnimatePresence mode="popLayout">
            {filteredBookings.map((booking, idx) => (
              <motion.div
                key={booking.id}
                layout
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, scale: 0.95 }}
                transition={{ delay: idx * 0.05 }}
                className="bg-white rounded-xl border border-gray-100 shadow-sm overflow-hidden group hover:border-brand-orange/30 transition-all"
              >
                <div className="p-5">
                  <div className="flex flex-col lg:flex-row justify-between gap-8">
                    {/* Left: Event Info */}
                    <div className="flex items-start gap-6">
                      <div className="w-16 h-16 bg-[#FAF9F6] rounded-2xl border border-brand-cream/50 flex flex-col items-center justify-center text-brand-brown shrink-0">
                         <span className="text-[10px] font-black uppercase opacity-40">{new Date(booking.date).toLocaleString('default', { month: 'short' })}</span>
                         <span className="text-2xl font-black">{booking.date.split('-')[2]}</span>
                      </div>
                      <div>
                        <div className="flex items-center gap-3 mb-2">
                          <h3 className="font-black text-brand-brown text-xl italic">{booking.eventType}</h3>
                          <span className={`px-3 py-1 rounded-full border text-[9px] font-black uppercase tracking-widest ${getStatusStyles(booking.status)}`}>
                            {booking.status}
                          </span>
                        </div>
                        <div className="flex flex-wrap items-center gap-y-2 gap-x-6">
                          <div className="flex items-center gap-2 text-xs font-bold text-brand-brown/60">
                            <Users size={14} className="text-brand-orange" /> {booking.guestCount} Guests
                          </div>
                          <div className="flex items-center gap-2 text-xs font-bold text-brand-brown/60">
                            <MapPin size={14} className="text-brand-orange" /> {booking.location}
                          </div>
                          <div className="flex items-center gap-2 text-xs font-bold text-brand-brown/60">
                            <Calendar size={14} className="text-brand-orange" /> {booking.date}
                          </div>
                        </div>
                      </div>
                    </div>

                    {/* Right: Customer & Price */}
                    <div className="flex flex-col sm:flex-row items-start sm:items-center gap-8 lg:text-right">
                       <div className="space-y-1">
                          <span className="text-[10px] font-black uppercase tracking-widest text-brand-brown/30">Customer</span>
                          <p className="text-sm font-bold text-brand-brown">{booking.customerName}</p>
                       </div>
                       <div className="space-y-1">
                          <span className="text-[10px] font-black uppercase tracking-widest text-brand-orange">Proposed Budget</span>
                          <p className="text-xl font-black text-brand-brown flex items-center gap-1">
                            <IndianRupee size={16} /> {booking.budget.replace('₹', '')}
                          </p>
                       </div>
                    </div>
                  </div>

                  {/* Message / Notes */}
                  {booking.message && (
                    <div className="mt-8 p-6 bg-[#FAF9F6] rounded-3xl border border-brand-cream/20 relative">
                       <AlertCircle className="absolute -top-3 -left-3 text-brand-orange bg-white rounded-full p-1 border border-brand-cream/50" size={24} />
                       <p className="text-xs font-semibold text-brand-brown/70 leading-relaxed italic">"{booking.message}"</p>
                    </div>
                  )}
                </div>

                {/* Footer Actions */}
                <div className="px-8 py-5 bg-brand-cream/5 flex flex-col sm:flex-row justify-between items-center gap-6 border-t border-brand-cream/40">
                   <div className="flex items-center gap-4">
                      <button className="flex items-center gap-2 p-3 bg-white border border-brand-cream/50 rounded-xl text-brand-brown hover:text-brand-orange hover:border-brand-orange transition-all group">
                        <MessageSquare size={18} />
                        <span className="text-[10px] font-black uppercase tracking-widest">Message Customer</span>
                      </button>
                   </div>
                   
                   <div className="flex gap-3 w-full sm:w-auto">
                     {booking.status === 'pending' ? (
                       <>
                         <button 
                            onClick={() => updateBookingStatus(booking.id, 'confirmed')}
                            className="flex-1 sm:flex-none px-8 py-3.5 bg-brand-brown text-white text-[10px] font-black uppercase tracking-widest rounded-xl hover:bg-brand-orange transition-all shadow-lg shadow-brand-brown/10"
                          >
                             Accept Booking
                          </button>
                          <button 
                            onClick={() => updateBookingStatus(booking.id, 'cancelled')}
                            className="flex-1 sm:flex-none px-8 py-3.5 border-2 border-brand-cream text-brand-brown/40 text-[10px] font-black uppercase tracking-widest rounded-xl hover:bg-red-50 hover:text-red-500 hover:border-red-100 transition-all"
                          >
                             Decline
                          </button>
                       </>
                     ) : (
                       <button className="flex-1 sm:flex-none px-8 py-3.5 bg-brand-cream/20 text-brand-brown text-[10px] font-black uppercase tracking-widest rounded-xl hover:bg-brand-cream/40 transition-all">
                          View Order Details
                       </button>
                     )}
                   </div>
                </div>
              </motion.div>
            ))}
          </AnimatePresence>
        </div>
      ) : (
        <div className="bg-white p-10 rounded-[4rem] border border-brand-cream/50 shadow-sm min-h-[700px]">
           <div className="flex flex-col sm:flex-row justify-between items-center gap-8 mb-12">
              <h3 className="text-3xl font-black text-brand-brown italic">April 2026</h3>
              <div className="flex bg-[#FAF9F6] p-1.5 rounded-2xl border border-brand-cream/50">
                 <button className="p-3 hover:bg-white rounded-xl transition-all"><ChevronRight className="rotate-180" size={20} /></button>
                 <button className="px-8 font-black text-[10px] uppercase tracking-widest text-brand-brown">Today</button>
                 <button className="p-3 hover:bg-white rounded-xl transition-all"><ChevronRight size={20} /></button>
              </div>
           </div>
           
           <div className="grid grid-cols-7 gap-px bg-brand-cream/20 border border-brand-cream/20 rounded-[2.5rem] overflow-hidden">
              {['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'].map(day => (
                <div key={day} className="bg-[#FAF9F6] py-5 text-center text-[10px] font-black uppercase tracking-[0.3em] text-brand-brown/30">{day}</div>
              ))}
              {Array.from({ length: 35 }).map((_, i) => {
                const day = i - 1; // Simplified offset
                const isCurrentMonth = day > 0 && day <= 30;
                const hasBooking = isCurrentMonth && bookings.find(b => parseInt(b.date.split('-')[2]) === day);
                
                return (
                  <div key={i} className={`bg-white min-h-[140px] p-4 border border-brand-cream/10 relative group transition-all ${isCurrentMonth ? 'hover:bg-brand-orange/[0.02]' : 'opacity-20'}`}>
                    <span className={`text-xs font-black ${day === 11 ? 'w-8 h-8 rounded-full bg-brand-orange text-white flex items-center justify-center -m-2 mb-2 ml-auto shadow-lg' : 'text-brand-brown/30 ml-auto block text-right'}`}>
                      {isCurrentMonth ? day : ''}
                    </span>
                    {hasBooking && (
                      <div className={`mt-4 p-3 rounded-2xl shadow-sm border ${getStatusStyles(hasBooking.status)}`}>
                        <div className="text-[10px] font-black uppercase tracking-tight truncate">{hasBooking.eventType}</div>
                        <div className="text-[8px] font-bold opacity-60 flex items-center gap-1 mt-1"><IndianRupee size={8}/> {hasBooking.budget}</div>
                      </div>
                    )}
                  </div>
                );
              })}
           </div>
        </div>
      )}
    </div>
  );
}

function TrendingUp(props) {
  return (
    <svg
      {...props}
      xmlns="http://www.w3.org/2000/svg"
      width="24"
      height="24"
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="2"
      strokeLinecap="round"
      strokeLinejoin="round"
    >
      <polyline points="22 7 13.5 15.5 8.5 10.5 2 17" />
      <polyline points="16 7 22 7 22 13" />
    </svg>
  );
}
