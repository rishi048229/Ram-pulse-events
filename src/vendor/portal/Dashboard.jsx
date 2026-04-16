import React, { useEffect, useRef, useState } from 'react';
import { motion } from 'framer-motion';
import { 
  Calendar, TrendingUp, Star, Eye, 
  MessageSquare, ChevronRight, CheckCircle2,
  AlertCircle, Clock, Plus, Camera, Mail, Shield, ArrowUpRight
} from 'lucide-react';
import { useNavigate } from 'react-router-dom';
import gsap from 'gsap';
import { useVendor } from '../VendorContext';

export default function Dashboard() {
  const { vendor, bookings, monthlyData } = useVendor();
  const navigate = useNavigate();
  const chartRef = useRef(null);
  const [isCardFlipped, setIsCardFlipped] = useState(false);

  useEffect(() => {
    if (chartRef.current) {
      gsap.from(chartRef.current.querySelectorAll("path"), {
        strokeDashoffset: (i, target) => target.getTotalLength(),
        duration: 2,
        ease: "power2.inOut",
        stagger: 0.1
      });
    }
  }, []);

  const stats = [
    { label: 'Upcoming Events', value: bookings.length > 0 ? bookings.filter(b => b.status === 'confirmed').length : 0, icon: Calendar, color: 'text-brand-orange', bg: 'bg-brand-orange/10', trend: bookings.length > 0 ? '+2 this week' : 'Waiting for first' },
    { label: 'Booking Requests', value: bookings.length > 0 ? bookings.filter(b => b.status === 'pending').length : 0, icon: MessageSquare, color: 'text-blue-600', bg: 'bg-blue-50', trend: bookings.length > 0 ? 'Needs action' : 'Zero pending' },
    { label: 'Total Revenue', value: vendor?.totalEarnings ? `₹${(vendor.totalEarnings / 100000).toFixed(1)}L` : '₹0', icon: TrendingUp, color: 'text-emerald-600', bg: 'bg-emerald-50', trend: vendor?.totalEarnings ? '+12.5%' : 'N/A' },
    { label: 'Customer Rating', value: vendor?.rating || 'New', icon: Star, color: 'text-brand-yellow', bg: 'bg-brand-yellow/10', trend: vendor?.rating ? 'Top Rated' : 'Unrated' },
  ];

  const quickActions = [
    { label: 'Add New Service', icon: Plus, subtitle: 'Grow your reach', color: 'from-[#FF5C35] to-[#FF8E6E]', path: '/portal/services' },
    { label: 'Upload Portfolio', icon: Camera, subtitle: 'Show your best work', color: 'from-[#5C2D1F] to-[#8B4513]', path: '/portal/profile?tab=gallery' },
    { label: 'Check Messages', icon: Mail, subtitle: 'Customer inquiries', color: 'from-indigo-600 to-blue-500', path: '/portal/messages' },
  ];

  const recentRequests = bookings.filter(b => b.status === 'pending').slice(0, 3);
  const hasNoData = bookings.length === 0;

  return (
    <div className="space-y-6 pb-8 animate-in fade-in duration-700">
      <header className="flex flex-col md:flex-row justify-between items-start md:items-end gap-4 mb-6">
        <div>
          <h1 className="text-2xl font-bold text-brand-brown tracking-tight mb-1">
            Welcome back, <span className="text-brand-orange">{vendor?.name?.split(' ')[0] || 'Partner'}</span>
          </h1>
          <p className="text-sm text-gray-500">
            {hasNoData 
              ? "Let's get your profile ready to attract your first customer." 
              : "Your business dashboard is looking great today."}
          </p>
        </div>
        <div className="flex items-center gap-2 bg-white px-3 py-1.5 rounded-lg border border-gray-200 shadow-sm">
           <div className="w-1.5 h-1.5 rounded-full bg-emerald-500 shadow-[0_0_6px_rgba(16,185,129,0.5)] animate-pulse" />
           <span className="text-xs font-semibold text-gray-600">Live & Receiving Jobs</span>
        </div>
      </header>

      {/* Alerts Section */}
      {recentRequests.length > 0 && (
        <div className="bg-orange-50 border border-orange-200 rounded-xl p-4 flex flex-col md:flex-row items-center justify-between gap-4">
          <div className="flex items-center gap-3 text-brand-orange">
            <div className="w-9 h-9 bg-white rounded-lg flex items-center justify-center shadow-sm">
              <AlertCircle size={18} />
            </div>
            <div>
              <p className="text-sm font-semibold">Inquiry Alert</p>
              <p className="text-xs text-gray-600">You have {recentRequests.length} pending requests that need your response.</p>
            </div>
          </div>
          <button 
            onClick={() => navigate('/portal/bookings')}
            className="px-5 py-2 bg-brand-orange text-white text-xs font-semibold rounded-lg shadow-sm hover:brightness-110 active:scale-95 transition-all"
          >
            Manage Bookings
          </button>
        </div>
      )}

      {/* Quick Actions */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        {quickActions.map((action, i) => (
          <button
            key={i}
            onClick={() => navigate(action.path)}
            className="bg-white p-4 rounded-xl border border-gray-100 shadow-sm flex items-center gap-4 group hover:border-brand-orange/30 hover:shadow-md transition-all text-left"
          >
            <div className={`w-10 h-10 rounded-lg flex items-center justify-center text-white bg-gradient-to-br ${action.color} shadow-sm group-hover:scale-105 transition-transform`}>
              <action.icon size={20} />
            </div>
            <div>
              <span className="text-sm font-semibold text-brand-brown block">{action.label}</span>
              <span className="text-[11px] text-gray-400">{action.subtitle}</span>
            </div>
            <ChevronRight size={16} className="ml-auto text-gray-300 group-hover:text-brand-orange transition-colors" />
          </button>
        ))}
      </div>

      {/* Stats Grid */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        {stats.map((stat, i) => (
          <motion.div
            key={i}
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: i * 0.05 }}
            className="bg-white p-4 rounded-xl border border-gray-100 shadow-sm hover:shadow-md transition-all"
          >
            <div className="flex justify-between items-start mb-3">
               <div className={`p-2.5 rounded-lg ${stat.bg} ${stat.color}`}>
                 <stat.icon size={18} />
               </div>
               <span className={`text-[10px] font-semibold px-2 py-0.5 rounded-md ${
                 stat.trend.includes('+') ? 'bg-emerald-50 text-emerald-600' : 'bg-gray-100 text-gray-500'
               }`}>
                 {stat.trend}
               </span>
            </div>
            <div className="text-xl font-bold text-brand-brown tabular-nums">{stat.value}</div>
            <div className="text-[11px] text-gray-400 font-medium mt-0.5">{stat.label}</div>
          </motion.div>
        ))}
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-[1.5fr_0.9fr] gap-5">
        {/* Growth Chart */}
        <div className="bg-white p-5 rounded-xl border border-gray-100 shadow-sm">
          <div className="flex justify-between items-center mb-6">
            <div>
              <h3 className="text-base font-bold text-brand-brown">Financial Performance</h3>
              <p className="text-[11px] text-gray-400 mt-0.5">6-Month Strategic View</p>
            </div>
            <div className="bg-gray-100 p-0.5 rounded-lg flex gap-0.5">
               {['Revenue', 'Views'].map(t => (
                 <button key={t} className={`px-3 py-1.5 text-[10px] font-semibold rounded-md transition-all ${t === 'Revenue' ? 'bg-white text-brand-brown shadow-sm' : 'text-gray-400 hover:text-gray-600'}`}>
                   {t}
                 </button>
               ))}
            </div>
          </div>
          
          {hasNoData ? (
             <div className="h-48 flex flex-col items-center justify-center text-center space-y-3">
                <div className="w-14 h-14 bg-gray-100 rounded-full flex items-center justify-center text-gray-300">
                   <TrendingUp size={28} />
                </div>
                <div>
                   <p className="text-sm font-semibold text-gray-500">No analytics data yet</p>
                   <p className="text-[11px] text-gray-400">Start booking events to see your growth here</p>
                </div>
             </div>
          ) : (
            <div className="h-48 flex items-end justify-between gap-3 px-2">
              {monthlyData.map((data, i) => (
                <div key={i} className="flex-1 flex flex-col items-center gap-3 group/bar">
                  <div className="relative w-full flex justify-center">
                      <motion.div 
                        initial={{ height: 0 }}
                        animate={{ height: `${(data.revenue / 800000) * 100}%` }}
                        transition={{ duration: 1, delay: i * 0.08, ease: [0.16, 1, 0.3, 1] }}
                        className="w-full max-w-[36px] bg-gradient-to-t from-brand-orange to-brand-yellow/80 rounded-lg group-hover/bar:from-brand-brown group-hover/bar:to-brand-brown/80 transition-all cursor-pointer relative"
                      >
                        <div className="absolute -top-8 left-1/2 -translate-x-1/2 bg-gray-800 text-white text-[10px] px-2 py-1 rounded-md opacity-0 group-hover/bar:opacity-100 transition-all whitespace-nowrap font-semibold">
                          ₹{(data.revenue/1000).toFixed(0)}K
                        </div>
                      </motion.div>
                  </div>
                  <span className="text-[10px] font-medium text-gray-400">{data.month}</span>
                </div>
              ))}
            </div>
          )}
        </div>

        {/* Premium Membership Card */}
        <div className="flex items-center justify-center p-2">
          <div 
            className="w-full max-w-[380px] aspect-[1.586/1] relative cursor-pointer group"
            style={{ perspective: 1500 }}
            onClick={() => setIsCardFlipped(!isCardFlipped)}
          >
            <motion.div 
              className="w-full h-full relative rounded-2xl"
              style={{ transformStyle: 'preserve-3d' }}
              animate={{ rotateY: isCardFlipped ? 180 : 0 }}
              transition={{ duration: 0.8, type: "spring", stiffness: 180, damping: 20 }}
            >
              {/* FRONT */}
              <div 
                className="absolute inset-0 w-full h-full rounded-2xl bg-[#0A0A0A] border border-white/10 shadow-2xl overflow-hidden flex flex-col justify-between p-6"
                style={{ backfaceVisibility: 'hidden' }}
              >
                <div className="absolute inset-0 opacity-30 group-hover:opacity-50 transition-opacity duration-1000">
                  <div className="absolute top-[-20%] right-[-10%] w-[100%] h-[100%] bg-gradient-to-br from-brand-orange/40 to-transparent rounded-full blur-[60px] animate-pulse" />
                  <div className="absolute bottom-[-10%] left-[-20%] w-[80%] h-[80%] bg-gradient-to-tr from-[#A855F7]/20 to-transparent rounded-full blur-[50px]" />
                </div>
                <div className="absolute inset-0 bg-[radial-gradient(circle_at_50%_0%,rgba(255,255,255,0.04)_0%,transparent_70%)]" />

                <div className="relative z-10 flex justify-between items-start">
                  <div className="flex items-center gap-2.5">
                    <div className="w-10 h-10 bg-gradient-to-br from-brand-orange via-brand-orange/80 to-[#A855F7] rounded-xl flex items-center justify-center shadow-[0_0_15px_rgba(255,92,53,0.3)] group-hover:rotate-[10deg] transition-transform duration-500">
                      <Shield size={18} className="text-white" />
                    </div>
                    <div>
                      <span className="block text-[7px] font-bold uppercase tracking-[0.3em] text-brand-orange mb-0.5">Elite Partner</span>
                      <div className="flex items-center gap-1.5">
                        <span className="text-base font-bold text-white leading-none">Platinum Plan</span>
                        <CheckCircle2 size={10} className="text-brand-orange" />
                      </div>
                    </div>
                  </div>
                  <div className="px-2 py-0.5 bg-white/5 backdrop-blur-md rounded-md border border-white/10 text-[7px] font-bold uppercase tracking-widest text-white/30">
                    Est. 2024
                  </div>
                </div>

                <div className="relative z-10 space-y-3">
                  <div className="flex justify-between items-end">
                     <div>
                       <p className="text-[8px] font-bold uppercase tracking-[0.15em] text-brand-orange/80 mb-0.5">Trial Progress</p>
                       <p className="text-sm font-semibold text-white leading-none">Status Active</p>
                     </div>
                     <div className="text-right">
                       <p className="text-2xl font-bold text-white leading-none">180<span className="text-[9px] text-white/40 ml-1">Days Left</span></p>
                     </div>
                  </div>
                  <div className="w-full h-1 bg-white/10 rounded-full overflow-hidden">
                    <motion.div 
                       initial={{ width: 0 }}
                       animate={{ width: '85%' }}
                       transition={{ duration: 2, ease: "circOut" }}
                       className="h-full bg-gradient-to-r from-brand-orange via-brand-yellow to-brand-orange rounded-full shadow-[0_0_12px_rgba(255,176,103,0.5)]"
                    />
                  </div>
                </div>
              </div>

              {/* BACK */}
              <div 
                className="absolute inset-0 w-full h-full rounded-2xl bg-[#0A0A0A] border border-white/10 shadow-2xl overflow-hidden flex flex-col justify-between p-6"
                style={{ backfaceVisibility: 'hidden', transform: 'rotateY(180deg)' }}
              >
                <div className="absolute inset-0 opacity-20">
                  <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[150%] h-[150%] bg-gradient-to-br from-[#A855F7]/30 to-transparent rounded-full blur-[60px]" />
                </div>
                <div className="absolute top-5 left-0 right-0 h-8 bg-black/90 w-full border-y border-white/5" />

                <div className="relative z-10 mt-12 space-y-3">
                   <h4 className="text-[9px] font-bold uppercase tracking-[0.2em] text-brand-orange mb-1">Platinum Benefits</h4>
                   <ul className="space-y-1.5">
                     <li className="flex items-center gap-2 text-[11px] text-white/80 font-medium">
                       <CheckCircle2 size={10} className="text-brand-orange shrink-0" /> Priority Search Placement
                     </li>
                     <li className="flex items-center gap-2 text-[11px] text-white/80 font-medium">
                       <CheckCircle2 size={10} className="text-brand-orange shrink-0" /> Verified Platinum Badge
                     </li>
                     <li className="flex items-center gap-2 text-[11px] text-white/80 font-medium">
                       <CheckCircle2 size={10} className="text-brand-orange shrink-0" /> Concierge Support 24/7
                     </li>
                     <li className="flex items-center gap-2 text-[11px] text-white/20 font-medium line-through">
                       <CheckCircle2 size={10} className="text-white/20 shrink-0" /> Zero Platform Fees
                     </li>
                   </ul>
                </div>
                
                <div className="relative z-10 flex justify-between items-center border-t border-white/10 pt-3 mt-auto">
                   <span className="text-[7px] font-bold uppercase tracking-[0.15em] text-white/30">Tap to flip</span>
                   <button 
                     onClick={(e) => { e.stopPropagation(); navigate('/portal/settings'); }}
                     className="px-3 py-1 bg-brand-orange text-white rounded-md text-[9px] font-bold uppercase tracking-wider hover:bg-brand-yellow hover:text-brand-brown transition-colors shadow-md active:scale-95"
                   >
                     Upgrade Now
                   </button>
                </div>
              </div>
            </motion.div>
          </div>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-[0.9fr_1.5fr] gap-5">
        {/* Service Health */}
        <div className="bg-white p-5 rounded-xl border border-gray-100 shadow-sm flex flex-col justify-between">
           <div>
              <h3 className="text-base font-bold text-brand-brown mb-1">Service Health</h3>
              <p className="text-[11px] text-gray-400 mb-6">Real-time Metrics</p>
              
              <div className="space-y-5">
                {[
                  { label: 'Profile Completion', value: '75%', color: 'bg-brand-orange' },
                  { label: 'Booking Request Rate', value: '42%', color: 'bg-brand-brown' },
                  { label: 'Market Visibility', value: '18%', color: 'bg-brand-yellow' },
                ].map((item, i) => (
                  <div key={i} className="space-y-1.5">
                    <div className="flex justify-between text-xs font-medium text-gray-600">
                      <span>{item.label}</span>
                      <span className="font-semibold text-brand-brown">{item.value}</span>
                    </div>
                    <div className="w-full h-1.5 bg-gray-100 rounded-full overflow-hidden">
                      <motion.div 
                        initial={{ width: 0 }}
                        animate={{ width: item.value }}
                        transition={{ duration: 1.2, delay: i * 0.15 }}
                        className={`h-full ${item.color} rounded-full`} 
                      />
                    </div>
                  </div>
                ))}
              </div>
           </div>
           
           <button onClick={() => navigate('/portal/analytics')} className="mt-6 w-full py-2.5 border border-gray-200 rounded-lg text-xs font-semibold text-gray-500 hover:bg-brand-brown hover:text-white hover:border-brand-brown transition-all">
             View Deep Analytics
           </button>
        </div>

        {/* Recent Activity */}
        <div className="bg-white p-5 rounded-xl border border-gray-100 shadow-sm">
          <div className="flex justify-between items-center mb-5">
            <h3 className="text-base font-bold text-brand-brown">Recent Activity</h3>
            {!hasNoData && (
              <button onClick={() => navigate('/portal/bookings')} className="text-brand-orange text-xs font-semibold hover:underline flex items-center gap-1">
                View All <ChevronRight size={14} />
              </button>
            )}
          </div>
          
          {hasNoData ? (
             <div className="flex flex-col items-center justify-center text-center p-8 bg-gray-50 rounded-xl border border-dashed border-gray-200 min-h-[200px]">
                <div className="w-16 h-16 bg-white rounded-xl shadow-sm flex items-center justify-center text-gray-300 mb-5 relative">
                   <Calendar size={32} />
                   <div className="absolute -bottom-1.5 -right-1.5 w-7 h-7 bg-brand-yellow rounded-lg flex items-center justify-center text-brand-brown shadow-sm">
                      <Plus size={14} />
                   </div>
                </div>
                <h4 className="text-sm font-semibold text-gray-600 mb-1.5">No bookings yet</h4>
                <p className="text-[11px] text-gray-400 max-w-xs mb-5">
                  Complete your profile and add portfolio photos to start receiving requests.
                </p>
                <div className="flex gap-3">
                  <button onClick={() => navigate('/portal/profile')} className="px-5 py-2 bg-brand-orange text-white text-xs font-semibold rounded-lg shadow-sm hover:brightness-110 transition-all">
                    Update Profile
                  </button>
                  <button onClick={() => navigate('/portal/services')} className="px-5 py-2 bg-white text-gray-600 border border-gray-200 text-xs font-semibold rounded-lg hover:bg-gray-50 transition-all">
                    Add Services
                  </button>
                </div>
             </div>
          ) : (
            <div className="space-y-3">
              {recentRequests.map((booking) => (
                <div key={booking.id} className="p-4 bg-gray-50 rounded-xl border border-gray-100 flex flex-col md:flex-row justify-between items-start md:items-center gap-4 group hover:border-brand-orange/30 hover:bg-white transition-all">
                  <div className="flex items-center gap-4">
                    <div className="w-10 h-10 bg-white rounded-lg flex items-center justify-center text-brand-orange shadow-sm border border-gray-100 group-hover:bg-brand-orange group-hover:text-white transition-all">
                        <Calendar size={20} />
                    </div>
                    <div>
                        <div className="text-[10px] font-semibold text-gray-400 uppercase tracking-wider mb-0.5">{booking.eventType}</div>
                        <div className="text-sm font-semibold text-brand-brown">{booking.customerName}</div>
                        <div className="text-[10px] text-gray-400 flex items-center gap-2 mt-0.5">
                          <span className="flex items-center gap-1"><Clock size={10} /> {booking.date}</span>
                          <span>● {booking.guestCount} Guests</span>
                        </div>
                    </div>
                  </div>
                  
                  <button onClick={() => navigate('/portal/bookings')} className="px-4 py-2 bg-brand-brown text-white text-xs font-semibold rounded-lg hover:bg-brand-orange transition-all shadow-sm">
                      View Inquiry
                  </button>
                </div>
              ))}
              
              {bookings.length > 3 && (
                <p className="text-center text-[10px] font-medium text-gray-400 py-2">
                  + {bookings.length - 3} More Pending Requests
                </p>
              )}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
