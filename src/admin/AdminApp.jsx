import React, { useCallback, useEffect, useState } from 'react';
import axios from 'axios';
import {
  Loader2, ShieldCheck, LayoutDashboard, Store, Star, Flag, LogOut, Search, X, ExternalLink,
  CheckCircle2, XCircle, AlertCircle, RefreshCcw,
} from 'lucide-react';
import { API_BASE } from '../utils/api';

/**
 * Platform admin console: vendor verification, review moderation, bad-lead reports.
 * Uses its own token (`admin_token`) so an admin can stay signed in to a vendor account
 * in the same browser without the two sessions clashing.
 */
const TOKEN_KEY = 'admin_token';
const admin = axios.create({ baseURL: API_BASE });
admin.interceptors.request.use((config) => {
  const token = localStorage.getItem(TOKEN_KEY);
  if (token) config.headers.Authorization = `Bearer ${token}`;
  return config;
});
const errText = (err, fallback) => {
  const e = err?.response?.data?.error;
  return (typeof e === 'object' ? e?.message : e) || (err?.request ? 'Cannot reach the server.' : fallback);
};

const fmtDate = (iso) => (iso ? new Date(iso).toLocaleDateString('en-IN', { day: 'numeric', month: 'short', year: 'numeric' }) : '—');
const rupees = (n) => `₹${Number(n || 0).toLocaleString('en-IN')}`;

const FLAG_TEXT = {
  same_network_as_vendor: 'Sent from the same network as the vendor',
  shared_contact_with_vendor: 'Customer shares a phone or email with the vendor',
  new_account: 'Account was created within a day of the booking',
  fast_turnaround: 'Booking was completed within a day of being made',
  duplicate_text: 'Same text as another review',
  review_burst: 'Vendor received many reviews in 24 hours',
};

const STATUS_PILL = {
  pending: 'bg-amber-50 text-amber-700',
  verified: 'bg-emerald-50 text-emerald-700',
  rejected: 'bg-red-50 text-red-700',
  unsubmitted: 'bg-gray-100 text-gray-500',
};

function Notice({ notice }) {
  if (!notice) return null;
  const error = notice.type === 'error';
  return (
    <div role="status" className={`flex items-start gap-2 px-4 py-3 rounded-xl text-sm font-medium ${error ? 'bg-red-50 text-red-700' : 'bg-emerald-50 text-emerald-700'}`}>
      {error ? <AlertCircle size={16} className="mt-0.5 shrink-0" /> : <CheckCircle2 size={16} className="mt-0.5 shrink-0" />}
      {notice.text}
    </div>
  );
}

function Empty({ text }) {
  return <div className="bg-white rounded-2xl border border-gray-100 p-10 text-center text-sm text-gray-500">{text}</div>;
}

const Spinner = () => (
  <div className="flex items-center justify-center h-40"><Loader2 className="animate-spin text-brand-orange" size={26} /></div>
);

