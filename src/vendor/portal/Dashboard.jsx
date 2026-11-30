import React, { useEffect, useMemo, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { BarChart, Bar, XAxis, YAxis, Tooltip, ResponsiveContainer, CartesianGrid } from 'recharts';
import {
  Target, Inbox, CalendarCheck, IndianRupee, Star, ChevronRight, Check, Circle, Loader2, Users, MapPin,
  ShieldCheck, ShieldAlert, Zap, Clock, TrendingUp, Trophy, Lock, AlertCircle, CheckCircle2, Camera,
} from 'lucide-react';
import api from '../../utils/api';
import { useVendor } from '../VendorContext';
import { formatRupees } from '../../utils/formatCurrency';
import { formatMinutes } from '../../utils/formatDuration';
import { LeadUsage } from './LeadsPage';

const day = (d) => new Date(`${String(d).slice(0, 10)}T00:00:00`);
const fmtDay = (d) => day(d).toLocaleDateString('en-IN', { weekday: 'short', day: 'numeric', month: 'short' });
const daysUntil = (d) => Math.round((day(d) - new Date(new Date().toDateString())) / 86400000);

const greeting = () => {
  const h = new Date().getHours();
  return h < 12 ? 'Good morning' : h < 17 ? 'Good afternoon' : 'Good evening';
};

function Card({ title, action, children, className = '' }) {
  return (
    <section className={`bg-white rounded-2xl border border-gray-100 p-4 sm:p-5 ${className}`}>
      {(title || action) && (
        <div className="flex items-center justify-between gap-3 mb-4">
          <h2 className="text-sm font-bold text-brand-brown">{title}</h2>
          {action}
        </div>
      )}
      {children}
    </section>
  );
}

const MoreLink = ({ to, children }) => (
  <Link to={to} className="inline-flex items-center gap-0.5 text-xs font-semibold text-brand-orange shrink-0">
    {children} <ChevronRight size={14} />
  </Link>
);

export default function Dashboard() {
  const {
    vendor, bookings, monthlyData, analyticsOverview, leaderboard, loadingBookings, changeBookingStatus,
  } = useVendor();
  const navigate = useNavigate();
  const [leadData, setLeadData] = useState(null);
  const [mediaCount, setMediaCount] = useState(null);
  const [busyId, setBusyId] = useState(null);
  const [notice, setNotice] = useState(null);
  // Fixed at first render so countdowns are stable between re-renders.
  const [now] = useState(() => Date.now());

  useEffect(() => {
    let alive = true;
    api.get('/leads', { params: { limit: 5 } }).then(({ data }) => { if (alive) setLeadData(data); }).catch(() => {});
    api.get('/vendors/me/media').then(({ data }) => { if (alive) setMediaCount((data.media || []).length); }).catch(() => {});
    return () => { alive = false; };
  }, []);

  const pending = useMemo(
    () => bookings.filter((b) => b.status === 'pending')
      .sort((a, b) => new Date(a.expiresAt || 8.64e15) - new Date(b.expiresAt || 8.64e15)),
    [bookings]
  );
  const upcoming = useMemo(
    () => bookings.filter((b) => b.status === 'confirmed' && b.date && daysUntil(b.date) >= 0)
      .sort((a, b) => day(a.date) - day(b.date)),
    [bookings]
  );

  const ent = leadData?.entitlements;
  const lockedLeads = leadData?.summary?.locked ?? 0;
  const verification = vendor?.verification_status || 'unsubmitted';
  const verified = verification === 'verified';
  const revenue = Number(vendor?.totalEarnings) || 0;
  const rating = Number(vendor?.rating) || 0;
  // Monthly earnings: the analytics series when it has data, otherwise the last six
  // months worked out from completed bookings.
  const earnings = useMemo(() => {
    if (monthlyData.some((m) => m.revenue > 0)) return monthlyData;
    const months = [];
    const cursor = new Date();
    cursor.setDate(1);
    for (let i = 5; i >= 0; i--) {
      const d = new Date(cursor.getFullYear(), cursor.getMonth() - i, 1);
      months.push({ key: `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}`, month: d.toLocaleDateString('en-IN', { month: 'short' }), revenue: 0 });
    }
    for (const b of bookings) {
      if (b.status !== 'completed' || !b.date) continue;
      const slot = months.find((m) => m.key === b.date.slice(0, 7));
      if (slot) slot.revenue += b.budgetRaw || 0;
    }
    return months;
  }, [monthlyData, bookings]);
  const hasRevenue = earnings.some((m) => m.revenue > 0);

  // What a new vendor should do, in the order that brings enquiries fastest.
  const setup = [
    { label: 'Add prices and details for your category', done: !!vendor?.listing_complete, to: '/portal/listing' },
    { label: 'Upload at least 10 photos of your work', done: (mediaCount ?? 0) >= 10, to: '/portal/profile?tab=gallery', hint: mediaCount !== null ? `${mediaCount} of 10` : '' },
    { label: 'Write a description of your business', done: (vendor?.description || '').trim().length >= 80, to: '/portal/profile' },
    { label: 'Add a logo or profile photo', done: !!vendor?.profile_image_url, to: '/portal/profile' },
    { label: 'Create your first package', done: (vendor?.services || []).length > 0 || undefined, to: '/portal/services' },
    { label: 'Get the Verified badge', done: verified, to: '/portal/profile?tab=verification', hint: verification === 'pending' ? 'Under review' : '' },
  ].filter((s) => s.done !== undefined);
  const setupDone = setup.filter((s) => s.done).length;

  // Things that need a decision today.
  const attention = [];
  if (verification === 'rejected') {
    attention.push({ icon: ShieldAlert, tone: 'red', text: `Verification was sent back: ${vendor.verification_note || 'please upload your documents again.'}`, to: '/portal/profile?tab=verification', cta: 'Fix now' });
  }
  if (pending.length > 0) {
    const soonest = pending[0].expiresAt ? Math.max(0, Math.round((new Date(pending[0].expiresAt) - now) / 3600000)) : null;
    attention.push({
      icon: Inbox, tone: 'orange',
      text: `${pending.length} booking request${pending.length > 1 ? 's are' : ' is'} waiting for your answer${soonest !== null ? `. The first one expires in ${soonest < 1 ? 'under an hour' : `${soonest} hour${soonest === 1 ? '' : 's'}`}` : ''}.`,
      to: '/portal/bookings', cta: 'Respond',
    });
  }
  if (lockedLeads > 0) {
    attention.push({ icon: Lock, tone: 'orange', text: `${lockedLeads} new lead${lockedLeads > 1 ? 's' : ''} you have not opened yet.`, to: '/portal/leads', cta: 'View leads' });
  }
  if (ent && ent.leads.remaining === 0 && ent.leads.credits === 0) {
    attention.push({ icon: Target, tone: 'red', text: `You have used all ${ent.leads.quota} lead unlocks for this month. New leads will stay locked.`, to: '/portal/plans', cta: 'Get more' });
  }
  if (ent?.status === 'trial' && ent.daysLeft <= 14) {
    attention.push({ icon: Clock, tone: 'amber', text: `Your free Growth trial ends in ${ent.daysLeft} day${ent.daysLeft === 1 ? '' : 's'}. After that you get 5 lead unlocks a month.`, to: '/portal/plans', cta: 'See plans' });
  }
  if (!vendor?.category) {
    attention.push({ icon: AlertCircle, tone: 'amber', text: 'Choose your business category so customers can find you.', to: '/portal/profile', cta: 'Choose' });
  }

  const TONE = {
    red: 'bg-red-50 border-red-100 text-red-800',
    orange: 'bg-brand-orange/5 border-brand-orange/20 text-brand-brown',
    amber: 'bg-amber-50 border-amber-100 text-amber-900',
  };

  const tiles = [
    { label: 'Leads this month', value: ent ? ent.leads.receivedThisMonth : '–', sub: lockedLeads ? `${lockedLeads} not opened` : 'All opened', icon: Target, to: '/portal/leads' },
    { label: 'Requests waiting', value: pending.length, sub: pending.length ? 'Answer to win the date' : 'Nothing pending', icon: Inbox, to: '/portal/bookings' },
    { label: 'Upcoming events', value: upcoming.length, sub: upcoming[0] ? `Next: ${fmtDay(upcoming[0].date)}` : 'None booked yet', icon: CalendarCheck, to: '/portal/bookings' },
    { label: 'Earned from completed events', value: formatRupees(revenue), sub: `${vendor?.completed_bookings || 0} completed on Infiesta`, icon: IndianRupee, to: '/portal/payments' },
  ];

  const respond = async (id, status) => {
    setBusyId(id + status);
    setNotice(null);
    const result = await changeBookingStatus(id, status);
    setBusyId(null);
    if (result.ok) {
      setNotice({ type: 'success', text: status === 'confirmed' ? 'Booking confirmed. The customer has been told.' : 'Request declined.' });
    } else {
      setNotice({ type: 'error', text: result.error });
      if (result.code === 'LEAD_QUOTA_EXHAUSTED') navigate('/portal/plans');
    }
  };

  return (
    <div className="space-y-5 pb-6">
      {/* Header */}
      <header className="flex flex-wrap items-end justify-between gap-3">
        <div className="min-w-0">
          <h1 className="text-xl md:text-2xl font-bold text-brand-brown tracking-tight">
            {greeting()}, {vendor?.name?.split(' ')[0] || 'there'}
          </h1>
          <p className="text-sm text-gray-500 mt-0.5 truncate">
            {[vendor?.business_name, vendor?.category, vendor?.city?.split(',')[0]].filter(Boolean).join(' · ')}
          </p>
        </div>
        <div className="flex flex-wrap items-center gap-2">
          <span className={`inline-flex items-center gap-1.5 h-7 px-2.5 rounded-full text-[11px] font-bold ${
            verified ? 'bg-emerald-50 text-emerald-700' : verification === 'pending' ? 'bg-amber-50 text-amber-700' : 'bg-gray-100 text-gray-500'
          }`}>
            <ShieldCheck size={13} />
            {verified ? 'Verified' : verification === 'pending' ? 'Verification under review' : 'Not verified'}
          </span>
          {vendor?.booking_mode === 'instant' && (
            <span className="inline-flex items-center gap-1.5 h-7 px-2.5 rounded-full text-[11px] font-bold bg-violet-50 text-violet-700">
              <Zap size={13} /> Instant booking on
            </span>
          )}
          {ent && (
            <Link to="/portal/plans" className="inline-flex items-center h-7 px-2.5 rounded-full text-[11px] font-bold bg-brand-orange/10 text-brand-orange">
              {ent.plan.name}{ent.status === 'trial' ? ' trial' : ''}
            </Link>
          )}
        </div>
      </header>

      {notice && (
        <div role="status" className={`flex items-start gap-2 px-4 py-3 rounded-xl text-sm font-medium ${
          notice.type === 'error' ? 'bg-red-50 text-red-700' : 'bg-emerald-50 text-emerald-700'
        }`}>
          {notice.type === 'error' ? <AlertCircle size={16} className="mt-0.5 shrink-0" /> : <CheckCircle2 size={16} className="mt-0.5 shrink-0" />}
          {notice.text}
        </div>
      )}

      {/* Needs attention */}
      {attention.length > 0 && (
        <ul className="space-y-2" aria-label="Needs your attention">
          {attention.map((a) => (
            <li key={a.text} className={`flex flex-wrap items-center gap-3 rounded-xl border px-4 py-3 ${TONE[a.tone]}`}>
              <a.icon size={18} className="shrink-0" />
              <p className="flex-1 min-w-[200px] text-sm font-medium">{a.text}</p>
              <Link to={a.to} className="h-8 px-3.5 inline-flex items-center rounded-lg bg-brand-brown text-white text-xs font-bold shrink-0">{a.cta}</Link>
            </li>
          ))}
        </ul>
      )}

      {/* Key numbers */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-3">
        {tiles.map((t) => (
          <Link key={t.label} to={t.to} className="bg-white rounded-2xl border border-gray-100 p-4 hover:border-brand-orange/40 transition min-w-0">
            <div className="flex items-center justify-between gap-2">
              <p className="text-xs font-semibold text-gray-500 leading-snug">{t.label}</p>
              <t.icon size={16} className="text-brand-orange shrink-0" />
            </div>
            <p className="text-2xl font-bold text-brand-brown mt-2 tabular-nums truncate">{t.value}</p>
            <p className="text-[11px] text-gray-400 mt-0.5 truncate">{t.sub}</p>
          </Link>
        ))}
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-4 items-start">
        {/* Main column */}
        <div className="lg:col-span-2 space-y-4 min-w-0">
          <Card title="Requests waiting for you" action={pending.length > 0 && <MoreLink to="/portal/bookings">All bookings</MoreLink>}>
            {loadingBookings && bookings.length === 0 ? (
              <div className="flex justify-center py-8"><Loader2 className="animate-spin text-brand-orange" size={22} /></div>
            ) : pending.length === 0 ? (
              <div className="text-center py-6">
                <Inbox size={24} className="mx-auto text-gray-300" />
                <p className="text-sm font-semibold text-brand-brown mt-2">No requests waiting</p>
                <p className="text-xs text-gray-500 mt-1 max-w-sm mx-auto">
                  When a customer asks to book you, it appears here. Vendors who answer within a few hours win most of their requests.
                </p>
              </div>
            ) : (
              <ul className="divide-y divide-gray-100 -my-1">
                {pending.slice(0, 4).map((b) => {
                  const hoursLeft = b.expiresAt ? Math.round((new Date(b.expiresAt) - now) / 3600000) : null;
                  return (
                    <li key={b.id} className="py-3 flex flex-wrap items-center gap-3">
                      <div className="w-11 h-11 rounded-xl bg-brand-orange/10 text-brand-orange flex flex-col items-center justify-center shrink-0 leading-none">
                        <span className="text-[9px] font-bold uppercase">{b.date ? day(b.date).toLocaleDateString('en-IN', { month: 'short' }) : ''}</span>
                        <span className="text-sm font-bold">{b.date ? day(b.date).getDate() : '–'}</span>
                      </div>
                      <div className="min-w-0 flex-1 basis-40">
                        <p className="text-sm font-bold text-brand-brown truncate">{b.eventType} · {b.customerName}</p>
                        <p className="text-[11px] text-gray-500 flex flex-wrap gap-x-3 gap-y-0.5 mt-0.5">
                          {b.guestCount > 0 && <span className="inline-flex items-center gap-1"><Users size={11} /> {b.guestCount}</span>}
                          {b.budgetRaw > 0 && <span>{formatRupees(b.budgetRaw)}</span>}
                          {b.location && <span className="inline-flex items-center gap-1 truncate max-w-[140px]"><MapPin size={11} /> {b.location}</span>}
                        </p>
                        <p className="text-[11px] mt-0.5">
                          {b.requestsForDate > 1 && <span className="font-semibold text-amber-700">#{b.queuePosition} of {b.requestsForDate} for this date · </span>}
                          {hoursLeft !== null && (
                            <span className={hoursLeft <= 6 ? 'font-semibold text-red-600' : 'text-gray-400'}>
                              {hoursLeft <= 0 ? 'Expires within the hour' : `${hoursLeft}h left to answer`}
                            </span>
                          )}
                        </p>
                      </div>
                      <div className="flex gap-2 ml-auto">
                        <button type="button" disabled={!!busyId} onClick={() => respond(b.id, 'cancelled')}
                          className="h-9 px-3 rounded-lg border border-gray-200 text-xs font-semibold text-gray-600 disabled:opacity-50">
                          Decline
                        </button>
                        <button type="button" disabled={!!busyId} onClick={() => respond(b.id, 'confirmed')}
                          className="h-9 px-4 rounded-lg bg-brand-orange text-white text-xs font-bold inline-flex items-center gap-1.5 disabled:opacity-60">
                          {busyId === `${b.id}confirmed` ? <Loader2 size={13} className="animate-spin" /> : <Check size={13} />} Accept
                        </button>
                      </div>
                    </li>
                  );
                })}
              </ul>
            )}
          </Card>

          <Card title="Upcoming events" action={upcoming.length > 0 && <MoreLink to="/portal/bookings">Calendar</MoreLink>}>
            {upcoming.length === 0 ? (
              <p className="text-sm text-gray-500 py-2">
                No confirmed events yet. Took a booking over the phone?{' '}
                <Link to="/portal/bookings" className="font-semibold text-brand-orange">Add it to your calendar</Link> so the date is blocked.
              </p>
            ) : (
              <ul className="divide-y divide-gray-100 -my-1">
                {upcoming.slice(0, 5).map((b) => {
                  const n = daysUntil(b.date);
                  return (
                    <li key={b.id} className="py-2.5 flex items-center gap-3">
                      <span className={`w-16 shrink-0 text-center text-[11px] font-bold rounded-lg py-1 ${n <= 3 ? 'bg-red-50 text-red-700' : n <= 14 ? 'bg-amber-50 text-amber-700' : 'bg-gray-100 text-gray-600'}`}>
                        {n === 0 ? 'Today' : n === 1 ? 'Tomorrow' : `${n} days`}
                      </span>
                      <div className="min-w-0 flex-1">
                        <p className="text-sm font-semibold text-brand-brown truncate">{b.eventType} · {b.customerName}</p>
                        <p className="text-[11px] text-gray-500 truncate">
                          {fmtDay(b.date)}{b.slot !== 'full_day' ? ` · ${b.slot}` : ''}{b.guestCount ? ` · ${b.guestCount} guests` : ''}{b.location ? ` · ${b.location}` : ''}
                        </p>
                      </div>
                      {b.source === 'offline' && <span className="text-[10px] font-semibold text-gray-400">Offline</span>}
                    </li>
                  );
                })}
              </ul>
            )}
          </Card>

          <Card title="Earnings by month" action={<MoreLink to="/portal/analytics">Analytics</MoreLink>}>
            {hasRevenue ? (
              <div className="h-52 -ml-2">
                <ResponsiveContainer width="100%" height="100%">
                  <BarChart data={earnings} margin={{ top: 4, right: 4, left: 0, bottom: 0 }}>
                    <CartesianGrid vertical={false} stroke="#F3F4F6" />
                    <XAxis dataKey="month" tick={{ fontSize: 11, fill: '#9CA3AF' }} axisLine={false} tickLine={false} />
                    <YAxis tick={{ fontSize: 11, fill: '#9CA3AF' }} axisLine={false} tickLine={false} width={44}
                      tickFormatter={(v) => (v >= 100000 ? `${(v / 100000).toFixed(1)}L` : v >= 1000 ? `${Math.round(v / 1000)}k` : v)} />
                    <Tooltip cursor={{ fill: '#FDE3CF55' }} formatter={(v) => [formatRupees(v), 'Earned']}
                      contentStyle={{ borderRadius: 12, border: '1px solid #F3F4F6', fontSize: 12 }} />
                    <Bar dataKey="revenue" fill="#EC6426" radius={[6, 6, 0, 0]} maxBarSize={32} />
                  </BarChart>
                </ResponsiveContainer>
              </div>
            ) : (
              <div className="text-center py-8">
                <TrendingUp size={24} className="mx-auto text-gray-300" />
                <p className="text-xs text-gray-500 mt-2">Your monthly earnings appear here after your first completed event.</p>
              </div>
            )}
          </Card>
        </div>

        {/* Side column */}
        <div className="space-y-4 min-w-0">
          {ent && <LeadUsage entitlements={ent} compact />}

          {setupDone < setup.length && (
            <Card title="Get your first enquiries">
              <div className="flex items-center gap-3 mb-3">
                <div className="flex-1 h-2 bg-gray-100 rounded-full overflow-hidden">
                  <div className="h-full bg-brand-orange rounded-full transition-all" style={{ width: `${(setupDone / setup.length) * 100}%` }} />
                </div>
                <span className="text-xs font-bold text-brand-brown">{setupDone}/{setup.length}</span>
              </div>
              <ul className="space-y-0.5">
                {setup.map((s) => (
                  <li key={s.label}>
                    <Link to={s.to} className="flex items-center gap-2.5 py-1.5 px-1 -mx-1 rounded-lg hover:bg-gray-50 group">
                      {s.done
                        ? <span className="w-5 h-5 rounded-full bg-emerald-100 text-emerald-700 flex items-center justify-center shrink-0"><Check size={12} /></span>
                        : <Circle size={20} className="text-gray-300 shrink-0" />}
                      <span className={`text-xs flex-1 ${s.done ? 'text-gray-400 line-through' : 'font-semibold text-brand-brown'}`}>{s.label}</span>
                      {!s.done && s.hint && <span className="text-[10px] text-gray-400">{s.hint}</span>}
                      {!s.done && <ChevronRight size={14} className="text-gray-300 group-hover:text-brand-orange shrink-0" />}
                    </Link>
                  </li>
                ))}
              </ul>
            </Card>
          )}

          <Card title="How you are doing" action={<MoreLink to="/portal/analytics">More</MoreLink>}>
            <dl className="space-y-3 text-xs">
              {[
                [Star, 'Rating', rating > 0 ? `${rating.toFixed(1)} from ${vendor.total_reviews} review${vendor.total_reviews === 1 ? '' : 's'}` : 'No reviews yet'],
                [Clock, 'Average response time', analyticsOverview?.avgResponseTime ? formatMinutes(analyticsOverview.avgResponseTime) : 'Not enough data'],
                [Camera, 'Profile views (30 days)', analyticsOverview?.profileReach ?? 0],
                [TrendingUp, 'Views that became requests', `${analyticsOverview?.bookingRate ?? 0}%`],
                [Trophy, `Rank in ${vendor?.city?.split(',')[0] || 'your city'}`, leaderboard?.rank && leaderboard.total > 1 ? `#${leaderboard.rank} of ${leaderboard.total}` : 'Building'],
              ].map(([icon, label, value]) => ({ icon, label, value })).map((row) => (
                <div key={row.label} className="flex items-center justify-between gap-3">
                  <dt className="flex items-center gap-2 text-gray-500 min-w-0"><row.icon size={14} className="text-brand-orange shrink-0" /> <span className="truncate">{row.label}</span></dt>
                  <dd className="font-bold text-brand-brown text-right shrink-0">{row.value}</dd>
                </div>
              ))}
            </dl>
          </Card>
        </div>
      </div>
    </div>
  );
}
