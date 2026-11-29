import React, { useCallback, useEffect, useState } from 'react';
import { Loader2, Check, AlertCircle, CheckCircle2, ShieldCheck, RefreshCcw, Users2, BadgeIndianRupee } from 'lucide-react';
import api, { apiError } from '../../utils/api';
import { formatRupees } from '../../utils/formatCurrency';
import { useVendor } from '../VendorContext';
import { LeadUsage } from './LeadsPage';

const PROMISES = [
  { icon: Users2, title: 'Leads are yours alone', text: 'A customer who enquires with you is never sold to your competitors.' },
  { icon: BadgeIndianRupee, title: 'Pay only to unlock', text: 'See the date, guests and budget first. Spend an unlock only on leads you want.' },
  { icon: RefreshCcw, title: 'Bad lead? Unlock returned', text: 'Report a wrong number or fake enquiry within 7 days.' },
  { icon: ShieldCheck, title: 'Monthly, no lock-in', text: 'Published prices. Upgrade, downgrade or stop any month.' },
];

function loadRazorpay() {
  return new Promise((resolve, reject) => {
    if (window.Razorpay) return resolve();
    const script = document.createElement('script');
    script.src = 'https://checkout.razorpay.com/v1/checkout.js';
    script.onload = resolve;
    script.onerror = () => reject(new Error('Could not load the payment window. Check your connection.'));
    document.body.appendChild(script);
  });
}