// ------------------------------------------------------------------ login
function Login({ onDone }) {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState('');

  const submit = async (e) => {
    e.preventDefault();
    setBusy(true);
    setError('');
    try {
      const { data } = await admin.post('/auth/login', { email, password });
      if (data.user?.role !== 'admin') {
        setError('This account does not have admin access.');
        return;
      }
      localStorage.setItem(TOKEN_KEY, data.token);
      onDone(data.user);
    } catch (err) {
      setError(errText(err, 'Sign in failed.'));
    } finally {
      setBusy(false);
    }
  };

  const input = 'w-full h-11 px-3.5 rounded-xl border border-gray-200 text-sm focus:outline-none focus:border-brand-orange focus:ring-2 focus:ring-brand-orange/15';
  return (
    <div className="min-h-screen bg-[#FAFAFA] flex items-center justify-center p-4">
      <form onSubmit={submit} className="w-full max-w-sm bg-white rounded-2xl border border-gray-100 p-6 space-y-4">
        <div className="flex items-center gap-2.5">
          <div className="w-9 h-9 rounded-xl bg-brand-brown text-white flex items-center justify-center"><ShieldCheck size={18} /></div>
          <div>
            <h1 className="text-base font-bold text-brand-brown leading-tight">Infiesta Admin</h1>
            <p className="text-xs text-gray-500">Staff sign-in</p>
          </div>
        </div>
        {error && <p role="alert" className="text-sm text-red-700 bg-red-50 rounded-xl px-3 py-2">{error}</p>}
        <div>
          <label htmlFor="ad-email" className="block text-xs font-semibold text-gray-600 mb-1.5">Email</label>
          <input id="ad-email" type="email" required autoComplete="username" className={input} value={email} onChange={(e) => setEmail(e.target.value)} />
        </div>
        <div>
          <label htmlFor="ad-pass" className="block text-xs font-semibold text-gray-600 mb-1.5">Password</label>
          <input id="ad-pass" type="password" required autoComplete="current-password" className={input} value={password} onChange={(e) => setPassword(e.target.value)} />
        </div>
        <button type="submit" disabled={busy} className="w-full h-11 rounded-xl bg-brand-brown text-white text-sm font-bold inline-flex items-center justify-center gap-2 disabled:opacity-60">
          {busy && <Loader2 size={16} className="animate-spin" />} Sign in
        </button>
      </form>
    </div>
  );
}

// ------------------------------------------------------------------ overview
function Overview({ onJump }) {
  const [stats, setStats] = useState(null);
  const [error, setError] = useState('');
  useEffect(() => {
    admin.get('/admin/stats').then(({ data }) => setStats(data)).catch((err) => setError(errText(err, 'Could not load stats.')));
  }, []);
  if (error) return <Notice notice={{ type: 'error', text: error }} />;
  if (!stats) return <Spinner />;

  const queues = [
    { label: 'Vendors waiting for verification', value: stats.vendors_pending, tab: 'vendors' },
    { label: 'Reviews to check', value: stats.reviews_queue, tab: 'reviews' },
    { label: 'Bad-lead reports', value: stats.refunds_queue, tab: 'refunds' },
  ];
  const tiles = [
    ['Vendors signed up', stats.vendors_total, `${stats.vendors_new_7d} in the last 7 days`],
    ['Finished onboarding', stats.vendors_onboarded, `${stats.listings_complete} with complete listings`],
    ['Verified vendors', stats.vendors_verified, ''],
    ['Paying vendors', stats.paying_vendors, `${rupees(stats.revenue_30d)} collected in 30 days`],
    ['Customers', stats.customers_total, ''],
    ['Leads (30 days)', stats.leads_30d, `${stats.leads_unlocked_30d} unlocked by vendors`],
    ['Booking requests (30 days)', stats.bookings_30d, `${stats.bookings_confirmed_30d} confirmed`],
  ];
  return (
    <div className="space-y-5">
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
        {queues.map((q) => (
          <button key={q.label} type="button" onClick={() => onJump(q.tab)}
            className={`text-left p-4 rounded-2xl border-2 transition ${q.value > 0 ? 'border-brand-orange bg-brand-orange/5' : 'border-gray-100 bg-white'}`}>
            <p className="text-2xl font-bold text-brand-brown">{q.value}</p>
            <p className="text-xs font-semibold text-gray-600 mt-0.5">{q.label}</p>
          </button>
        ))}
      </div>
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-3">
        {tiles.map(([label, value, sub]) => (
          <div key={label} className="bg-white rounded-2xl border border-gray-100 p-4">
            <p className="text-xs font-semibold text-gray-500">{label}</p>
            <p className="text-xl font-bold text-brand-brown mt-1">{value}</p>
            {sub && <p className="text-[11px] text-gray-400 mt-0.5">{sub}</p>}
          </div>
        ))}
      </div>
      <div className="bg-white rounded-2xl border border-gray-100 p-5">
        <h2 className="text-sm font-bold text-brand-brown mb-3">Vendors by category</h2>
        <ul className="space-y-2">
          {stats.by_category.map((c) => (
            <li key={c.category} className="flex items-center gap-3 text-xs">
              <span className="w-44 shrink-0 truncate text-gray-600">{c.category}</span>
              <span className="flex-1 h-2 bg-gray-100 rounded-full overflow-hidden">
                <span className="block h-full bg-brand-orange rounded-full" style={{ width: `${Math.max(3, (c.count / Math.max(1, stats.vendors_total)) * 100)}%` }} />
              </span>
              <span className="w-8 text-right font-bold text-brand-brown">{c.count}</span>
            </li>
          ))}
        </ul>
      </div>
    </div>
  );
}

