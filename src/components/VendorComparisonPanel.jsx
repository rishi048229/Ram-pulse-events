import React from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { X, Check } from 'lucide-react';
import { useNavigate } from 'react-router-dom';

export default function VendorComparisonPanel({ vendors, onRemove, onClear }) {
  const navigate = useNavigate();

  if (vendors.length === 0) return null;

  return (
    <AnimatePresence>
      <motion.div 
        className="fixed bottom-0 left-0 w-full bg-white border-t border-brand-cream/50 shadow-[0_-10px_25px_-5px_rgba(99,39,19,0.1)] z-50 p-6 md:px-10"
        initial={{ y: "100%" }}
        animate={{ y: 0 }}
        exit={{ y: "100%" }}
        transition={{ type: "spring", damping: 25, stiffness: 200 }}
      >
        <div className="container mx-auto max-w-6xl">
          <div className="flex flex-col md:flex-row items-center justify-between gap-6">
            
            <div className="flex-1 w-full">
               <div className="flex justify-between items-center mb-4">
                 <h3 className="text-xl font-black text-brand-brown">Compare Vendors ({vendors.length}/3)</h3>
                 <button onClick={onClear} className="text-sm font-bold text-brand-brown-light hover:text-brand-orange transition-colors">
                   Clear All
                 </button>
               </div>
               
               <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                  {vendors.map((vendor) => (
                    <div key={vendor.id} className="relative flex items-center gap-3 bg-brand-cream/20 p-3 rounded-2xl border border-brand-cream">
                       <button 
                         onClick={() => onRemove(vendor.id)}
                         className="absolute -top-2 -right-2 w-6 h-6 bg-white border border-brand-cream rounded-full flex items-center justify-center text-brand-brown-light hover:text-red-500 hover:border-red-200 transition-colors shadow-sm z-10"
                       >
                         <X size={14} />
                       </button>
                       <img src={vendor.image} alt={vendor.name} className="w-14 h-14 rounded-xl object-cover" />
                       <div className="flex-1 min-w-0">
                         <p className="font-bold text-sm text-brand-brown truncate">{vendor.name}</p>
                         <p className="text-xs text-brand-brown-light font-medium">{vendor.type}</p>
                         <p className="text-xs font-black text-brand-orange mt-1">₹{vendor.startingPrice}+</p>
                       </div>
                    </div>
                  ))}
                  
                  {/* Empty placeholders */}
                  {Array.from({ length: 3 - vendors.length }).map((_, i) => (
                     <div key={`empty-${i}`} className="flex items-center justify-center h-full min-h-[5rem] border-2 border-dashed border-brand-cream rounded-2xl bg-brand-cream-light/30">
                        <span className="text-sm font-bold text-brand-brown-light/50">Add Vendor to Compare</span>
                     </div>
                  ))}
               </div>
            </div>

            <div className="w-full md:w-auto flex flex-col gap-3 shrink-0 border-t md:border-t-0 md:border-l border-brand-cream/50 pt-4 md:pt-0 md:pl-6">
              <button 
                className="w-full bg-brand-orange text-white px-8 py-4 rounded-xl font-black uppercase tracking-wide hover:bg-brand-orange-dark transition-all disabled:opacity-50 disabled:cursor-not-allowed shadow-md shadow-brand-orange/20"
                disabled={vendors.length < 2}
                onClick={() => {
                  /* Logic to open full comparison modal or page */
                  alert("Full comparison feature coming soon!");
                }}
              >
                Compare Now {vendors.length < 2 && '(Select 2+)'}
              </button>
            </div>
          </div>
        </div>
      </motion.div>
    </AnimatePresence>
  );
}