export default function PlansPage() {
  const { vendor } = useVendor();
  const [data, setData] = useState(null);
  const [cycle, setCycle] = useState('monthly');
  const [loading, setLoading] = useState(true);
  const [busy, setBusy] = useState(null);
  const [notice, setNotice] = useState(null);

  const load = useCallback(async () => {
    try {
      const res = await api.get('/plans/me');
      setData(res.data);
    } catch (err) {
      setNotice({ type: 'error', text: apiError(err, 'Could not load plans.') });
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => { load(); }, [load]);

  const confirm = async (payload, successText) => {
    await api.post('/plans/orders/confirm', payload);
    await load();
    setNotice({ type: 'success', text: successText });
  };

  const buy = async (purpose, itemCode, successText) => {
    setBusy(`${purpose}:${itemCode}`);
    setNotice(null);
    try {
      const { data: created } = await api.post('/plans/orders', { purpose, item_code: itemCode, billing_cycle: cycle });
      const { checkout } = created;

      if (checkout.provider === 'mock') {
        // Development only: the server accepts a simulated payment when ALLOW_MOCK_PAYMENTS=true.
        await confirm({ provider_order_id: checkout.orderId }, `${successText} (test payment)`);
        return;
      }

      await loadRazorpay();
      await new Promise((resolve, reject) => {
        const rzp = new window.Razorpay({
          key: checkout.keyId,
          order_id: checkout.orderId,
          amount: checkout.amountPaise,
          currency: checkout.currency,
          name: 'Infiesta',
          description: purpose === 'subscription' ? 'Vendor plan' : 'Lead credits',
          prefill: { name: vendor?.name || '', email: vendor?.email || '', contact: vendor?.phone || '' },
          theme: { color: '#EC6426' },
          handler: (resp) => {
            confirm({
              provider_order_id: resp.razorpay_order_id,
              provider_payment_id: resp.razorpay_payment_id,
              signature: resp.razorpay_signature,
            }, successText).then(resolve, reject);
          },
          modal: { ondismiss: () => resolve() },
        });
        rzp.open();
      });
    } catch (err) {
      setNotice({ type: 'error', text: err.response ? apiError(err) : err.message });
    } finally {
      setBusy(null);
      window.scrollTo({ top: 0, behavior: 'smooth' });
    }
  };

  if (loading) {
    return <div className="flex items-center justify-center h-64"><Loader2 className="animate-spin text-brand-orange" size={28} /></div>;
  }
  if (!data) {
    return <p className="text-sm text-red-600">{notice?.text || 'Could not load plans.'}</p>;
  }

  const { plans, leadPacks, entitlements, gstPercent, trialDays, orders, paymentsAvailable } = data;
  const current = entitlements.plan.code;
  const onTrial = entitlements.status === 'trial';

  return (
    <div className="max-w-5xl mx-auto pb-10 space-y-6">
      <header>
        <h1 className="text-xl font-bold text-brand-brown">Plans &amp; Leads</h1>
        <p className="text-sm text-gray-500 mt-1">
          Choose how many customer leads you want to unlock each month. Every new vendor gets {trialDays} days of Growth free.
        </p>
      </header>

      {notice && (
        <div role="status" className={`flex items-start gap-2 px-4 py-3 rounded-xl text-sm font-medium ${
          notice.type === 'error' ? 'bg-red-50 text-red-700' : 'bg-emerald-50 text-emerald-700'
        }`}>
          {notice.type === 'error' ? <AlertCircle size={16} className="mt-0.5 shrink-0" /> : <CheckCircle2 size={16} className="mt-0.5 shrink-0" />}
          {notice.text}
        </div>
      )}

      <LeadUsage entitlements={entitlements} />

      {!paymentsAvailable && (
        <p className="text-xs text-amber-700 bg-amber-50 rounded-xl px-4 py-3 font-medium">
          Online payment for plans is being set up. You can use your current plan fully until then.
        </p>
      )}

      <div className="flex items-center justify-center gap-1 bg-white border border-gray-100 rounded-full p-1 w-fit mx-auto" role="group" aria-label="Billing cycle">
        {[['monthly', 'Monthly'], ['yearly', 'Yearly · 2 months free']].map(([id, label]) => (
          <button
            key={id} type="button" aria-pressed={cycle === id} onClick={() => setCycle(id)}
            className={`h-8 px-4 rounded-full text-xs font-bold transition ${cycle === id ? 'bg-brand-brown text-white' : 'text-gray-500'}`}
          >
            {label}
          </button>
        ))}
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        {plans.map((plan) => {
          const price = cycle === 'yearly' ? plan.price_yearly : plan.price_monthly;
          const isCurrent = plan.code === current;
          const paidCurrent = isCurrent && !onTrial;
          const key = `subscription:${plan.code}`;
          return (
            <article
              key={plan.code}
              className={`relative flex flex-col bg-white rounded-2xl border-2 p-5 ${
                plan.popular ? 'border-brand-orange shadow-lg shadow-brand-orange/10' : 'border-gray-100'
              }`}
            >
              {plan.popular && (
                <span className="absolute -top-2.5 left-5 px-2.5 py-0.5 rounded-full bg-brand-orange text-white text-[10px] font-bold uppercase tracking-wide">Most popular</span>
              )}
              <h2 className="text-base font-bold text-brand-brown">{plan.name}</h2>
              <p className="text-xs text-gray-500 mt-0.5 min-h-[32px]">{plan.tagline}</p>
              <p className="mt-3">
                <span className="text-2xl font-bold text-brand-brown">{price === 0 ? 'Free' : formatRupees(price)}</span>
                {price > 0 && <span className="text-xs text-gray-500"> /{cycle === 'yearly' ? 'year' : 'month'}</span>}
              </p>
              <p className="text-[11px] text-gray-400">{price > 0 ? `+ ${gstPercent}% GST` : 'Forever'}</p>
              <p className="mt-3 text-sm font-bold text-brand-orange">{plan.lead_quota} lead unlocks / month</p>
              <ul className="mt-3 space-y-2 flex-1">
                {plan.highlights.slice(1).map((line) => (
                  <li key={line} className="flex items-start gap-2 text-xs text-gray-600">
                    <Check size={14} className="text-emerald-600 mt-0.5 shrink-0" /> {line}
                  </li>
                ))}
              </ul>
              <button
                type="button"
                disabled={paidCurrent || plan.price_monthly === 0 || busy !== null || !paymentsAvailable}
                onClick={() => buy('subscription', plan.code, `You are now on the ${plan.name} plan.`)}
                className={`mt-5 h-10 rounded-lg text-sm font-bold inline-flex items-center justify-center gap-2 transition disabled:cursor-not-allowed ${
                  paidCurrent || plan.price_monthly === 0
                    ? 'bg-gray-100 text-gray-500'
                    : plan.popular
                      ? 'bg-brand-orange text-white disabled:opacity-60'
                      : 'border border-brand-orange text-brand-orange hover:bg-brand-orange/5 disabled:opacity-60'
                }`}
              >
                {busy === key && <Loader2 size={15} className="animate-spin" />}
                {paidCurrent
                  ? 'Current plan'
                  : plan.price_monthly === 0
                    ? (isCurrent ? 'Current plan' : 'Included')
                    : isCurrent && onTrial ? 'Keep after trial' : `Choose ${plan.name}`}
              </button>
            </article>
          );
        })}
      </div>

      <section className="bg-white rounded-2xl border border-gray-100 p-5">
        <h2 className="text-sm font-bold text-brand-brown">Need a few more leads this month?</h2>
        <p className="text-xs text-gray-500 mt-0.5">Lead credits are used only after your monthly unlocks finish. Valid for 12 months.</p>
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 mt-4">
          {leadPacks.map((pack) => {
            const key = `lead_pack:${pack.code}`;
            return (
              <div key={pack.code} className="rounded-xl border border-gray-100 p-4 flex items-center justify-between gap-3">
                <div>
                  <p className="text-sm font-bold text-brand-brown">{pack.credits} leads</p>
                  <p className="text-xs text-gray-500">{formatRupees(pack.price)} · {formatRupees(Math.round(pack.price / pack.credits))} each</p>
                </div>
                <button
                  type="button"
                  disabled={busy !== null || !paymentsAvailable}
                  onClick={() => buy('lead_pack', pack.code, `${pack.credits} lead credits added.`)}
                  className="h-9 px-4 rounded-lg border border-brand-orange text-brand-orange text-xs font-bold inline-flex items-center gap-1.5 disabled:opacity-60 disabled:cursor-not-allowed"
                >
                  {busy === key && <Loader2 size={14} className="animate-spin" />} Buy
                </button>
              </div>
            );
          })}
        </div>
      </section>

      <section className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3">
        {PROMISES.map((p) => (
          <div key={p.title} className="bg-white rounded-2xl border border-gray-100 p-4">
            <p.icon size={18} className="text-brand-orange" />
            <h3 className="text-xs font-bold text-brand-brown mt-2">{p.title}</h3>
            <p className="text-[11px] text-gray-500 mt-1 leading-relaxed">{p.text}</p>
          </div>
        ))}
      </section>

      {orders.length > 0 && (
        <section className="bg-white rounded-2xl border border-gray-100 p-5">
          <h2 className="text-sm font-bold text-brand-brown mb-3">Payment history</h2>
          <div className="overflow-x-auto">
            <table className="w-full text-xs text-left">
              <thead>
                <tr className="text-gray-400 border-b border-gray-100">
                  <th className="py-2 pr-4 font-semibold">Date</th>
                  <th className="py-2 pr-4 font-semibold">Item</th>
                  <th className="py-2 pr-4 font-semibold">Amount (incl. GST)</th>
                  <th className="py-2 font-semibold">Status</th>
                </tr>
              </thead>
              <tbody>
                {orders.map((o) => (
                  <tr key={o.id} className="border-b border-gray-50 last:border-0 text-gray-700">
                    <td className="py-2 pr-4 whitespace-nowrap">{new Date(o.created_at).toLocaleDateString('en-IN')}</td>
                    <td className="py-2 pr-4 capitalize">{o.purpose === 'subscription' ? `${o.item_code} plan (${o.billing_cycle})` : `Lead pack ${o.item_code}`}</td>
                    <td className="py-2 pr-4">{formatRupees(Number(o.total))}</td>
                    <td className="py-2 capitalize">{o.status}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </section>
      )}
    </div>
  );
}