// ------------------------------------------------------------------ vendors
function VendorDetail({ id, onClose, onChanged }) {
  const [data, setData] = useState(null);
  const [note, setNote] = useState('');
  const [busy, setBusy] = useState('');
  const [notice, setNotice] = useState(null);

  const load = useCallback(() => {
    admin.get(`/admin/vendors/${id}`).then((res) => setData(res.data))
      .catch((err) => setNotice({ type: 'error', text: errText(err, 'Could not load vendor.') }));
  }, [id]);
  useEffect(() => { load(); }, [load]);

  const decide = async (action) => {
    setBusy(action);
    setNotice(null);
    try {
      await admin.patch(`/admin/vendors/${id}/verification`, { action, note });
      setNote('');
      setNotice({ type: 'success', text: action === 'approve' ? 'Vendor verified. They have been notified.' : 'Sent back to the vendor with your note.' });
      load();
      onChanged();
    } catch (err) {
      setNotice({ type: 'error', text: errText(err, 'Could not save the decision.') });
    } finally {
      setBusy('');
    }
  };

  const v = data?.vendor;
  const docs = v ? [
    ['Aadhaar', v.aadhaar_url, v.aadhaar_number],
    ['PAN', v.pan_card_url, v.pan_number],
    ['Business proof', v.business_proof_url],
    ['Business photo', v.business_photo_url],
    ['Selfie', v.selfie_url],
    ['ITR', v.itr_url],
  ] : [];
  const details = v?.category_details ? Object.entries(v.category_details) : [];

  return (
    <div className="fixed inset-0 z-50 flex justify-end" role="dialog" aria-modal="true" aria-label="Vendor details">
      <button type="button" aria-label="Close" className="absolute inset-0 bg-black/40" onClick={onClose} />
      <div className="relative w-full max-w-xl h-full bg-[#FAFAFA] overflow-y-auto shadow-2xl">
        <div className="sticky top-0 z-10 bg-white border-b border-gray-100 px-5 h-14 flex items-center justify-between">
          <h2 className="text-sm font-bold text-brand-brown truncate">{v?.business_name || 'Vendor'}</h2>
          <button type="button" onClick={onClose} aria-label="Close" className="w-9 h-9 rounded-lg hover:bg-gray-100 flex items-center justify-center"><X size={18} /></button>
        </div>
        {!v ? (notice ? <div className="p-5"><Notice notice={notice} /></div> : <Spinner />) : (
          <div className="p-5 space-y-4">
            <Notice notice={notice} />
            <section className="bg-white rounded-2xl border border-gray-100 p-4">
              <div className="flex flex-wrap items-center gap-2 mb-3">
                <span className={`px-2.5 py-1 rounded-full text-[11px] font-bold capitalize ${STATUS_PILL[v.verification_status]}`}>{v.verification_status}</span>
                {!v.onboarding_completed && <span className="px-2.5 py-1 rounded-full text-[11px] font-bold bg-gray-100 text-gray-500">Onboarding not finished</span>}
                {v.listing_complete && <span className="px-2.5 py-1 rounded-full text-[11px] font-bold bg-sky-50 text-sky-700">Listing complete</span>}
              </div>
              <dl className="grid grid-cols-2 gap-x-4 gap-y-2.5 text-xs">
                {[
                  ['Owner', v.owner_name], ['Category', v.category], ['Email', v.email], ['Phone', v.phone],
                  ['City', v.city], ['Business type', v.business_type], ['Experience', `${v.experience || 0} years`],
                  ['GSTIN', v.gstin], ['Joined', fmtDate(v.account_created_at)], ['Documents sent', fmtDate(v.verification_submitted_at)],
                  ['Portfolio items', data.media_count], ['Profile complete', `${v.profile_completed_percentage || 0}%`],
                ].map(([k, val]) => (
                  <div key={k} className="min-w-0">
                    <dt className="text-gray-400">{k}</dt>
                    <dd className="font-semibold text-brand-brown break-words">{val || '—'}</dd>
                  </div>
                ))}
              </dl>
              {v.description && <p className="mt-3 text-xs text-gray-600 leading-relaxed">{v.description}</p>}
            </section>

            <section className="bg-white rounded-2xl border border-gray-100 p-4">
              <h3 className="text-xs font-bold text-brand-brown mb-3">Documents</h3>
              <ul className="space-y-2">
                {docs.map(([label, url, number]) => (
                  <li key={label} className="flex items-center justify-between gap-3 text-xs">
                    <span className="text-gray-600">{label}{number ? <span className="text-gray-400"> · {number}</span> : null}</span>
                    {url ? (
                      <a href={url} target="_blank" rel="noreferrer" className="inline-flex items-center gap-1 font-bold text-brand-orange">
                        Open <ExternalLink size={12} />
                      </a>
                    ) : <span className="text-gray-300">Not uploaded</span>}
                  </li>
                ))}
              </ul>
              {data.bank && (
                <p className="mt-3 pt-3 border-t border-gray-100 text-xs text-gray-600">
                  Bank: {data.bank.account_holder_name || '—'} · {data.bank.bank_name || '—'} · ••••{data.bank.account_last4 || '—'} · {data.bank.ifsc_code || '—'}
                </p>
              )}
            </section>

            {details.length > 0 && (
              <section className="bg-white rounded-2xl border border-gray-100 p-4">
                <h3 className="text-xs font-bold text-brand-brown mb-3">Listing details</h3>
                <dl className="grid grid-cols-2 gap-x-4 gap-y-2 text-xs">
                  {details.map(([k, val]) => (
                    <div key={k} className="min-w-0">
                      <dt className="text-gray-400 capitalize">{k.replace(/_/g, ' ')}</dt>
                      <dd className="font-semibold text-brand-brown break-words">{Array.isArray(val) ? val.join(', ') : String(val)}</dd>
                    </div>
                  ))}
                </dl>
              </section>
            )}

            <section className="bg-white rounded-2xl border border-gray-100 p-4">
              <h3 className="text-xs font-bold text-brand-brown mb-2">Decision</h3>
              <label htmlFor="ad-note" className="block text-[11px] text-gray-500 mb-1.5">
                Note to the vendor (required when sending back — say exactly what to fix)
              </label>
              <textarea id="ad-note" rows={3} value={note} onChange={(e) => setNote(e.target.value)}
                className="w-full rounded-xl border border-gray-200 px-3 py-2 text-sm focus:outline-none focus:border-brand-orange"
                placeholder="e.g. The PAN photo is blurred. Please upload a clear photo of the full card." />
              <div className="flex gap-2 mt-3">
                <button type="button" onClick={() => decide('approve')} disabled={!!busy || v.verification_status === 'verified'}
                  className="flex-1 h-10 rounded-xl bg-emerald-600 text-white text-sm font-bold inline-flex items-center justify-center gap-2 disabled:opacity-50">
                  {busy === 'approve' ? <Loader2 size={15} className="animate-spin" /> : <CheckCircle2 size={15} />} Verify vendor
                </button>
                <button type="button" onClick={() => decide('reject')} disabled={!!busy || note.trim().length < 10}
                  className="flex-1 h-10 rounded-xl border border-red-300 text-red-700 text-sm font-bold inline-flex items-center justify-center gap-2 disabled:opacity-50">
                  {busy === 'reject' ? <Loader2 size={15} className="animate-spin" /> : <XCircle size={15} />} Send back
                </button>
              </div>
              {data.history.length > 0 && (
                <ul className="mt-4 pt-3 border-t border-gray-100 space-y-1.5">
                  {data.history.map((hst, i) => (
                    <li key={i} className="text-[11px] text-gray-500">
                      {fmtDate(hst.created_at)} · {hst.admin_name} · {hst.action.replace(/_/g, ' ')}{hst.note ? ` — ${hst.note}` : ''}
                    </li>
                  ))}
                </ul>
              )}
            </section>
          </div>
        )}
      </div>
    </div>
  );
}

