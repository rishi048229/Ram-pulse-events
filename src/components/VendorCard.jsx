import React, { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { MapPin, Star, BadgeCheck, Phone, CheckCircle2, MessageSquare, IndianRupee, Heart } from 'lucide-react';
import { useNavigate } from 'react-router-dom';

export default function VendorCard({ vendor, index = 0, onCompare, isCompared = false }) {
  const navigate = useNavigate();
  const [isSaved, setIsSaved] = useState(false);

  const handleCardClick = (e) => {
    if (!e.target.closest('button')) {
      navigate(`/vendors/${vendor.id}`);
    }
  };

  return (
    <motion.div 
      className="group relative bg-white rounded-2xl overflow-hidden shadow-sm border border-brand-cream/60 transition-all flex flex-col h-full cursor-pointer hover:shadow-[0_20px_40px_-10px_rgba(236,100,38,0.1)] hover:-translate-y-1.5"
      initial={{ opacity: 0, y: 20 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, margin: "-50px" }}
      transition={{ delay: index * 0.05, duration: 0.4, ease: "easeOut" }}
      onClick={handleCardClick}
    >
      {/* Absolute Hover Actions (Save / Call) */}
      <div className="absolute top-3 right-3 z-20 flex flex-col gap-2 opacity-0 group-hover:opacity-100 transition-opacity translate-x-2 group-hover:translate-x-0 duration-300">
        <button 
          onClick={(e) => { e.stopPropagation(); setIsSaved(!isSaved); }}
          className={`p-2.5 rounded-full shadow-lg backdrop-blur-md transition-all active:scale-90 border ${isSaved ? 'bg-red-50 border-red-100 text-red-500' : 'bg-white/90 border-white text-brand-brown-light hover:text-brand-orange hover:bg-white'}`}
        >
          <Heart size={16} fill={isSaved ? "currentColor" : "none"} />
        </button>
        <button 
          onClick={(e) => e.stopPropagation()}
          className="p-2.5 rounded-full shadow-lg backdrop-blur-md bg-white/90 border border-white text-brand-brown-light hover:text-[#059669] hover:bg-white transition-all active:scale-90"
        >
          <Phone size={16} />
        </button>
      </div>

      <div 
        className="relative h-48 bg-cover bg-center overflow-hidden" 
        style={{ backgroundImage: `url(${vendor.image})` }}
      >
        <div className="absolute inset-0 bg-gradient-to-t from-black/60 via-transparent to-black/10 opacity-60 group-hover:opacity-80 transition-opacity duration-300" />
        
        {/* Overlay Badges */}
        <div className="absolute top-3 left-3 flex flex-col gap-1.5 z-10">
          {vendor.verified && (
            <div className="flex items-center gap-1 bg-white/95 backdrop-blur-md px-2 py-1 rounded-md text-[9px] font-black uppercase tracking-widest text-[#059669] shadow-sm group-hover:shadow-md group-hover:shadow-[#10B981]/20 transition-all">
              <BadgeCheck size={12} className="text-[#10B981]" /> Verified
            </div>
          )}
          {vendor.availabilityStatus && (
            <div className={`flex items-center gap-1 px-2 py-1 rounded-md text-[9px] font-black uppercase tracking-widest shadow-sm ${
              vendor.availabilityStatus === 'Available' ? 'bg-[#059669]/90 text-white' : 'bg-amber-500/90 text-white'
            }`}>
              {vendor.availabilityStatus}
            </div>
          )}
        </div>
      </div>
      
      <div className="p-4 flex flex-col flex-1">
        <div className="flex items-start justify-between mb-1.5">
          <h4 className="text-lg font-black text-brand-brown group-hover:text-brand-orange transition-colors duration-300 line-clamp-1 pr-2">{vendor.name}</h4>
          <div className="flex items-center gap-1 shrink-0 bg-yellow-50 text-yellow-600 px-1.5 py-0.5 rounded-md text-xs font-bold border border-yellow-100">
            <Star size={12} fill="currentColor" />
            <span>{vendor.rating}</span>
            <span className="text-[9px] opacity-60 ml-0.5">({vendor.reviewsCount})</span>
          </div>
        </div>
        
        <div className="flex items-center gap-1.5 text-brand-brown-light/80 text-xs font-medium mb-3">
          <MapPin size={14} className="text-brand-orange/60" />
          <span className="truncate">{vendor.location}</span>
          <span className="mx-1 opacity-30">•</span>
          <span className="text-brand-orange font-bold text-[10px] uppercase tracking-wider bg-brand-orange/5 px-2 py-0.5 rounded-sm">{vendor.type}</span>
        </div>
        
        <div className="mt-auto">
          <div className="flex items-baseline justify-between pt-3 border-t border-brand-cream/40 mb-3">
             <div className="text-[10px] font-bold text-brand-brown-light uppercase tracking-wider">Starting at</div>
             <div className="font-black text-lg text-brand-orange flex items-baseline gap-1">
                ₹{vendor.startingPrice}
                {vendor.negotiable && <span className="text-[9px] text-brand-orange-light px-1 py-0.5 bg-brand-orange/10 rounded-sm leading-none ml-1">NEGOTIABLE</span>}
             </div>
          </div>
          
          <div className="grid grid-cols-2 gap-2">
             <button 
                onClick={(e) => { e.stopPropagation(); navigate(`/vendors/${vendor.id}`); }}
                className="flex items-center justify-center py-2.5 rounded-lg border-2 border-brand-cream text-brand-brown font-bold text-xs hover:bg-brand-orange hover:text-white hover:border-brand-orange transition-all active:scale-[0.98]"
             >
                View Profile
             </button>
             <button 
                onClick={(e) => { e.stopPropagation(); onCompare(vendor); }}
                className={`flex items-center justify-center py-2.5 rounded-lg font-bold text-xs transition-all active:scale-[0.98] border-2 ${
                  isCompared 
                    ? 'bg-brand-cream text-brand-orange border-brand-cream' 
                    : 'bg-brand-brown text-white border-brand-brown hover:bg-brand-brown-dark shadow-[0_5px_15px_-5px_rgba(99,39,19,0.3)]'
                }`}
             >
                {isCompared ? <CheckCircle2 size={14} className="mr-1" /> : 'Compare'}
             </button>
          </div>
        </div>
      </div>
    </motion.div>
  );
}
