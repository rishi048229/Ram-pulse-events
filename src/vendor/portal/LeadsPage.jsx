import React, { useCallback, useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import {
  Loader2, Lock, Unlock, Phone, Mail, MessageCircle, CalendarDays, Users, MapPin, IndianRupee,
  AlertCircle, CheckCircle2, Flag, Inbox,
} from 'lucide-react';
import api, { apiError, apiErrorCode } from '../../utils/api';
import { formatRupees } from '../../utils/formatCurrency';

const TABS = [
  { id: '', label: 'All' },
  { id: 'locked', label: 'Locked' },
  { id: 'unlocked', label: 'Unlocked' },
  { id: 'contacted', label: 'Contacted' },
  { id: 'quoted', label: 'Quoted' },
  { id: 'won', label: 'Won' },
  { id: 'lost', label: 'Lost' },
];

const STATUS_STYLE = {
  new: 'bg-brand-orange/10 text-brand-orange',
  unlocked: 'bg-sky-50 text-sky-700',
  contacted: 'bg-indigo-50 text-indigo-700',
  quoted: 'bg-amber-50 text-amber-700',
  won: 'bg-emerald-50 text-emerald-700',
  lost: 'bg-gray-100 text-gray-500',
};

const fmtDate = (d) =>
  (d ? new Date(`${String(d).slice(0, 10)}T00:00:00`).toLocaleDateString('en-IN', { day: 'numeric', month: 'short', year: 'numeric' }) : 'Date not decided');

const timeAgo = (iso) => {
  const mins = Math.max(1, Math.round((Date.now() - new Date(iso).getTime()) / 60000));
  if (mins < 60) return `${mins} min ago`;
  if (mins < 1440) return `${Math.round(mins / 60)} hr ago`;
  return `${Math.round(mins / 1440)} day${mins >= 2880 ? 's' : ''} ago`;
};

export function LeadUsage({ entitlements, compact = false }) {
  if (!entitlements) return null;
  const { leads, plan, status, daysLeft } = entitlements;
  const pct = leads.quota ? Math.min(100, Math.round((leads.used / leads.quota) * 100)) : 100;
  return (
    <div className={`bg-white rounded-2xl border border-gray-100 ${compact ? 'p-4' : 'p-5'}`}>
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div>
          <p className="text-xs font-semibold text-gray-500">
            {plan.name} plan{status === 'trial' ? ` · free trial, ${daysLeft} days left` : ''}
          </p>
          <p className="text-lg font-bold text-brand-brown mt-0.5">
            {leads.remaining} <span className="text-sm font-semibold text-gray-500">of {leads.quota} lead unlocks left this month</span>
          </p>
        </div>
        <Link to="/portal/plans" className="h-9 px-4 inline-flex items-center rounded-lg border border-brand-orange text-brand-orange text-xs font-bold hover:bg-brand-orange/5">
          {leads.remaining === 0 ? 'Get more leads' : 'View plans'}
        </Link>
      </div>
      <div className="h-2 bg-gray-100 rounded-full overflow-hidden mt-3" role="progressbar" aria-valuenow={leads.used} aria-valuemin={0} aria-valuemax={leads.quota} aria-label="Lead unlocks used this month">
        <div className={`h-full rounded-full ${pct >= 100 ? 'bg-red-500' : 'bg-brand-orange'}`} style={{ width: `${pct}%` }} />
      </div>
      <p className="text-[11px] text-gray-400 mt-2">
        {leads.receivedThisMonth} lead{leads.receivedThisMonth === 1 ? '' : 's'} received this month
        {leads.credits > 0 ? ` · ${leads.credits} extra lead credit${leads.credits === 1 ? '' : 's'}` : ''}
        {' · '}resets {new Date(leads.resetsAt).toLocaleDateString('en-IN', { day: 'numeric', month: 'short' })}
      </p>
    </div>
  );
}

export default function LeadsPage() {
  const [tab, setTab] = useState('');
  const [leads, setLeads] = useState([]);
  const [entitlements, setEntitlements] = useState(null);
  const [loading, setLoading] = useState(true);
  const [busyId, setBusyId] = useState(null);
  const [notice, setNotice] = useState(null);
  const [reporting, setReporting] = useState(null); // { id, reason }

  const load = useCallback(async () => {
    try {
      const { data } = await api.get('/leads', { params: tab ? { status: tab } : {} });
      setLeads(data.leads);
      setEntitlements(data.entitlements);
    } catch (err) {
      setNotice({ type: 'error', text: apiError(err, 'Could not load leads.') });
    } finally {
      setLoading(false);
    }
  }, [tab]);

  useEffect(() => { setLoading(true); load(); }, [load]);

  const replace = (lead) => setLeads((list) => list.map((l) => (l.id === lead.id ? lead : l)));

  const unlock = async (id) => {
    setBusyId(id);
    setNotice(null);
    try {
      const { data } = await api.post(`/leads/${id}/unlock`);
      replace(data.lead);
      setEntitlements(data.entitlements);
    } catch (err) {
      setNotice({
        type: 'error',
        text: apiError(err, 'Could not unlock this lead.'),
        upgrade: apiErrorCode(err) === 'LEAD_QUOTA_EXHAUSTED',
      });
      window.scrollTo({ top: 0, behavior: 'smooth' });
    } finally {
      setBusyId(null);
    }
  };

  const setStatus = async (id, status) => {
    setBusyId(id);
    try {
      const { data } = await api.patch(`/leads/${id}/status`, { status });
      replace(data.lead);
    } catch (err) {
      setNotice({ type: 'error', text: apiError(err, 'Could not update this lead.') });
    } finally {
      setBusyId(null);
    }
  };

  const submitReport = async () => {
    setBusyId(reporting.id);
    try {
      const { data } = await api.post(`/leads/${reporting.id}/refund`, { reason: reporting.reason });
      replace(data.lead);
      setReporting(null);
      setNotice({ type: 'success', text: 'Thanks — we will check this lead and return your unlock if it was not genuine.' });
    } catch (err) {
      setNotice({ type: 'error', text: apiError(err, 'Could not report this lead.') });
    } finally {
      setBusyId(null);
    }
  };

  return (
    <div className="max-w-4xl mx-auto pb-8 space-y-5">
      <header>
        <h1 className="text-xl font-bold text-brand-brown">Leads</h1>
        <p className="text-sm text-gray-500 mt-1">
          Every enquiry and booking request sent to you. Leads are yours alone — we never share them with other vendors.
        </p>
      </header>

      <LeadUsage entitlements={entitlements} />

      {notice && (
        <div role="status" className={`flex flex-wrap items-center gap-2 px-4 py-3 rounded-xl text-sm font-medium ${
          notice.type === 'error' ? 'bg-red-50 text-red-700' : 'bg-emerald-50 text-emerald-700'
        }`}>
          {notice.type === 'error' ? <AlertCircle size={16} /> : <CheckCircle2 size={16} />}
          <span className="flex-1 min-w-[200px]">{notice.text}</span>
          {notice.upgrade && (
            <Link to="/portal/plans" className="h-8 px-3 inline-flex items-center rounded-lg bg-red-600 text-white text-xs font-bold">Upgrade or buy credits</Link>
          )}
        </div>
      )}

      <div className="flex gap-1.5 overflow-x-auto pb-1" role="tablist" aria-label="Filter leads">
        {TABS.map((t) => (
          <button
            key={t.id || 'all'} type="button" role="tab" aria-selected={tab === t.id}
            onClick={() => setTab(t.id)}
            className={`px-3.5 h-8 rounded-full text-xs font-semibold whitespace-nowrap transition ${
              tab === t.id ? 'bg-brand-brown text-white' : 'bg-white border border-gray-200 text-gray-600 hover:border-gray-300'
            }`}
          >
            {t.label}
          </button>
        ))}
      </div>

      {loading ? (
        <div className="flex items-center justify-center h-40"><Loader2 className="animate-spin text-brand-orange" size={26} /></div>
      ) : leads.length === 0 ? (
        <div className="bg-white rounded-2xl border border-gray-100 p-10 text-center">
          <Inbox size={28} className="mx-auto text-gray-300" />
          <p className="text-sm font-semibold text-brand-brown mt-3">No leads here yet</p>
          <p className="text-xs text-gray-500 mt-1 max-w-sm mx-auto">
            Vendors with complete listings, prices and 10+ photos get the most enquiries.
          </p>
          <Link to="/portal/listing" className="inline-flex mt-4 h-9 px-4 items-center rounded-lg bg-brand-orange text-white text-xs font-bold">Complete my listing</Link>
        </div>
      ) : (
        <ul className="space-y-3">
          {leads.map((lead) => (
            <li key={lead.id} className="bg-white rounded-2xl border border-gray-100 p-4 sm:p-5">
              <div className="flex flex-wrap items-start justify-between gap-2">
                <div className="min-w-0">
                  <div className="flex flex-wrap items-center gap-2">
                    <h2 className="text-sm font-bold text-brand-brown">{lead.event_type || 'Event'} · {lead.customer_name}</h2>
                    <span className={`px-2 py-0.5 rounded-full text-[10px] font-bold uppercase tracking-wide ${STATUS_STYLE[lead.status] || STATUS_STYLE.new}`}>
                      {lead.status}
                    </span>
                    {lead.source === 'booking_request' && (
                      <span className="px-2 py-0.5 rounded-full text-[10px] font-bold bg-violet-50 text-violet-700">Booking request</span>
                    )}
                  </div>
                  <p className="text-[11px] text-gray-400 mt-0.5">Received {timeAgo(lead.created_at)}</p>
                </div>
              </div>

              <dl className="grid grid-cols-2 sm:grid-cols-4 gap-3 mt-3 text-xs">
                <div className="flex items-center gap-1.5 text-gray-600"><CalendarDays size={14} className="text-brand-orange shrink-0" /><dd>{fmtDate(lead.event_date)}</dd></div>
                <div className="flex items-center gap-1.5 text-gray-600"><Users size={14} className="text-brand-orange shrink-0" /><dd>{lead.guest_count ? `${lead.guest_count} guests` : 'Guests not given'}</dd></div>
                <div className="flex items-center gap-1.5 text-gray-600"><IndianRupee size={14} className="text-brand-orange shrink-0" /><dd>{lead.budget ? formatRupees(Number(lead.budget)) : 'Budget not given'}</dd></div>
                <div className="flex items-center gap-1.5 text-gray-600 min-w-0"><MapPin size={14} className="text-brand-orange shrink-0" /><dd className="truncate">{lead.location || 'Location not given'}</dd></div>
              </dl>

              {lead.message && <p className="mt-3 text-xs text-gray-600 bg-gray-50 rounded-lg px-3 py-2 leading-relaxed">“{lead.message}”</p>}

              {!lead.unlocked ? (
                <div className="mt-4 flex flex-wrap items-center justify-between gap-3 rounded-xl bg-brand-orange/5 border border-brand-orange/15 px-4 py-3">
                  <p className="flex items-center gap-2 text-xs text-brand-brown font-medium">
                    <Lock size={14} className="text-brand-orange" />
                    Unlock to see the customer's name, phone and email and to reply.
                  </p>
                  <button
                    type="button" onClick={() => unlock(lead.id)} disabled={busyId === lead.id}
                    className="inline-flex items-center gap-1.5 h-9 px-4 rounded-lg bg-brand-orange text-white text-xs font-bold disabled:opacity-60"
                  >
                    {busyId === lead.id ? <Loader2 size={14} className="animate-spin" /> : <Unlock size={14} />}
                    Unlock lead
                  </button>
                </div>
              ) : (
                <div className="mt-4 space-y-3">
                  <div className="flex flex-wrap gap-2">
                    {lead.customer_phone && (
                      <>
                        <a href={`tel:${lead.customer_phone}`} className="inline-flex items-center gap-1.5 h-9 px-3 rounded-lg bg-emerald-600 text-white text-xs font-bold">
                          <Phone size={14} /> {lead.customer_phone}
                        </a>
                        <a
                          href={`https://wa.me/91${String(lead.customer_phone).replace(/\D/g, '').slice(-10)}`}
                          target="_blank" rel="noreferrer"
                          className="inline-flex items-center gap-1.5 h-9 px-3 rounded-lg border border-emerald-600 text-emerald-700 text-xs font-bold"
                        >
                          <MessageCircle size={14} /> WhatsApp
                        </a>
                      </>
                    )}
                    {lead.customer_email && (
                      <a href={`mailto:${lead.customer_email}`} className="inline-flex items-center gap-1.5 h-9 px-3 rounded-lg border border-gray-200 text-gray-700 text-xs font-bold">
                        <Mail size={14} /> {lead.customer_email}
                      </a>
                    )}
                  </div>
                  <div className="flex flex-wrap items-center gap-2">
                    <label htmlFor={`st-${lead.id}`} className="text-[11px] font-semibold text-gray-500">Progress</label>
                    <select
                      id={`st-${lead.id}`}
                      value={['contacted', 'quoted', 'won', 'lost'].includes(lead.status) ? lead.status : ''}
                      onChange={(e) => e.target.value && setStatus(lead.id, e.target.value)}
                      disabled={busyId === lead.id}
                      className="h-8 px-2 rounded-lg border border-gray-200 text-xs font-semibold text-brand-brown bg-white"
                    >
                      <option value="">Not contacted yet</option>
                      <option value="contacted">Contacted</option>
                      <option value="quoted">Quote sent</option>
                      <option value="won">Won the booking</option>
                      <option value="lost">Lost</option>
                    </select>
                    {lead.refund_status ? (
                      <span className="text-[11px] font-semibold text-gray-500">
                        {lead.refund_status === 'requested' && 'Reported — under review'}
                        {lead.refund_status === 'refunded' && 'Unlock returned to you'}
                        {lead.refund_status === 'rejected' && 'Report reviewed — lead was genuine'}
                      </span>
                    ) : lead.status !== 'won' && (
                      <button type="button" onClick={() => setReporting({ id: lead.id, reason: '' })} className="inline-flex items-center gap-1 text-[11px] font-semibold text-gray-400 hover:text-red-600 ml-auto">
                        <Flag size={12} /> Report a bad lead
                      </button>
                    )}
                  </div>
                  {reporting?.id === lead.id && (
                    <div className="rounded-xl border border-gray-200 p-3 space-y-2">
                      <label htmlFor={`rp-${lead.id}`} className="block text-xs font-semibold text-gray-600">
                        What was wrong? (wrong number, not planning an event, spam…)
                      </label>
                      <textarea
                        id={`rp-${lead.id}`} rows={2} value={reporting.reason}
                        onChange={(e) => setReporting({ id: lead.id, reason: e.target.value })}
                        className="w-full rounded-lg border border-gray-200 px-3 py-2 text-sm focus:outline-none focus:border-brand-orange"
                      />
                      <div className="flex gap-2 justify-end">
                        <button type="button" onClick={() => setReporting(null)} className="h-8 px-3 rounded-lg text-xs font-semibold text-gray-500">Cancel</button>
                        <button
                          type="button" onClick={submitReport}
                          disabled={reporting.reason.trim().length < 10 || busyId === lead.id}
                          className="h-8 px-3 rounded-lg bg-brand-brown text-white text-xs font-bold disabled:opacity-50"
                        >
                          Send report
                        </button>
                      </div>
                    </div>
                  )}
                </div>
              )}
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}