function Vendors() {
  const [status, setStatus] = useState('pending');
  const [q, setQ] = useState('');
  const [rows, setRows] = useState(null);
  const [total, setTotal] = useState(0);
  const [error, setError] = useState('');
  const [openId, setOpenId] = useState(null);

  const load = useCallback(() => {
    setError('');
    admin.get('/admin/vendors', { params: { status, q: q.trim() || undefined } })
      .then(({ data }) => { setRows(data.vendors); setTotal(data.total); })
      .catch((err) => { setRows([]); setError(errText(err, 'Could not load vendors.')); });
  }, [status, q]);

  useEffect(() => {
    const t = setTimeout(load, 250);
    return () => clearTimeout(t);
  }, [load]);

  return (
    <div className="space-y-4">
      <div className="flex flex-wrap items-center gap-2">
        <div className="flex gap-1.5 overflow-x-auto" role="tablist" aria-label="Verification status">
          {[['pending', 'Waiting'], ['verified', 'Verified'], ['rejected', 'Sent back'], ['unsubmitted', 'No documents'], ['all', 'All']].map(([id, label]) => (
            <button key={id} type="button" role="tab" aria-selected={status === id} onClick={() => { setRows(null); setStatus(id); }}
              className={`h-8 px-3.5 rounded-full text-xs font-semibold whitespace-nowrap ${status === id ? 'bg-brand-brown text-white' : 'bg-white border border-gray-200 text-gray-600'}`}>
              {label}
            </button>
          ))}
        </div>
        <div className="relative ml-auto w-full sm:w-64">
          <Search size={15} className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400" />
          <input value={q} onChange={(e) => setQ(e.target.value)} placeholder="Name, email, phone or city" aria-label="Search vendors"
            className="w-full h-9 pl-9 pr-3 rounded-lg border border-gray-200 text-sm focus:outline-none focus:border-brand-orange" />
        </div>
      </div>
      {error && <Notice notice={{ type: 'error', text: error }} />}
      {rows === null ? <Spinner /> : rows.length === 0 ? <Empty text="No vendors here." /> : (
        <>
          <p className="text-xs text-gray-500">{total} vendor{total === 1 ? '' : 's'}</p>
          <ul className="space-y-2">
            {rows.map((v) => (
              <li key={v.id}>
                <button type="button" onClick={() => setOpenId(v.id)}
                  className="w-full text-left bg-white rounded-2xl border border-gray-100 p-4 hover:border-brand-orange/40 transition flex flex-wrap items-center gap-x-4 gap-y-2">
                  <div className="min-w-0 flex-1 basis-56">
                    <p className="text-sm font-bold text-brand-brown truncate">{v.business_name}</p>
                    <p className="text-xs text-gray-500 truncate">{v.category || 'No category'} · {v.city || 'No city'} · {v.owner_name}</p>
                  </div>
                  <p className="text-xs text-gray-500">{v.documents_count} of 4 documents</p>
                  <p className="text-xs text-gray-500">{v.verification_submitted_at ? `Sent ${fmtDate(v.verification_submitted_at)}` : `Joined ${fmtDate(v.created_at)}`}</p>
                  <span className={`px-2.5 py-1 rounded-full text-[11px] font-bold capitalize ${STATUS_PILL[v.verification_status]}`}>{v.verification_status}</span>
                </button>
              </li>
            ))}
          </ul>
        </>
      )}
      {openId && <VendorDetail id={openId} onClose={() => setOpenId(null)} onChanged={load} />}
    </div>
  );
}

