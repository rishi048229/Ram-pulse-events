import React, { useState } from 'react';
import { motion } from 'framer-motion';
import {
  Calendar, TrendingUp, Star,
  MessageSquare, ChevronRight,
  AlertCircle, Clock, Plus, Camera, Mail, Shield,
} from 'lucide-react';
import { useNavigate } from 'react-router-dom';
import { useVendor } from '../VendorContext';
import { getTrialStatus } from '../utils/trialStatus';

export default function Dashboard() {
  const { vendor, bookings, monthlyData, analyticsOverview } = useVendor();
  const navigate = useNavigate();
  const [chartMode, setChartMode] = useState('Revenue');

  const pendingCount = bookings.filter((b) => b.status === 'pending').length;
  const confirmedCount = bookings.filter((b) => b.status === 'confirmed').length;
  const profileCompletion = vendor?.profile_completed_percentage ?? 0;
  const bookingRate = analyticsOverview?.bookingRate ?? 0;
  const visibility = analyticsOverview?.ctr ?? 0;
  const maxChartValue = Math.max(...monthlyData.map((d) => (chartMode === 'Revenue' ? d.revenue : 0)), 1);
  const hasChartData = monthlyData.some((d) => d.revenue > 0);
  const hasNoData = !hasChartData && bookings.length === 0;
  const trial = getTrialStatus(vendor?.created_at);

  const stats = [
    {
      label: 'Upcoming Events',
      value: confirmedCount,
      icon: Calendar,
      color: 'text-brand-orange',
      bg: 'bg-brand-orange/10',
      trend: confirmedCount > 0 ? `${confirmedCount} confirmed` : 'None yet',
    },
    {
      label: 'Booking Requests',
      value: pendingCount,
      icon: MessageSquare,
      color: 'text-blue-600',
      bg: 'bg-blue-50',
      trend: pendingCount > 0 ? 'Needs action' : 'Zero pending',
    },
    {
      label: 'Total Revenue',
      value: vendor?.totalEarnings ? `₹${Number(vendor.totalEarnings).toLocaleString('en-IN')}` : '₹0',
      icon: TrendingUp,
      color: 'text-emerald-600',
      bg: 'bg-emerald-50',
      trend: vendor?.totalEarnings ? 'Completed bookings' : 'N/A',
    },
    {
      label: 'Customer Rating',
      value: vendor?.rating ? Number(vendor.rating).toFixed(1) : 'New',
      icon: Star,
      color: 'text-brand-yellow',
      bg: 'bg-brand-yellow/10',
      trend: vendor?.total_reviews ? `${vendor.total_reviews} reviews` : 'Unrated',
    },
  ];

  const serviceHealth = [
    { label: 'Profile Completion', value: `${profileCompletion}%`, pct: profileCompletion, color: 'bg-brand-orange' },
    { label: 'Booking Request Rate', value: `${bookingRate}%`, pct: Math.min(bookingRate, 100), color: 'bg-brand-brown' },
    { label: 'Market Visibility', value: `${visibility}%`, pct: Math.min(visibility, 100), color: 'bg-brand-yellow' },
  ];

  const quickActions = [
    { label: 'Add New Service', icon: Plus, subtitle: 'Grow your reach', color: 'from-[#FF5C35] to-[#FF8E6E]', path: '/portal/services' },
    { label: 'Upload Portfolio', icon: Camera, subtitle: 'Show your best work', color: 'from-[#5C2D1F] to-[#8B4513]', path: '/portal/profile?tab=gallery' },
    { label: 'Check Messages', icon: Mail, subtitle: 'Customer inquiries', color: 'from-indigo-600 to-blue-500', path: '/portal/messages' },
  ];

  const recentRequests = bookings.filter((b) => b.status === 'pending').slice(0, 3);

  return (
    <div className="space-y-5 md:space-y-6 pb-4">
      <header className="flex flex-col gap-3">
        <div>
          <h1 className="text-xl md:text-2xl font-bold text-brand-brown tracking-tight mb-1">
            Welcome back, <span className="text-brand-orange">{vendor?.name?.split(' ')[0] || 'Partner'}</span>
          </h1>
          <p className="text-sm text-gray-500">
            {hasNoData
              ? "Let's get your profile ready to attract your first customer."
              : 'Your business dashboard is looking great today.'}
          </p>
        </div>
        <div className="inline-flex w-fit items-center gap-2 bg-white px-3 py-1.5 rounded-lg border border-gray-200 shadow-sm">
          <div className="w-1.5 h-1.5 rounded-full bg-emerald-500 shadow-[0_0_6px_rgba(16,185,129,0.5)] animate-pulse" />
          <span className="text-xs font-semibold text-gray-600">Live & Receiving Jobs</span>
        </div>
      </header>

      {recentRequests.length > 0 && (
        <div className="bg-orange-50 border border-orange-200 rounded-xl p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <div className="flex items-start sm:items-center gap-3 text-brand-orange min-w-0">
            <div className="w-9 h-9 bg-white rounded-lg flex items-center justify-center shadow-sm shrink-0">
              <AlertCircle size={18} />
            </div>
            <div className="min-w-0">
              <p className="text-sm font-semibold">Inquiry Alert</p>
              <p className="text-xs text-gray-600">You have {recentRequests.length} pending requests that need your response.</p>
            </div>
          </div>
          <button
            type="button"
            onClick={() => navigate('/portal/bookings')}
            className="w-full sm:w-auto px-5 py-2.5 bg-brand-orange text-white text-xs font-semibold rounded-lg shadow-sm"
          >
            Manage Bookings
          </button>
        </div>
      )}

      <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
        {quickActions.map((action) => (
          <button
            key={action.label}
            type="button"
            onClick={() => navigate(action.path)}
            className="bg-white p-4 rounded-xl border border-gray-100 shadow-sm flex items-center gap-3 text-left min-w-0"
          >
            <div className={`w-10 h-10 rounded-lg flex items-center justify-center text-white bg-gradient-to-br ${action.color} shadow-sm shrink-0`}>
              <action.icon size={18} />
            </div>
            <div className="min-w-0">
              <span className="text-sm font-semibold text-brand-brown block truncate">{action.label}</span>
              <span className="text-[11px] text-gray-400">{action.subtitle}</span>
            </div>
          </button>
        ))}
      </div>

      <div className="grid grid-cols-2 lg:grid-cols-4 gap-3">
        {stats.map((stat) => (
          <div
            key={stat.label}
            className="bg-white p-3.5 md:p-4 rounded-xl border border-gray-100 shadow-sm min-w-0"
          >
            <div className="flex justify-between items-start gap-2 mb-3">
              <div className={`p-2 rounded-lg ${stat.bg} ${stat.color} shrink-0`}>
                <stat.icon size={16} />
              </div>
              <span className="text-[9px] md:text-[10px] font-semibold px-1.5 py-0.5 rounded-md bg-gray-100 text-gray-500 truncate max-w-[60%]">
                {stat.trend}
              </span>
            </div>
            <div className="text-lg md:text-xl font-bold text-brand-brown tabular-nums truncate">{stat.value}</div>
            <div className="text-[11px] text-gray-400 font-medium mt-0.5 leading-tight">{stat.label}</div>
          </div>
        ))}
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-[1.5fr_0.9fr] gap-4">
        <div className="bg-white p-4 md:p-5 rounded-xl border border-gray-100 shadow-sm min-w-0">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 mb-5">
            <div>
              <h3 className="text-base font-bold text-brand-brown">Financial Performance</h3>
              <p className="text-[11px] text-gray-400 mt-0.5">Revenue over time</p>
            </div>
            <div className="bg-gray-100 p-0.5 rounded-lg flex w-full sm:w-auto">
              {['Revenue', 'Views'].map((t) => (
                <button
                  key={t}
                  type="button"
                  onClick={() => setChartMode(t)}
                  className={`flex-1 sm:flex-none px-3 py-1.5 text-[10px] font-semibold rounded-md ${chartMode === t ? 'bg-white text-brand-brown shadow-sm' : 'text-gray-400'}`}
                >
                  {t}
                </button>
              ))}
            </div>
          </div>

          {hasNoData ? (
            <div className="h-44 flex flex-col items-center justify-center text-center space-y-3">
              <div className="w-14 h-14 bg-gray-100 rounded-full flex items-center justify-center text-gray-300">
                <TrendingUp size={28} />
              </div>
              <div>
                <p className="text-sm font-semibold text-gray-500">No analytics data yet</p>
                <p className="text-[11px] text-gray-400">Complete bookings to see revenue trends here</p>
              </div>
            </div>
          ) : (
            <div className="flex items-end justify-between gap-1.5 sm:gap-3 px-0 sm:px-2 overflow-x-auto">
              {monthlyData.map((data) => {
                const chartVal = chartMode === 'Revenue'
                  ? data.revenue
                  : (analyticsOverview?.profileReach || 0) / Math.max(monthlyData.length, 1);
                const heightPct = Math.max(8, (chartVal / maxChartValue) * 100);
                return (
                  <div key={data.month} className="flex-1 min-w-[36px] flex flex-col items-center gap-1.5">
                    <p className="text-[9px] font-semibold text-brand-brown tabular-nums whitespace-nowrap">
                      {chartMode === 'Revenue'
                        ? `₹${Number(data.revenue).toLocaleString('en-IN')}`
                        : Math.round(chartVal)}
                    </p>
                    <div className="relative w-full flex justify-center h-36 items-end">
                      <motion.div
                        initial={{ height: 0 }}
                        animate={{ height: `${heightPct}%` }}
                        transition={{ duration: 0.8, ease: [0.16, 1, 0.3, 1] }}
                        className="w-full max-w-[28px] sm:max-w-[36px] bg-gradient-to-t from-brand-orange to-brand-yellow/80 rounded-lg"
                      />
                    </div>
                    <span className="text-[10px] font-medium text-gray-400">{data.month}</span>
                  </div>
                );
              })}
            </div>
          )}
        </div>

        <div className={`relative w-full rounded-2xl bg-[#0A0A0A] border border-white/10 shadow-xl overflow-hidden p-5 flex flex-col justify-between min-h-[210px] ${trial.expired ? '' : 'elite-shimmer'}`}>
          <div className="absolute inset-0 opacity-30 pointer-events-none">
            <div className="absolute top-[-20%] right-[-10%] w-[100%] h-[100%] bg-gradient-to-br from-brand-orange/40 to-transparent rounded-full blur-[60px]" />
          </div>

          <div className="relative z-10 flex justify-between items-start gap-3">
            <div className="flex items-center gap-2.5 min-w-0">
              <div className="w-10 h-10 bg-gradient-to-br from-brand-orange via-brand-orange/80 to-[#A855F7] rounded-xl flex items-center justify-center shrink-0">
                <Shield size={18} className="text-white" />
              </div>
              <div className="min-w-0">
                <span className="block text-[8px] font-bold uppercase tracking-[0.2em] text-brand-orange mb-0.5">Elite Partner</span>
                <p className="text-base font-bold text-white leading-none truncate">
                  {trial.expired ? 'Trial ended' : 'Platinum trial'}
                </p>
              </div>
            </div>
            <div className="px-2 py-0.5 bg-white/5 rounded-md border border-white/10 text-[8px] font-bold uppercase tracking-widest text-white/40 shrink-0">
              Est. {trial.year}
            </div>
          </div>

          <div className="relative z-10 space-y-3 mt-6">
            {trial.expired ? (
              <>
                <p className="text-sm text-white/80 font-medium">Your 180-day complimentary plan has ended. Upgrade for priority placement and concierge support.</p>
                <button
                  type="button"
                  onClick={() => navigate('/portal/settings')}
                  className="w-full py-2.5 bg-brand-orange text-white rounded-lg text-xs font-bold"
                >
                  Buy Platinum Plan
                </button>
              </>
            ) : (
              <>
                <div className="flex justify-between items-end gap-3">
                  <div>
                    <p className="text-[8px] font-bold uppercase tracking-[0.15em] text-brand-orange/80 mb-0.5">Trial progress</p>
                    <p className="text-sm font-semibold text-white leading-none">Active</p>
                  </div>
                  <p className="text-2xl font-bold text-white leading-none">
                    {trial.remaining}
                    <span className="text-[10px] text-white/40 ml-1 font-semibold">days left</span>
                  </p>
                </div>
                <div className="w-full h-1.5 bg-white/10 rounded-full overflow-hidden">
                  <motion.div
                    initial={{ width: 0 }}
                    animate={{ width: `${trial.progress}%` }}
                    transition={{ duration: 1.2, ease: 'circOut' }}
                    className="h-full bg-gradient-to-r from-brand-orange via-brand-yellow to-brand-orange rounded-full"
                  />
                </div>
                <div className="flex items-center justify-between gap-2 pt-1">
                  <p className="text-[10px] text-white/50">Priority search, verified badge, 24/7 support</p>
                  <button
                    type="button"
                    onClick={() => navigate('/portal/settings')}
                    className="shrink-0 px-3 py-1.5 bg-white/10 text-white rounded-md text-[10px] font-bold uppercase tracking-wider border border-white/10"
                  >
                    Upgrade
                  </button>
                </div>
              </>
            )}
          </div>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-[0.9fr_1.5fr] gap-4">
        <div className="bg-white p-4 md:p-5 rounded-xl border border-gray-100 shadow-sm flex flex-col justify-between">
          <div>
            <h3 className="text-base font-bold text-brand-brown mb-1">Service Health</h3>
            <p className="text-[11px] text-gray-400 mb-5">Real-time metrics</p>
            <div className="space-y-5">
              {serviceHealth.map((item) => (
                <div key={item.label} className="space-y-1.5">
                  <div className="flex justify-between text-xs font-medium text-gray-600 gap-2">
                    <span className="truncate">{item.label}</span>
                    <span className="font-semibold text-brand-brown shrink-0">{item.value}</span>
                  </div>
                  <div className="w-full h-1.5 bg-gray-100 rounded-full overflow-hidden">
                    <motion.div
                      initial={{ width: 0 }}
                      animate={{ width: `${item.pct}%` }}
                      className={`h-full ${item.color} rounded-full`}
                    />
                  </div>
                </div>
              ))}
            </div>
          </div>
          <button
            type="button"
            onClick={() => navigate('/portal/analytics')}
            className="mt-6 w-full py-2.5 border border-gray-200 rounded-lg text-xs font-semibold text-gray-500"
          >
            View Deep Analytics
          </button>
        </div>

        <div className="bg-white p-4 md:p-5 rounded-xl border border-gray-100 shadow-sm min-w-0">
          <div className="flex justify-between items-center mb-5 gap-2">
            <h3 className="text-base font-bold text-brand-brown">Recent Activity</h3>
            {!hasNoData && (
              <button
                type="button"
                onClick={() => navigate('/portal/bookings')}
                className="text-brand-orange text-xs font-semibold flex items-center gap-1 shrink-0"
              >
                View All <ChevronRight size={14} />
              </button>
            )}
          </div>

          {hasNoData ? (
            <div className="flex flex-col items-center justify-center text-center p-6 bg-gray-50 rounded-xl border border-dashed border-gray-200">
              <div className="w-14 h-14 bg-white rounded-xl shadow-sm flex items-center justify-center text-gray-300 mb-4">
                <Calendar size={28} />
              </div>
              <h4 className="text-sm font-semibold text-gray-600 mb-1.5">No bookings yet</h4>
              <p className="text-[11px] text-gray-400 max-w-xs mb-5">
                Complete your profile and add portfolio photos to start receiving requests.
              </p>
              <div className="flex flex-col sm:flex-row w-full sm:w-auto gap-2">
                <button
                  type="button"
                  onClick={() => navigate('/portal/profile')}
                  className="w-full sm:w-auto px-5 py-2.5 bg-brand-orange text-white text-xs font-semibold rounded-lg"
                >
                  Update Profile
                </button>
                <button
                  type="button"
                  onClick={() => navigate('/portal/services')}
                  className="w-full sm:w-auto px-5 py-2.5 bg-white text-gray-600 border border-gray-200 text-xs font-semibold rounded-lg"
                >
                  Add Services
                </button>
              </div>
            </div>
          ) : (
            <div className="space-y-3">
              {recentRequests.map((booking) => (
                <div key={booking.id} className="p-4 bg-gray-50 rounded-xl border border-gray-100 flex flex-col sm:flex-row justify-between items-start sm:items-center gap-3">
                  <div className="flex items-center gap-3 min-w-0">
                    <div className="w-10 h-10 bg-white rounded-lg flex items-center justify-center text-brand-orange shadow-sm border border-gray-100 shrink-0">
                      <Calendar size={18} />
                    </div>
                    <div className="min-w-0">
                      <div className="text-[10px] font-semibold text-gray-400 uppercase tracking-wider mb-0.5">{booking.eventType}</div>
                      <div className="text-sm font-semibold text-brand-brown truncate">{booking.customerName}</div>
                      <div className="text-[10px] text-gray-400 flex flex-wrap items-center gap-2 mt-0.5">
                        <span className="flex items-center gap-1"><Clock size={10} /> {booking.date}</span>
                        <span>{booking.guestCount} guests</span>
                      </div>
                    </div>
                  </div>
                  <button
                    type="button"
                    onClick={() => navigate('/portal/bookings')}
                    className="w-full sm:w-auto px-4 py-2 bg-brand-brown text-white text-xs font-semibold rounded-lg"
                  >
                    View Inquiry
                  </button>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
