import React from 'react';
import { Eye, MessageSquare, CalendarCheck, Star } from 'lucide-react';

interface QuickStatsCardProps {
  views: number;
  enquiries: number;
  bookingsCount: number;
  rating: number;
}

export const QuickStatsCard: React.FC<QuickStatsCardProps> = ({
  views,
  enquiries,
  bookingsCount,
  rating
}) => {
  const statRows = [
    { label: 'Profile Views', value: views.toLocaleString('en-IN'), icon: Eye, color: 'text-blue-500' },
    { label: 'Enquiries', value: enquiries.toString(), icon: MessageSquare, color: 'text-amber-500' },
    { label: 'Bookings', value: bookingsCount.toString(), icon: CalendarCheck, color: 'text-emerald-500' },
    { label: 'Avg. Rating', value: `${rating} ★`, icon: Star, color: 'text-yellow-500' },
  ];

  return (
    <div className="bg-white p-5 rounded-2xl border border-slate-100 shadow-sm space-y-4">
      <span className="text-[10px] font-black text-slate-400 uppercase tracking-widest block pb-1 border-b border-slate-100">
        Quick Performance Stats
      </span>
      <div className="divide-y divide-slate-50 text-[11px] font-semibold text-slate-600">
        {statRows.map((stat, i) => (
          <div key={i} className="flex justify-between items-center py-2.5">
            <span className="flex items-center gap-2">
              <stat.icon size={14} className={stat.color} />
              <span className="text-slate-500 uppercase tracking-widest text-[9px]">{stat.label}</span>
            </span>
            <span className="text-slate-800 font-extrabold text-xs">{stat.value}</span>
          </div>
        ))}
      </div>
    </div>
  );
};