// ------------------------------------------------------------------ reviews
function Reviews() {
  const [rows, setRows] = useState(null);
  const [busy, setBusy] = useState('');
  const [notice, setNotice] = useState(null);

  const load = useCallback(() => {
    admin.get('/admin/reviews').then(({ data }) => setRows(data.reviews))
      .catch((err) => { setRows([]); setNotice({ type: 'error', text: errText(err, 'Could not load reviews.') }); });
  }, []);
  useEffect(() => { load(); }, [load]);

  const decide = async (id, status) => {
    setBusy(id + status);
    try {
      await admin.patch(`/admin/reviews/${id}`, { status });
      setRows((list) => list.filter((r) => r.id !== id));
      setNotice({ type: 'success', text: status === 'published' ? 'Review published.' : 'Review removed. It no longer counts toward the rating.' });
    } catch (err) {
      setNotice({ type: 'error', text: errText(err, 'Could not update the review.') });
    } finally {
      setBusy('');
    }
  };

  if (rows === null) return <Spinner />;
  return (
    <div className="space-y-3">
      <Notice notice={notice} />
      {rows.length === 0 ? <Empty text="No reviews are waiting. Reviews held by the fraud checks or reported by vendors appear here." /> : rows.map((r) => (
        <article key={r.id} className="bg-white rounded-2xl border border-gray-100 p-4 space-y-3">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <p className="text-sm font-bold text-brand-brown">{r.business_name}</p>
            <span className={`px-2.5 py-1 rounded-full text-[11px] font-bold ${r.status === 'under_review' ? 'bg-amber-50 text-amber-700' : 'bg-violet-50 text-violet-700'}`}>
              {r.status === 'under_review' ? 'Held by fraud checks' : 'Reported by vendor'}
            </span>
          </div>
          <p className="text-sm text-gray-700">
            <span className="font-bold text-brand-orange">{'★'.repeat(r.rating)}<span className="text-gray-200">{'★'.repeat(5 - r.rating)}</span></span>
            {r.comment ? ` “${r.comment}”` : ' (no written comment)'}
          </p>
          <dl className="grid grid-cols-2 sm:grid-cols-4 gap-2 text-[11px]">
            <div><dt className="text-gray-400">Customer</dt><dd className="font-semibold text-gray-700 break-words">{r.customer_name} · {r.customer_email}</dd></div>
            <div><dt className="text-gray-400">Account since</dt><dd className="font-semibold text-gray-700">{fmtDate(r.customer_since)}</dd></div>
            <div><dt className="text-gray-400">Booking</dt><dd className="font-semibold text-gray-700">{r.event_type} · {fmtDate(r.event_date)} · {rupees(r.total_price)}</dd></div>
            <div><dt className="text-gray-400">Booked / completed</dt><dd className="font-semibold text-gray-700">{fmtDate(r.booked_at)} / {fmtDate(r.completed_at)}</dd></div>
          </dl>
          {r.flags?.length > 0 && (
            <ul className="text-xs text-amber-800 bg-amber-50 rounded-xl px-3 py-2 list-disc pl-6 space-y-0.5">
              {r.flags.map((f) => <li key={f}>{FLAG_TEXT[f] || f}</li>)}
            </ul>
          )}
          {r.report_reason && <p className="text-xs text-violet-800 bg-violet-50 rounded-xl px-3 py-2">Vendor says: {r.report_reason}</p>}
          <div className="flex gap-2">
            <button type="button" disabled={!!busy} onClick={() => decide(r.id, 'published')}
              className="h-9 px-4 rounded-lg bg-emerald-600 text-white text-xs font-bold inline-flex items-center gap-1.5 disabled:opacity-50">
              {busy === `${r.id}published` && <Loader2 size={13} className="animate-spin" />} Genuine — keep published
            </button>
            <button type="button" disabled={!!busy} onClick={() => decide(r.id, 'rejected')}
              className="h-9 px-4 rounded-lg border border-red-300 text-red-700 text-xs font-bold inline-flex items-center gap-1.5 disabled:opacity-50">
              {busy === `${r.id}rejected` && <Loader2 size={13} className="animate-spin" />} Fake — remove
            </button>
          </div>
        </article>
      ))}
    </div>
  );
}

