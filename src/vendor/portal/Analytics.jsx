import React, { useState, useEffect, useCallback } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { 
  TrendingUp, Eye, 
  ArrowUpRight, ArrowDownRight, Star,
  MousePointer2, Target,
  Zap, Info, Loader2, Lightbulb, ExternalLink
} from 'lucide-react';
import { LineChart, Line, XAxis, YAxis, Tooltip, ResponsiveContainer, CartesianGrid, Area, AreaChart } from 'recharts';
import api from '../../utils/api';
import { formatINR } from '../../utils/formatCurrency';
import { formatMinutes } from '../../utils/formatDuration';

export default function Analytics() {
  const [period, setPeriod] = useState('30D');
  const [overview, setOverview] = useState(null);
  const [revenue, setRevenue] = useState({ currentYear: [], projection: [] });
  const [leaderboard, setLeaderboard] = useState(null);
  const [suggestions, setSuggestions] = useState([]);
  const [loading, setLoading] = useState(true);

  const fetchData = useCallback(async () => {
    setLoading(true);
    try {
      const [overviewRes, revenueRes, leaderboardRes, suggestionsRes] = await Promise.all([
        api.get('/analytics/overview', { params: { period } }),
        api.get('/analytics/revenue', { params: { period: '1Y' } }),
        api.get('/analytics/leaderboard'),
        api.get('/analytics/suggestions'),
      ]);
      setOverview(overviewRes.data);
      setRevenue(revenueRes.data);
      setLeaderboard(leaderboardRes.data);
      setSuggestions(suggestionsRes.data.suggestions || []);
    } catch (err) {
      console.error('Analytics fetch error:', err);
    } finally {
      setLoading(false);
    }
  }, [period]);

  useEffect(() => { fetchData(); }, [fetchData]);

  // Build chart data by merging current + projection
  const chartData = [
    ...revenue.currentYear.map(d => ({ month: d.month, revenue: d.revenue, type: 'actual' })),
    ...revenue.projection.map(d => ({ month: d.month, projected: d.revenue, type: 'projected' })),
  ];

  const metrics = overview ? [
    { 
      label: 'Booking Rate', 
      value: `${overview.bookingRate}%`, 
      trend: overview.bookingRate > 5 ? '+' : '', 
      up: overview.bookingRate > 3, 
      icon: Target, color: 'text-emerald-500', bg: 'bg-emerald-50' 
    },
    { 
      label: 'Profile Reach', 
      value: overview.profileReach > 1000 ? `${(overview.profileReach / 1000).toFixed(1)}k` : overview.profileReach.toString(), 
      trend: '', 
      up: true, 
      icon: Eye, color: 'text-brand-orange', bg: 'bg-brand-orange/5' 
    },
    { 
      label: 'CTR (Clicks)', 
      value: `${overview.ctr}%`, 
      trend: '', 
      up: overview.ctr > 5, 
      icon: MousePointer2, color: 'text-indigo-500', bg: 'bg-indigo-50' 
    },
    { 
      label: 'Avg. Response', 
      value: formatMinutes(overview.avgResponseTime), 
      trend: '', 
      up: overview.avgResponseTime < 60, 
      icon: Zap, color: 'text-brand-yellow', bg: 'bg-brand-yellow/5' 
    },
  ] : [];

  if (loading) {
    return (
      <div className="flex items-center justify-center h-64">
        <Loader2 className="animate-spin text-brand-orange" size={28} />
      </div>
    );
  }

  return (
    <div className="space-y-6 pb-8">
      <header className="flex flex-col lg:flex-row justify-between items-start lg:items-end gap-4 mb-6">
        <div>
          <h1 className="text-xl font-bold text-brand-brown tracking-tight mb-1">Performance</h1>
          <p className="text-sm text-gray-400">Deep dive into your business growth and digital footprint.</p>
        </div>
        <div className="flex bg-white p-1.5 rounded-2xl border-2 border-brand-cream/50 shadow-sm">
          {['7D', '30D', '3M', '1Y'].map(t => (
            <button
              key={t}
              onClick={() => setPeriod(t)}
              className={`px-6 py-2.5 text-[10px] font-black rounded-xl transition-all ${
                t === period ? 'bg-brand-brown text-white shadow-lg' : 'text-brand-brown/30 hover:bg-brand-orange/5 hover:text-brand-orange'
              }`}
            >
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
              <div className={`flex items-center gap-1.5 text-[10px] font-black px-3 py-1.5 rounded-full ${m.up ? 'bg-emerald-50 text-emerald-600' : 'bg-red-50 text-red-600'}`}>
                {m.up ? <ArrowUpRight size={14} /> : <ArrowDownRight size={14} />}
                {m.up ? 'Good' : 'Low'}
              </div>
            </div>
            <div className="text-4xl font-black text-brand-brown mb-2 italic tracking-tight">{m.value}</div>
            <div className="text-[10px] font-black text-brand-brown/30 uppercase tracking-[0.2em]">{m.label}</div>
          </motion.div>
        ))}
      </div>

      <div className="grid grid-cols-1 xl:grid-cols-[2fr_1fr] gap-10">
        {/* Revenue Growth Chart */}
        <div className="bg-white p-8 rounded-[2rem] border-2 border-brand-cream/30 shadow-sm relative overflow-hidden">
          <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-6 mb-8">
            <div>
               <h3 className="text-2xl font-black text-brand-brown italic tracking-tighter">Revenue Trajectory</h3>
               <p className="text-[10px] font-black text-brand-brown/30 uppercase tracking-widest mt-1">Monthly earnings with AI projection</p>
            </div>
            <div className="flex gap-6">
              <div className="flex items-center gap-3">
                <div className="w-4 h-4 rounded-lg bg-brand-orange shadow-lg shadow-brand-orange/20" />
                <span className="text-[10px] font-black text-brand-brown/40 uppercase tracking-widest">Current Year</span>
              </div>
              <div className="flex items-center gap-3">
                <div className="w-4 h-4 rounded-lg bg-brand-brown/10" style={{ backgroundImage: 'repeating-linear-gradient(45deg, transparent, transparent 2px, rgba(0,0,0,0.05) 2px, rgba(0,0,0,0.05) 4px)' }} />
                <span className="text-[10px] font-black text-brand-brown/40 uppercase tracking-widest">Projection</span>
              </div>
            </div>
          </div>
          
          {chartData.length > 0 ? (
            <ResponsiveContainer width="100%" height={350}>
              <AreaChart data={chartData} margin={{ top: 10, right: 10, left: 0, bottom: 0 }}>
                <defs>
                  <linearGradient id="revGrad" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%" stopColor="#FF6B26" stopOpacity={0.15} />
                    <stop offset="95%" stopColor="#FF6B26" stopOpacity={0} />
                  </linearGradient>
                  <linearGradient id="projGrad" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%" stopColor="#3D2B1F" stopOpacity={0.08} />
                    <stop offset="95%" stopColor="#3D2B1F" stopOpacity={0} />
                  </linearGradient>
                </defs>
                <CartesianGrid strokeDasharray="3 3" stroke="#f0f0f0" />
                <XAxis dataKey="month" tick={{ fontSize: 10, fontWeight: 800, fill: '#3D2B1F40' }} axisLine={false} tickLine={false} />
                <YAxis tick={{ fontSize: 10, fontWeight: 800, fill: '#3D2B1F40' }} axisLine={false} tickLine={false} tickFormatter={v => `₹${v / 100}`} />
                <Tooltip
                  contentStyle={{ borderRadius: 16, border: '1px solid #eee', boxShadow: '0 8px 32px rgba(0,0,0,0.08)' }}
                  formatter={(value) => [formatINR(value), '']}
                  labelStyle={{ fontWeight: 800, fontSize: 11 }}
                />
                <Area type="monotone" dataKey="revenue" stroke="#FF6B26" strokeWidth={3} fill="url(#revGrad)" dot={{ fill: '#FF6B26', strokeWidth: 0, r: 4 }} />
                <Area type="monotone" dataKey="projected" stroke="#3D2B1F" strokeWidth={2} strokeDasharray="8 4" fill="url(#projGrad)" dot={{ fill: '#3D2B1F', strokeWidth: 0, r: 3 }} />
              </AreaChart>
            </ResponsiveContainer>
          ) : (
            <div className="h-[350px] flex items-center justify-center text-gray-300 text-sm">
              No revenue data yet. Bookings will appear here.
            </div>
          )}
        </div>

        {/* Intelligence Hub */}
        <div className="space-y-6">
          {/* Leaderboard Card */}
          <div className="bg-brand-brown text-white p-8 rounded-[2rem] shadow-2xl relative overflow-hidden flex flex-col items-center text-center">
            <div className="absolute top-0 left-0 w-full h-1 bg-gradient-to-r from-transparent via-brand-orange to-transparent" />
            <div className="w-20 h-20 bg-white/5 backdrop-blur-3xl rounded-[2rem] flex items-center justify-center mb-6 border border-white/10">
               <Star size={36} className="text-brand-yellow drop-shadow-lg" fill="currentColor" />
            </div>
            <h4 className="text-xl font-black italic mb-3 tracking-tighter">Competitive Edge</h4>
            <p className="text-[11px] font-bold text-white/40 uppercase tracking-[0.15em] leading-loose mb-6">
              {leaderboard ? (
                <>Your profile is ranked <span className="text-brand-orange">#{leaderboard.rank}</span> of {leaderboard.total} vendors — Top <span className="text-brand-orange">{leaderboard.percentile}%</span></>
              ) : (
                <>Calculating your ranking...</>
              )}
            </p>
          </div>

          {/* Suggestions Card */}
          {suggestions.length > 0 && (
            <div className="bg-white p-6 rounded-[2rem] border-2 border-brand-cream/30 shadow-sm">
               <h4 className="text-lg font-black text-brand-brown mb-4 flex items-center gap-3">
                 <Lightbulb size={20} className="text-brand-orange" /> Growth Tips
               </h4>
               <div className="space-y-3">
                  {suggestions.map((s) => (
                    <div key={s.id} className="p-4 bg-[#FAF9F6] rounded-2xl border border-brand-cream/50 flex items-start gap-3 hover:border-brand-orange/30 transition-all group">
                       <div className="p-2 bg-white rounded-xl shadow-sm border border-brand-cream/50 text-brand-orange shrink-0 mt-0.5">
                          <Info size={14} />
                       </div>
                       <div className="flex-1 min-w-0">
                         <p className="text-xs font-bold text-brand-brown mb-1">{s.title}</p>
                         <p className="text-[11px] text-brand-brown/50 leading-relaxed">{s.action}</p>
                       </div>
                       {s.cta && (
                         <a href={s.cta} className="text-brand-orange shrink-0 opacity-0 group-hover:opacity-100 transition-opacity">
                           <ExternalLink size={14} />
                         </a>
                       )}
                    </div>
                  ))}
               </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
