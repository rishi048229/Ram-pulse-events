import React from 'react';
import { Star } from 'lucide-react';

interface TierCardProps {
  rank?: number;
  city?: string;
  percentile?: number;
}

export const TierCard: React.FC<TierCardProps> = ({ rank, city, percentile }) => {
  const cityLabel = city?.split(',')[0]?.trim() || 'your city';
  const rankText = rank
    ? `Rank #${rank} in ${cityLabel}`
    : percentile
      ? `Top ${percentile}% in ${cityLabel}`
      : `Building rank in ${cityLabel}`;

  return (
    <div className="bg-white p-5 rounded-2xl border border-slate-100 shadow-sm text-center space-y-3 relative overflow-hidden group">
      <div className="absolute top-0 left-0 right-0 h-1 bg-gradient-to-r from-orange-400 to-[#D85A30]" />

      <div className="w-12 h-12 bg-[#D85A30]/10 text-[#D85A30] rounded-xl flex items-center justify-center mx-auto transition-transform duration-500 group-hover:scale-110">
        <Star size={24} className="fill-[#D85A30]" />
      </div>

      <div className="space-y-1">
        <h3 className="font-extrabold text-slate-800 text-sm tracking-tight italic">Vendor Leaderboard</h3>
        <p className="text-[10px] font-bold text-slate-400 uppercase tracking-widest leading-relaxed">
          {rankText}
        </p>
      </div>
    </div>
  );
};