// ------------------------------------------------------------------ lead reports
function Refunds() {
  const [rows, setRows] = useState(null);
  const [busy, setBusy] = useState('');
  const [notice, setNotice] = useState(null);

  useEffect(() => {
    admin.get('/admin/refunds').then(({ data }) => setRows(data.refunds))
      .catch((err) => { setRows([]); setNotice({ type: 'error', text: errText(err, 'Could not load reports.') }); });
  }, []);

  const decide = async (id, approve) => {
    setBusy(id + approve);
    try {
      await admin.patch(`/admin/refunds/${id}`, { approve });
      setRows((list) => list.filter((r) => r.id !== id));
      setNotice({ type: 'success', text: approve ? 'One lead credit returned to the vendor.' : 'Report closed without a refund.' });
    } catch (err) {
      setNotice({ type: 'error', text: errText(err, 'Could not save the decision.') });
    } finally {
      setBusy('');
    }
  };

  if (rows === null) return <Spinner />;
  return (
    <div className="space-y-3">
      <Notice notice={notice} />
      {rows.length === 0 ? <Empty text="No bad-lead reports are waiting." /> : rows.map((r) => (
        <article key={r.id} className="bg-white rounded-2xl border border-gray-100 p-4 space-y-3">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <p className="text-sm font-bold text-brand-brown">{r.business_name}</p>
            <p className="text-[11px] text-gray-500">
              This vendor has reported {r.vendor_refund_requests} of {r.vendor_unlocks} unlocked leads
            </p>
          </div>
          <p className="text-xs text-red-800 bg-red-50 rounded-xl px-3 py-2">Vendor says: {r.refund_reason}</p>
          <dl className="grid grid-cols-2 sm:grid-cols-4 gap-2 text-[11px]">
            <div><dt className="text-gray-400">Customer</dt><dd className="font-semibold text-gray-700 break-words">{r.customer_name}</dd></div>
            <div><dt className="text-gray-400">Contact (call to check)</dt><dd className="font-semibold text-gray-700 break-words">{r.customer_phone || '—'} · {r.customer_email}</dd></div>
            <div><dt className="text-gray-400">Event</dt><dd className="font-semibold text-gray-700">{r.event_type || '—'} · {fmtDate(r.event_date)}</dd></div>
            <div><dt className="text-gray-400">Guests / budget</dt><dd className="font-semibold text-gray-700">{r.guest_count || '—'} / {r.budget ? rupees(r.budget) : '—'}</dd></div>
          </dl>
          {r.message && <p className="text-xs text-gray-600">Customer wrote: “{r.message}”</p>}
          <div className="flex gap-2">
            <button type="button" disabled={!!busy} onClick={() => decide(r.id, true)}
              className="h-9 px-4 rounded-lg bg-emerald-600 text-white text-xs font-bold inline-flex items-center gap-1.5 disabled:opacity-50">
              {busy === `${r.id}true` && <Loader2 size={13} className="animate-spin" />} Bad lead — return the unlock
            </button>
            <button type="button" disabled={!!busy} onClick={() => decide(r.id, false)}
              className="h-9 px-4 rounded-lg border border-gray-300 text-gray-700 text-xs font-bold inline-flex items-center gap-1.5 disabled:opacity-50">
              {busy === `${r.id}false` && <Loader2 size={13} className="animate-spin" />} Lead was genuine
            </button>
          </div>
        </article>
      ))}
    </div>
  );
}

