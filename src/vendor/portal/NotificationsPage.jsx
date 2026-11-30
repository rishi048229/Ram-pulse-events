import React, { useCallback, useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { Loader2, Bell, Target, CalendarCheck, Star, ShieldCheck, CheckCheck } from 'lucide-react';
import api, { apiError } from '../../utils/api';

const ICONS = { lead: Target, booking: CalendarCheck, review: Star, verification: ShieldCheck };

const when = (iso) => {
  const d = new Date(iso);
  const mins = Math.round((Date.now() - d.getTime()) / 60000);
  if (mins < 1) return 'Just now';
  if (mins < 60) return `${mins} min ago`;
  if (mins < 1440) return `${Math.round(mins / 60)} hr ago`;
  return d.toLocaleDateString('en-IN', { day: 'numeric', month: 'short' });
};

export default function NotificationsPage() {
  const navigate = useNavigate();
  const [items, setItems] = useState([]);
  const [unread, setUnread] = useState(0);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  const load = useCallback(async () => {
    try {
      const { data } = await api.get('/notifications', { params: { limit: 60 } });
      setItems(data.notifications);
      setUnread(data.unread);
    } catch (err) {
      setError(apiError(err, 'Could not load notifications.'));
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => { load(); }, [load]);

  const open = async (n) => {
    if (!n.read_status) {
      setItems((list) => list.map((x) => (x.id === n.id ? { ...x, read_status: true } : x)));
      setUnread((u) => Math.max(0, u - 1));
      api.patch(`/notifications/${n.id}/read`).catch(() => {});
    }
    if (n.link) navigate(n.link);
  };

  const readAll = async () => {
    setItems((list) => list.map((x) => ({ ...x, read_status: true })));
    setUnread(0);
    api.patch('/notifications/read-all').catch(() => {});
  };

  return (
    <div className="max-w-3xl mx-auto pb-8 space-y-4">
      <header className="flex items-end justify-between gap-3">
        <div>
          <h1 className="text-xl font-bold text-brand-brown">Notifications</h1>
          <p className="text-sm text-gray-500 mt-1">{unread > 0 ? `${unread} unread` : 'You are all caught up.'}</p>
        </div>
        {unread > 0 && (
          <button type="button" onClick={readAll} className="inline-flex items-center gap-1.5 h-9 px-3 rounded-lg border border-gray-200 text-xs font-semibold text-gray-600">
            <CheckCheck size={14} /> Mark all read
          </button>
        )}
      </header>

      {error && <p className="text-sm text-red-700 bg-red-50 rounded-xl px-4 py-3">{error}</p>}

      {loading ? (
        <div className="flex items-center justify-center h-40"><Loader2 className="animate-spin text-brand-orange" size={26} /></div>
      ) : items.length === 0 ? (
        <div className="bg-white rounded-2xl border border-gray-100 p-10 text-center">
          <Bell size={26} className="mx-auto text-gray-300" />
          <p className="text-sm font-semibold text-brand-brown mt-3">Nothing yet</p>
          <p className="text-xs text-gray-500 mt-1">New leads, booking requests and reviews will show up here and in your email.</p>
        </div>
      ) : (
        <ul className="bg-white rounded-2xl border border-gray-100 divide-y divide-gray-100 overflow-hidden">
          {items.map((n) => {
            const Icon = ICONS[n.kind] || Bell;
            return (
              <li key={n.id}>
                <button type="button" onClick={() => open(n)}
                  className={`w-full flex items-start gap-3 px-4 py-3.5 text-left hover:bg-gray-50 transition ${n.read_status ? '' : 'bg-brand-orange/5'}`}>
                  <div className={`w-9 h-9 rounded-xl flex items-center justify-center shrink-0 ${n.read_status ? 'bg-gray-100 text-gray-400' : 'bg-brand-orange/10 text-brand-orange'}`}>
                    <Icon size={16} />
                  </div>
                  <div className="min-w-0 flex-1">
                    <p className={`text-sm ${n.read_status ? 'font-medium text-gray-600' : 'font-bold text-brand-brown'}`}>{n.title}</p>
                    <p className="text-xs text-gray-500 mt-0.5 leading-relaxed">{n.message}</p>
                  </div>
                  <span className="text-[11px] text-gray-400 whitespace-nowrap">{when(n.created_at)}</span>
                </button>
              </li>
            );
          })}
        </ul>
      )}
    </div>
  );
}
