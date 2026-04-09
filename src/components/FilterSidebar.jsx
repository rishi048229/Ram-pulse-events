import React, { useState } from 'react';
import { Filter, Search, Check, Star, Calendar, IndianRupee, Zap, ShieldCheck } from 'lucide-react';

export default function FilterSidebar({ 
  isFilterOpen, 
  activeCategory, 
  setActiveCategory, 
  categories,
  onFilterChange
}) {
  const [priceRange, setPriceRange] = useState(100000);
  const [minRating, setMinRating] = useState(0);
  const [verifiedOnly, setVerifiedOnly] = useState(false);
  const [negotiableOnly, setNegotiableOnly] = useState(false);
  const [activePeriod, setActivePeriod] = useState('Available');

  const handleFilterUpdate = (updates = {}) => {
    const filters = {
      priceRange,
      minRating,
      verifiedOnly,
      negotiableOnly,
      activePeriod,
      ...updates
    };
    onFilterChange(filters);
  };

  return (
    <aside className={`w-full lg:w-80 flex-shrink-0 space-y-6 lg:block ${isFilterOpen ? 'block' : 'hidden'}`}>
      
      {/* Categories Filter */}
      <div className="bg-white p-7 rounded-[2rem] border border-brand-cream/50 shadow-sm relative overflow-hidden group">
        <div className="absolute top-0 right-0 w-24 h-24 bg-brand-orange/5 rounded-full -mr-12 -mt-12 transition-transform group-hover:scale-110" />
        <h3 className="text-xl font-black text-brand-brown mb-6 flex items-center gap-3 relative z-10">
          <Filter size={20} className="text-brand-orange" />
          Marketplace
        </h3>
        <div className="flex flex-col gap-2 relative z-10">
          {categories.map(cat => (
            <button 
              key={cat} 
              className={`text-left px-5 py-3 rounded-2xl font-bold transition-all text-sm flex items-center justify-between ${
                activeCategory === cat 
                  ? 'bg-brand-brown text-white shadow-lg shadow-brand-brown/20 scale-[1.02]' 
                  : 'text-brand-brown-light hover:bg-brand-cream/40 hover:text-brand-orange'
              }`}
              onClick={() => setActiveCategory(cat)}
            >
              {cat}
              {activeCategory === cat && <Check size={16} className="text-brand-orange-light" />}
            </button>
          ))}
        </div>
      </div>

      {/* Budget Filter */}
      <div className="bg-white p-7 rounded-[2rem] border border-brand-cream/50 shadow-sm">
        <h3 className="text-xl font-black text-brand-brown mb-6 flex items-center gap-3">
          <IndianRupee size={20} className="text-brand-orange" />
          Budget Range
        </h3>
        <div className="flex items-center justify-between mb-5 text-brand-orange font-black text-2xl">
           <span className="text-sm opacity-40 font-bold">₹0</span>
           <span>₹{priceRange.toLocaleString()}</span>
        </div>
        <input 
          type="range" 
          min="0" 
          max="500000" 
          step="5000"
          value={priceRange}
          onChange={(e) => {
            const val = Number(e.target.value);
            setPriceRange(val);
            handleFilterUpdate({ priceRange: val });
          }}
          className="w-full h-2 bg-brand-cream rounded-lg appearance-none cursor-pointer accent-brand-orange" 
        />
        <div className="flex justify-between text-[11px] font-black uppercase tracking-wider text-brand-brown-light mt-4">
          <span>Min</span>
          <span>Max (₹5L+)</span>
        </div>
      </div>

      {/* Availability Filter */}
      <div className="bg-white p-7 rounded-[2rem] border border-brand-cream/50 shadow-sm">
        <h3 className="text-xl font-black text-brand-brown mb-6 flex items-center gap-3">
          <Calendar size={20} className="text-brand-orange" />
          Availability
        </h3>
        <div className="grid grid-cols-2 gap-3">
           {['Today', 'This Week', 'Next Week', 'Available'].map((period) => (
             <button 
               key={period} 
               onClick={() => {
                 setActivePeriod(period);
                 handleFilterUpdate({ activePeriod: period });
               }}
               className={`px-3 py-2.5 rounded-xl border text-[11px] font-bold transition-all ${
                 activePeriod === period 
                   ? 'bg-brand-orange text-white border-brand-orange shadow-md' 
                   : 'border-brand-cream text-brand-brown-light hover:border-brand-orange hover:text-brand-orange'
               }`}
             >
               {period}
             </button>
           ))}
        </div>
        <div className="mt-4 pt-4 border-t border-brand-cream/40">
           <p className="text-[10px] font-black text-brand-brown-light/60 uppercase tracking-widest mb-3">Custom Date Range</p>
           <div className="flex flex-col gap-2">
              <input type="date" className="w-full bg-brand-cream/20 border border-brand-cream/50 rounded-xl px-4 py-2.5 text-xs font-bold text-brand-brown focus:outline-none focus:border-brand-orange" />
           </div>
        </div>
      </div>

      {/* Rating Filter */}
      <div className="bg-white p-7 rounded-[2rem] border border-brand-cream/50 shadow-sm">
        <h3 className="text-xl font-black text-brand-brown mb-6 flex items-center gap-3">
          <Star size={20} className="text-brand-orange" />
          Min Rating
        </h3>
        <div className="flex flex-col gap-3">
          {[4.5, 4.0, 3.5, 3.0].map(rating => (
             <label key={rating} className="flex items-center gap-4 cursor-pointer group">
               <div className="relative flex items-center justify-center">
                 <input 
                    type="radio" 
                    name="rating" 
                    className="w-5 h-5 appearance-none border-2 border-brand-cream rounded-full checked:border-brand-orange checked:border-[6px] transition-all cursor-pointer"
                    checked={minRating === rating}
                    onChange={() => {
                      setMinRating(rating);
                      handleFilterUpdate({ minRating: rating });
                    }}
                 />
               </div>
               <span className="flex items-center gap-1.5 font-bold text-brand-brown-light group-hover:text-brand-orange transition-colors text-sm">
                 <Star size={16} fill="currentColor" className="text-yellow-500" />
                 {rating} & above
               </span>
             </label>
          ))}
        </div>
      </div>

      {/* Preferences Filter */}
      <div className="bg-white p-7 rounded-[2rem] border border-brand-cream/50 shadow-sm">
        <h3 className="text-xl font-black text-brand-brown mb-6 flex items-center gap-3">
          <Zap size={20} className="text-brand-orange" />
          Options
        </h3>
        <div className="space-y-4">
          <label className="flex items-center justify-between cursor-pointer group">
            <span className="font-bold text-sm text-brand-brown-light group-hover:text-brand-orange transition-colors flex items-center gap-2">
              <ShieldCheck size={16} className="text-emerald-500" />
              Verified Only
            </span>
            <div className="relative">
              <input 
                type="checkbox" 
                checked={verifiedOnly}
                onChange={(e) => {
                  const val = e.target.checked;
                  setVerifiedOnly(val);
                  handleFilterUpdate({ verifiedOnly: val });
                }}
                className="sr-only peer" 
              />
              <div className="w-11 h-6 bg-brand-cream rounded-full peer peer-checked:after:translate-x-full after:content-[''] after:absolute after:top-[2px] after:left-[2px] after:bg-white after:rounded-full after:h-5 after:w-5 after:transition-all peer-checked:bg-brand-orange"></div>
            </div>
          </label>
          
          <label className="flex items-center justify-between cursor-pointer group">
            <span className="font-bold text-sm text-brand-brown-light group-hover:text-brand-orange transition-colors flex items-center gap-2">
              <IndianRupee size={16} className="text-brand-orange" />
              Negotiable Price
            </span>
            <div className="relative">
              <input 
                type="checkbox" 
                checked={negotiableOnly}
                onChange={(e) => {
                  const val = e.target.checked;
                  setNegotiableOnly(val);
                  handleFilterUpdate({ negotiableOnly: val });
                }}
                className="sr-only peer" 
              />
              <div className="w-11 h-6 bg-brand-cream rounded-full peer peer-checked:after:translate-x-full after:content-[''] after:absolute after:top-[2px] after:left-[2px] after:bg-white after:rounded-full after:h-5 after:w-5 after:transition-all peer-checked:bg-brand-orange"></div>
            </div>
          </label>
        </div>
      </div>
    </aside>
  );
}
