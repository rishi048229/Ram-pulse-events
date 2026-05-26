import React from 'react';
import { Star } from 'lucide-react';

export const TierCard: React.FC = () => {
  return (
    <div className="bg-white p-5 rounded-2xl border border-slate-100 shadow-sm text-center space-y-3 relative overflow-hidden group">
      {/* Subtle border top highlight */}
      <div className="absolute top-0 left-0 right-0 h-1 bg-gradient-to-r from-orange-400 to-[#D85A30]" />
      
      <div className="w-12 h-12 bg-[#D85A30]/10 text-[#D85A30] rounded-xl flex items-center justify-center mx-auto transition-transform duration-500 group-hover:scale-110">
        <Star size={24} className="fill-[#D85A30]" />
      </div>
      
      <div className="space-y-1">
        <h3 className="font-extrabold text-slate-800 text-sm tracking-tight italic">
          Top Tier Vendor
        </h3>
        <p className="text-[10px] font-bold text-slate-400 uppercase tracking-widest leading-relaxed">
          You are in the <span className="text-[#D85A30] font-black">Top 5%</span> of vendors in Pune this month.
        </p>
      </div>
    </div>
  );
};