// ------------------------------------------------------------------ shell
const TABS = [
  { id: 'overview', label: 'Overview', icon: LayoutDashboard },
  { id: 'vendors', label: 'Vendors', icon: Store },
  { id: 'reviews', label: 'Reviews', icon: Star },
  { id: 'refunds', label: 'Lead reports', icon: Flag },
];

export default function AdminApp() {
  const [user, setUser] = useState(null);
  const [checking, setChecking] = useState(() => !!localStorage.getItem(TOKEN_KEY));
  const [tab, setTab] = useState('overview');
  const [refreshKey, setRefreshKey] = useState(0);

  const signOut = useCallback(() => { localStorage.removeItem(TOKEN_KEY); setUser(null); }, []);

  useEffect(() => {
    if (!localStorage.getItem(TOKEN_KEY)) return;
    admin.get('/auth/me')
      .then(({ data }) => (data.user?.role === 'admin' ? setUser(data.user) : signOut()))
      .catch(signOut)
      .finally(() => setChecking(false));
  }, [signOut]);

  if (checking) return <div className="min-h-screen flex items-center justify-center"><Loader2 className="animate-spin text-brand-orange" size={28} /></div>;
  if (!user) return <Login onDone={setUser} />;

  return (
    <div className="min-h-screen bg-[#FAFAFA]">
      <header className="bg-white border-b border-gray-100 sticky top-0 z-20">
        <div className="max-w-6xl mx-auto px-4 h-14 flex items-center justify-between gap-3">
          <div className="flex items-center gap-2.5">
            <div className="w-8 h-8 rounded-lg bg-brand-brown text-white flex items-center justify-center"><ShieldCheck size={16} /></div>
            <span className="text-sm font-bold text-brand-brown">Infiesta Admin</span>
          </div>
          <div className="flex items-center gap-1">
            <span className="hidden sm:block text-xs text-gray-500 mr-2">{user.name}</span>
            <button type="button" onClick={() => setRefreshKey((k) => k + 1)} aria-label="Refresh" className="w-9 h-9 rounded-lg hover:bg-gray-100 flex items-center justify-center text-gray-500"><RefreshCcw size={16} /></button>
            <button type="button" onClick={signOut} aria-label="Sign out" className="w-9 h-9 rounded-lg hover:bg-gray-100 flex items-center justify-center text-gray-500"><LogOut size={16} /></button>
          </div>
        </div>
        <nav className="max-w-6xl mx-auto px-4 flex gap-1 overflow-x-auto" aria-label="Admin sections">
          {TABS.map((t) => (
            <button key={t.id} type="button" onClick={() => setTab(t.id)} aria-current={tab === t.id ? 'page' : undefined}
              className={`inline-flex items-center gap-1.5 h-10 px-3 text-xs font-semibold border-b-2 whitespace-nowrap ${
                tab === t.id ? 'border-brand-orange text-brand-orange' : 'border-transparent text-gray-500 hover:text-brand-brown'
              }`}>
              <t.icon size={15} /> {t.label}
            </button>
          ))}
        </nav>
      </header>
      <main className="max-w-6xl mx-auto px-4 py-5" key={`${tab}-${refreshKey}`}>
        {tab === 'overview' && <Overview onJump={setTab} />}
        {tab === 'vendors' && <Vendors />}
        {tab === 'reviews' && <Reviews />}
        {tab === 'refunds' && <Refunds />}
      </main>
    </div>
  );
}
