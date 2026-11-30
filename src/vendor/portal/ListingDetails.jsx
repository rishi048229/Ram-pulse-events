import React, { useCallback, useEffect, useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import {
  Loader2, Save, CheckCircle2, AlertCircle, Zap, Inbox, CalendarClock, Lock, IndianRupee, Info,
} from 'lucide-react';
import api, { apiError } from '../../utils/api';

const inputCls =
  'w-full h-10 px-3 rounded-lg border border-gray-200 bg-white text-sm text-brand-brown placeholder:text-gray-300 ' +
  'focus:outline-none focus:border-brand-orange focus:ring-2 focus:ring-brand-orange/15 transition';

export function Field({ field, value, onChange }) {
  const label = (
    <label className="flex items-center gap-1 text-xs font-semibold text-gray-600 mb-1.5" htmlFor={`f-${field.key}`}>
      {field.label}
      {field.required && <span className="text-brand-orange">*</span>}
    </label>
  );
  const help = field.help && <p className="mt-1 text-[11px] text-gray-400 leading-snug">{field.help}</p>;

  if (field.type === 'boolean') {
    return (
      <div className="flex items-center justify-between gap-4 h-10 px-3 rounded-lg border border-gray-200 bg-white">
        <span className="text-xs font-semibold text-gray-600">{field.label}</span>
        <button
          type="button"
          role="switch"
          aria-checked={!!value}
          aria-label={field.label}
          onClick={() => onChange(!value)}
          className={`relative w-10 h-6 rounded-full transition-colors shrink-0 ${value ? 'bg-brand-orange' : 'bg-gray-200'}`}
        >
          <span className={`absolute top-0.5 left-0.5 w-5 h-5 rounded-full bg-white shadow transition-transform ${value ? 'translate-x-4' : ''}`} />
        </button>
      </div>
    );
  }

  if (field.type === 'multiselect') {
    const selected = Array.isArray(value) ? value : [];
    const toggle = (opt) =>
      onChange(selected.includes(opt) ? selected.filter((o) => o !== opt) : [...selected, opt]);
    return (
      <div className="sm:col-span-2">
        {label}
        <div className="flex flex-wrap gap-1.5">
          {field.options.map((opt) => {
            const on = selected.includes(opt);
            return (
              <button
                key={opt}
                type="button"
                aria-pressed={on}
                onClick={() => toggle(opt)}
                className={`px-3 py-1.5 rounded-full text-xs font-semibold border transition ${
                  on
                    ? 'bg-brand-orange text-white border-brand-orange'
                    : 'bg-white text-gray-600 border-gray-200 hover:border-brand-orange/50'
                }`}
              >
                {opt}
              </button>
            );
          })}
        </div>
        {help}
      </div>
    );
  }

  if (field.type === 'select') {
    return (
      <div>
        {label}
        <select id={`f-${field.key}`} value={value ?? ''} onChange={(e) => onChange(e.target.value)} className={inputCls}>
          <option value="">Select…</option>
          {field.options.map((opt) => <option key={opt} value={opt}>{opt}</option>)}
        </select>
        {help}
      </div>
    );
  }

  if (field.type === 'money' || field.type === 'number') {
    return (
      <div>
        {label}
        <div className="relative">
          {field.type === 'money' && (
            <IndianRupee size={14} className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400" />
          )}
          <input
            id={`f-${field.key}`}
            type="number"
            inputMode="numeric"
            min={field.min}
            max={field.max}
            value={value ?? ''}
            onChange={(e) => onChange(e.target.value)}
            className={`${inputCls} ${field.type === 'money' ? 'pl-8' : ''}`}
          />
        </div>
        {help}
      </div>
    );
  }

  return (
    <div className="sm:col-span-2">
      {label}
      <input id={`f-${field.key}`} type="text" value={value ?? ''} onChange={(e) => onChange(e.target.value)} className={inputCls} />
      {help}
    </div>
  );
}

function Card({ title, help, icon: Icon, children }) {
  return (
    <section className="bg-white rounded-2xl border border-gray-100 p-5">
      <div className="flex items-start gap-3 mb-4">
        {Icon && (
          <div className="w-9 h-9 rounded-xl bg-brand-orange/10 text-brand-orange flex items-center justify-center shrink-0">
            <Icon size={18} />
          </div>
        )}
        <div>
          <h2 className="text-sm font-bold text-brand-brown">{title}</h2>
          {help && <p className="text-xs text-gray-500 mt-0.5">{help}</p>}
        </div>
      </div>
      {children}
    </section>
  );
}

const CANCELLATION = [
  { id: 'flexible', label: 'Flexible', text: 'Full advance refunded up to 7 days before the event.' },
  { id: 'moderate', label: 'Moderate', text: 'Full advance refunded up to 30 days before; 50% up to 15 days.' },
  { id: 'strict', label: 'Strict', text: 'Advance is non-refundable; one free date change allowed.' },
];

export default function ListingDetails() {
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [listing, setListing] = useState(null);
  const [details, setDetails] = useState({});
  const [rules, setRules] = useState({});
  const [features, setFeatures] = useState(null);
  const [planName, setPlanName] = useState('');
  const [notice, setNotice] = useState(null);
  const [dirty, setDirty] = useState(false);

  const apply = useCallback((data) => {
    setListing(data);
    setDetails(data.details || {});
    setRules(data.rules || {});
    setDirty(false);
  }, []);

  useEffect(() => {
    let alive = true;
    (async () => {
      try {
        const [listingRes, planRes] = await Promise.all([api.get('/vendors/me/listing'), api.get('/plans/me')]);
        if (!alive) return;
        apply(listingRes.data);
        setFeatures(planRes.data.entitlements.features);
        setPlanName(planRes.data.entitlements.plan.name);
      } catch (err) {
        if (alive) setNotice({ type: 'error', text: apiError(err, 'Could not load your listing.') });
      } finally {
        if (alive) setLoading(false);
      }
    })();
    return () => { alive = false; };
  }, [apply]);

  const setDetail = (key, value) => { setDetails((d) => ({ ...d, [key]: value })); setDirty(true); };
  const setRule = (key, value) => { setRules((r) => ({ ...r, [key]: value })); setDirty(true); };

  const missing = useMemo(() => {
    if (!listing?.schema) return [];
    return listing.schema.sections
      .flatMap((s) => s.fields)
      .filter((f) => f.required)
      .filter((f) => {
        const v = details[f.key];
        return v === undefined || v === null || v === '' || (Array.isArray(v) && v.length === 0);
      })
      .map((f) => f.label);
  }, [listing, details]);

  const save = async () => {
    setSaving(true);
    setNotice(null);
    try {
      const { data } = await api.put('/vendors/me/listing', { details, rules });
      apply(data);
      setNotice({
        type: 'success',
        text: data.listing_complete
          ? 'Listing saved. Customers can now find you with these filters.'
          : 'Saved as draft. Fill the remaining required fields to appear in filtered searches.',
      });
    } catch (err) {
      setNotice({ type: 'error', text: apiError(err, 'Could not save your listing.') });
    } finally {
      setSaving(false);
      window.scrollTo({ top: 0, behavior: 'smooth' });
    }
  };

  if (loading) {
    return <div className="flex items-center justify-center h-64"><Loader2 className="animate-spin text-brand-orange" size={28} /></div>;
  }

  const schema = listing?.schema;
  const instantAllowed = features?.instant_booking;

  return (
    <div className="max-w-4xl mx-auto pb-28 space-y-5">
      <header className="flex flex-wrap items-end justify-between gap-3">
        <div>
          <h1 className="text-xl font-bold text-brand-brown">Listing &amp; Booking Rules</h1>
          <p className="text-sm text-gray-500 mt-1">
            {schema
              ? `What customers see and filter on when they look for ${schema.label.toLowerCase()}.`
              : 'Tell customers exactly what you offer.'}
          </p>
        </div>
        {schema && (
          <span className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full text-xs font-bold ${
            missing.length === 0 ? 'bg-emerald-50 text-emerald-700' : 'bg-amber-50 text-amber-700'
          }`}>
            {missing.length === 0 ? <CheckCircle2 size={14} /> : <AlertCircle size={14} />}
            {missing.length === 0 ? 'Listing complete' : `${missing.length} required field${missing.length > 1 ? 's' : ''} left`}
          </span>
        )}
      </header>

      {notice && (
        <div role="status" className={`flex items-start gap-2 px-4 py-3 rounded-xl text-sm font-medium ${
          notice.type === 'error' ? 'bg-red-50 text-red-700' : 'bg-emerald-50 text-emerald-700'
        }`}>
          {notice.type === 'error' ? <AlertCircle size={16} className="mt-0.5 shrink-0" /> : <CheckCircle2 size={16} className="mt-0.5 shrink-0" />}
          {notice.text}
        </div>
      )}

      {!schema ? (
        <Card title="Choose your business category first" icon={Info}>
          <p className="text-sm text-gray-600">
            Your listing form depends on what you do — a caterer lists per-plate prices and cuisines, a venue
            lists capacity and policies. Pick your category in your profile and come back here.
          </p>
          <Link to="/portal/profile" className="inline-flex mt-4 px-4 h-10 items-center rounded-lg bg-brand-orange text-white text-sm font-semibold">
            Go to Profile
          </Link>
        </Card>
      ) : (
        schema.sections.map((section) => (
          <Card key={section.title} title={section.title} help={section.help}>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              {section.fields.map((field) => (
                <Field key={field.key} field={field} value={details[field.key]} onChange={(v) => setDetail(field.key, v)} />
              ))}
            </div>
          </Card>
        ))
      )}

      <Card
        title="How customers book you"
        icon={CalendarClock}
        help="Decides what happens when several customers want you on the same date."
      >
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
          {[
            {
              id: 'request', icon: Inbox, title: 'Approve each request',
              text: 'Customers send requests. You see them in the order they arrived and accept the one you want. Others move to a waitlist automatically.',
            },
            {
              id: 'instant', icon: Zap, title: 'Instant booking',
              text: 'The first customer to book a free date is confirmed immediately. Instantly bookable vendors get more bookings.',
            },
          ].map((mode) => {
            const locked = mode.id === 'instant' && !instantAllowed;
            const on = rules.booking_mode === mode.id;
            return (
              <button
                key={mode.id}
                type="button"
                disabled={locked}
                aria-pressed={on}
                onClick={() => setRule('booking_mode', mode.id)}
                className={`text-left p-4 rounded-xl border-2 transition ${
                  on ? 'border-brand-orange bg-brand-orange/5' : 'border-gray-100 hover:border-gray-200'
                } ${locked ? 'opacity-60 cursor-not-allowed' : ''}`}
              >
                <div className="flex items-center gap-2 text-sm font-bold text-brand-brown">
                  <mode.icon size={16} className="text-brand-orange" /> {mode.title}
                  {locked && <Lock size={13} className="text-gray-400" />}
                </div>
                <p className="text-xs text-gray-500 mt-1.5 leading-relaxed">{mode.text}</p>
                {locked && (
                  <p className="text-[11px] font-semibold text-brand-orange mt-2">
                    Not included in {planName}. <Link to="/portal/plans" className="underline">See plans</Link>
                  </p>
                )}
              </button>
            );
          })}
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 mt-5">
          <div>
            <label htmlFor="r-capacity" className="block text-xs font-semibold text-gray-600 mb-1.5">Bookings you can take on one date</label>
            <input
              id="r-capacity" type="number" min={1} max={50} className={inputCls}
              value={rules.daily_capacity ?? 1}
              onChange={(e) => setRule('daily_capacity', e.target.value)}
            />
            <p className="mt-1 text-[11px] text-gray-400">A caterer with 3 teams enters 3. A single lawn enters 1. Once this many bookings are confirmed, the date closes.</p>
          </div>
          <div>
            <label htmlFor="r-slots" className="block text-xs font-semibold text-gray-600 mb-1.5">Time slots</label>
            <select id="r-slots" className={inputCls} value={rules.slot_mode || 'full_day'} onChange={(e) => setRule('slot_mode', e.target.value)}>
              <option value="full_day">Whole day only</option>
              <option value="slots">Morning and evening booked separately</option>
            </select>
          </div>
          <div>
            <label htmlFor="r-response" className="block text-xs font-semibold text-gray-600 mb-1.5">You will respond to requests within</label>
            <select id="r-response" className={inputCls} value={rules.response_hours ?? 24} onChange={(e) => setRule('response_hours', e.target.value)}>
              {[2, 6, 12, 24, 48].map((h) => <option key={h} value={h}>{h} hours</option>)}
            </select>
            <p className="mt-1 text-[11px] text-gray-400">Requests you do not answer in this time expire and count against your response rate.</p>
          </div>
          <div>
            <label htmlFor="r-advance" className="block text-xs font-semibold text-gray-600 mb-1.5">Advance to confirm a booking</label>
            <select id="r-advance" className={inputCls} value={rules.advance_percent ?? 25} onChange={(e) => setRule('advance_percent', e.target.value)}>
              {[0, 10, 20, 25, 30, 50].map((p) => <option key={p} value={p}>{p === 0 ? 'No advance' : `${p}% of booking value`}</option>)}
            </select>
          </div>
        </div>

        <fieldset className="mt-5">
          <legend className="text-xs font-semibold text-gray-600 mb-2">Cancellation policy</legend>
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-2">
            {CANCELLATION.map((p) => {
              const on = rules.cancellation_policy === p.id;
              return (
                <button
                  key={p.id} type="button" aria-pressed={on}
                  onClick={() => setRule('cancellation_policy', p.id)}
                  className={`text-left p-3 rounded-xl border-2 transition ${on ? 'border-brand-orange bg-brand-orange/5' : 'border-gray-100 hover:border-gray-200'}`}
                >
                  <span className="block text-xs font-bold text-brand-brown">{p.label}</span>
                  <span className="block text-[11px] text-gray-500 mt-1 leading-snug">{p.text}</span>
                </button>
              );
            })}
          </div>
        </fieldset>

        <div className="mt-5 max-w-sm">
          <label htmlFor="r-gstin" className="block text-xs font-semibold text-gray-600 mb-1.5">GSTIN (optional)</label>
          <input
            id="r-gstin" type="text" maxLength={15} placeholder="22AAAAA0000A1Z5" className={`${inputCls} uppercase`}
            value={rules.gstin || ''}
            onChange={(e) => setRule('gstin', e.target.value.toUpperCase())}
          />
          <p className="mt-1 text-[11px] text-gray-400">Needed for GST invoices on your plan. Leave blank if you are below the registration threshold.</p>
        </div>
      </Card>

      <div className="fixed bottom-16 md:bottom-0 inset-x-0 md:left-60 z-[80] bg-white/95 backdrop-blur border-t border-gray-100">
        <div className="max-w-4xl mx-auto px-4 md:px-6 py-3 flex items-center justify-between gap-3">
          <p className="text-xs text-gray-500 min-w-0 truncate">
            {dirty ? 'You have unsaved changes.' : missing.length ? `Still needed: ${missing.slice(0, 3).join(', ')}${missing.length > 3 ? '…' : ''}` : 'Everything is saved.'}
          </p>
          <button
            type="button"
            onClick={save}
            disabled={saving || !dirty}
            className="inline-flex items-center gap-2 h-10 px-5 rounded-lg bg-brand-orange text-white text-sm font-semibold disabled:opacity-50 shrink-0"
          >
            {saving ? <Loader2 size={16} className="animate-spin" /> : <Save size={16} />}
            Save listing
          </button>
        </div>
      </div>
    </div>
  );
}
