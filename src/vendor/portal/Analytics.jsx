import React from 'react';
import { motion } from 'framer-motion';
import { 
  BarChart3, TrendingUp, Users, Eye, 
  ArrowUpRight, ArrowDownRight, Calendar, Star,
  LineChart, MousePointer2, Share2, Target,
  Zap, Info
} from 'lucide-react';
import { useVendor } from '../VendorContext';

export default function Analytics() {
  const { monthlyData } = useVendor();

  const metrics = [
    { label: 'Booking Rate', value: '4.2%', trend: '+0.5%', up: true, icon: Target, color: 'text-emerald-500', bg: 'bg-emerald-50' },
    { label: 'Profile Reach', value: '18.4k', trend: '+12%', up: true, icon: Eye, color: 'text-brand-orange', bg: 'bg-brand-orange/5' },
    { label: 'CTR (Clicks)', value: '6.8%', trend: '-2%', up: false, icon: MousePointer2, color: 'text-indigo-500', bg: 'bg-indigo-50' },
    { label: 'Avg. Response', value: '1.5h', trend: '-20%', up: true, icon: Zap, color: 'text-brand-yellow', bg: 'bg-brand-yellow/5' },
  ];

  return (
    <div className="space-y-6 pb-8">
      <header className="flex flex-col lg:flex-row justify-between items-start lg:items-end gap-4 mb-6">
        <div>
          <h1 className="text-xl font-bold text-brand-brown tracking-tight mb-1">Performance</h1>
          <p className="text-sm text-gray-400">Deep dive into your business growth and digital footprint.</p>
        </div>
        <div className="flex bg-white p-1.5 rounded-2xl border-2 border-brand-cream/50 shadow-sm">
          {['7D', '30D', '3M', '1Y'].map(t => (
            <button key={t} className={`px-6 py-2.5 text-[10px] font-black rounded-xl transition-all ${t === '30D' ? 'bg-brand-brown text-white shadow-lg' : 'text-brand-brown/30 hover:bg-brand-orange/5 hover:text-brand-orange'}`}>
              {t}
            </button>
          ))}
        </div>
      </header>

      {/* Metrics Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
        {metrics.map((m, i) => (
          <motion.div
            key={i}
            initial={{ opacity: 0, scale: 0.9 }}
            animate={{ opacity: 1, scale: 1 }}
            transition={{ delay: i * 0.1 }}
            className="bg-white p-5 rounded-xl border border-gray-100 shadow-sm group hover:border-brand-orange/20 transition-all"
          >
            <div className="flex justify-between items-start mb-10">
              <div className={`p-5 rounded-2xl ${m.bg} ${m.color} group-hover:scale-110 transition-transform duration-500`}>
                <m.icon size={28} strokeWidth={2.5} />
              </div>
              <div className={`flex items-center gap-1.5 text-[10px] font-black px-3 py-1.5 rounded-full ${m.up ? 'bg-emerald-50 text-emerald-600' : 'bg-red-50 text-red-600 shadow-sm shadow-red-500/10'}`}>
                {m.up ? <ArrowUpRight size={14} /> : <ArrowDownRight size={14} />}
                {m.trend}
              </div>
            </div>
            <div className="text-4xl font-black text-brand-brown mb-2 italic tracking-tight">{m.value}</div>
            <div className="text-[10px] font-black text-brand-brown/30 uppercase tracking-[0.2em]">{m.label}</div>
          </motion.div>
        ))}
      </div>

      <div className="grid grid-cols-1 xl:grid-cols-[2fr_1fr] gap-10">
        {/* Revenue Growth Chart */}
        <div className="bg-white p-12 rounded-[4rem] border-2 border-brand-cream/30 shadow-sm relative overflow-hidden">
          <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-6 mb-16">
            <div>
               <h3 className="text-3xl font-black text-brand-brown italic tracking-tighter">Revenue Trajectory</h3>
               <p className="text-[10px] font-black text-brand-brown/30 uppercase tracking-widest mt-1">Monthly earnings compared to previous cycle</p>
            </div>
            <div className="flex gap-6">
              <div className="flex items-center gap-3">
                <div className="w-4 h-4 rounded-lg bg-brand-orange shadow-lg shadow-brand-orange/20" />
                <span className="text-[10px] font-black text-brand-brown/40 uppercase tracking-widest">Current Year</span>
              </div>
              <div className="flex items-center gap-3">
                <div className="w-4 h-4 rounded-lg bg-brand-brown/10" />
                <span className="text-[10px] font-black text-brand-brown/40 uppercase tracking-widest">Projection</span>
              </div>
            </div>
          </div>
          
          <div className="h-[400px] flex items-baseline justify-between gap-4 px-4 relative">
            {/* Grid Lines */}
            <div className="absolute inset-x-0 top-0 h-full flex flex-col justify-between pointer-events-none opacity-[0.03]">
               {[1,2,3,4,5].map(i => <div key={i} className="border-t-2 border-brand-brown w-full h-px" />)}
            </div>

            {monthlyData.map((d, i) => (
              <div key={i} className="flex-1 flex flex-col items-center gap-8 group relative z-10">
                <div className="flex-1 w-full flex items-end justify-center gap-1.5 min-h-[50px]">
                  <motion.div 
                    initial={{ height: 0 }}
                    animate={{ height: `${(d.revenue / 800000) * 100}%` }}
                    transition={{ type: 'spring', damping: 15, delay: i * 0.05 }}
                    className="w-full max-w-[16px] bg-brand-orange rounded-t-2xl relative overflow-hidden group-hover:shadow-[0_0_30px_rgba(255,107,38,0.3)] transition-all"
                  >
                     <div className="absolute inset-0 bg-gradient-to-t from-black/10 to-transparent" />
                  </motion.div>
                  <motion.div 
                    initial={{ height: 0 }}
                    animate={{ height: `${((d.revenue * 0.75) / 800000) * 100}%` }}
                    transition={{ type: 'spring', damping: 20, delay: i * 0.05 + 0.1 }}
                    className="w-full max-w-[16px] bg-brand-brown/5 rounded-t-2xl group-hover:bg-brand-brown/10 transition-all"
                  />
                </div>
                <div className="text-[10px] font-black text-brand-brown/40 uppercase tracking-tight group-hover:text-brand-orange transition-colors">{d.month}</div>
                
                {/* Visual Tooltip */}
                <div className="absolute -top-12 left-1/2 -translate-x-1/2 bg-brand-brown text-white text-[11px] font-black px-4 py-2 rounded-2xl opacity-0 group-hover:opacity-100 transition-all scale-75 group-hover:scale-100 whitespace-nowrap z-20 pointer-events-none shadow-2xl flex items-center gap-2 italic">
                  <TrendingUp size={12} className="text-brand-orange" />
                  ₹{(d.revenue / 1000).toFixed(0)}k
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* Intelligence Hub */}
        <div className="space-y-10">
          <div className="bg-brand-brown text-white p-12 rounded-[4rem] shadow-2xl relative overflow-hidden flex flex-col items-center text-center">
            <div className="absolute top-0 left-0 w-full h-1 bg-gradient-to-r from-transparent via-brand-orange to-transparent" />
            <div className="w-24 h-24 bg-white/5 backdrop-blur-3xl rounded-[2.5rem] flex items-center justify-center mb-10 border border-white/10 group cursor-pointer hover:bg-white/10 transition-all">
               <Star size={40} className="text-brand-yellow drop-shadow-lg" fill="currentColor" />
            </div>
            <h4 className="text-2xl font-black italic mb-4 tracking-tighter">Competitive Edge</h4>
            <p className="text-[11px] font-bold text-white/40 uppercase tracking-[0.2em] leading-loose mb-10">
              Your profile is in the <span className="text-brand-orange">Top 5%</span> of vendors in Pune this month.
            </p>
            <button className="w-full py-5 bg-white text-brand-brown rounded-2xl text-[10px] font-black uppercase tracking-[0.3em] hover:bg-brand-orange hover:text-white transition-all shadow-xl">
              View Leaderboard
            </button>
          </div>

          <div className="bg-white p-10 rounded-[4rem] border-2 border-brand-cream/30 shadow-sm">
             <h4 className="text-xl font-black text-brand-brown mb-8 flex items-center gap-3">
               <Share2 size={24} className="text-brand-orange" /> Lead Channels
             </h4>
             <div className="space-y-8">
                {[
                  { label: 'Platform Search', value: 58, color: 'bg-brand-orange' },
                  { label: 'Social Referral', value: 24, color: 'bg-brand-brown' },
                  { label: 'Direct Shares', value: 18, color: 'bg-brand-yellow' },
                ].map((channel, i) => (
                  <div key={i} className="space-y-4">
                     <div className="flex justify-between items-end">
                        <span className="text-[10px] font-black text-brand-brown/40 uppercase tracking-widest">{channel.label}</span>
                        <span className="text-sm font-black text-brand-brown italic">{channel.value}%</span>
                     </div>
                     <div className="h-2.5 w-full bg-brand-cream/20 rounded-full overflow-hidden">
                        <motion.div 
                          initial={{ width: 0 }}
                          animate={{ width: `${channel.value}%` }}
                          transition={{ duration: 1, ease: 'easeOut' }}
                          className={`h-full ${channel.color} relative shadow-sm`}
                        >
                           <div className="absolute inset-0 bg-white/20 animate-pulse" />
                        </motion.div>
                     </div>
                  </div>
                ))}
             </div>
             
             <div className="mt-12 p-6 bg-[#FAF9F6] rounded-3xl border border-brand-cream/50 flex items-start gap-4">
                <div className="p-2 bg-white rounded-xl shadow-sm border border-brand-cream/50 text-brand-orange shrink-0">
                   <Info size={16} />
                </div>
                <p className="text-[11px] font-semibold text-brand-brown/60 leading-relaxed italic">
                  Increase your direct shares by posting your "Book Direct" link on your WhatsApp Business status.
                </p>
             </div>
          </div>
        </div>
      </div>
    </div>
  );
}
