import React from 'react';
import { motion } from 'framer-motion';
import { X, Sparkles, ChevronRight } from 'lucide-react';
import { useNavigate } from 'react-router-dom';

const OPTIONS = [
  'Birthday Party',
  'Wedding',
  'Corporate Event',
  'Pooja',
  'Private Party'
];

export default function PopupAssistant({ onClose }) {
  const navigate = useNavigate();

  const handleOptionClick = (option) => {
    navigate(`/vendors?type=${encodeURIComponent(option)}`);
    onClose();
  };

  return (
    <motion.div 
      className="fixed inset-0 z-50 flex items-center justify-center bg-brand-brown/40 backdrop-blur-sm px-6"
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
      onClick={onClose}
    >
      <motion.div 
        className="bg-white w-full max-w-md rounded-[2.5rem] p-10 border border-brand-cream shadow-2xl relative"
        initial={{ y: 50, scale: 0.95, opacity: 0 }}
        animate={{ y: 0, scale: 1, opacity: 1 }}
        exit={{ y: 20, scale: 0.95, opacity: 0 }}
        transition={{ type: 'spring', damping: 25, stiffness: 300 }}
        onClick={(e) => e.stopPropagation()}
      >
        <button 
          className="absolute right-6 top-6 w-10 h-10 rounded-full bg-brand-cream/50 flex items-center justify-center text-brand-brown hover:bg-brand-orange hover:text-white transition-all active:scale-90" 
          onClick={onClose} 
          aria-label="Close"
        >
          <X size={20} />
        </button>

        <div className="text-center mb-8">
          <div className="w-16 h-16 rounded-[1.25rem] bg-brand-orange text-white flex items-center justify-center mx-auto mb-6 shadow-xl shadow-brand-orange/20">
            <Sparkles size={32} />
          </div>
          <h3 className="text-2xl font-black text-brand-brown uppercase tracking-tight mb-2">What are you planning?</h3>
          <p className="text-brand-brown-light font-medium text-sm">Select an event type to get tailored vendor recommendations for your area.</p>
        </div>

        <div className="grid grid-cols-1 gap-3">
          {OPTIONS.map((opt, i) => (
            <motion.button 
              key={i}
              className="w-full h-14 bg-brand-cream/10 border border-brand-cream rounded-2xl font-bold text-brand-brown hover:border-brand-orange hover:bg-brand-orange/5 transition-all text-left px-6 flex items-center justify-between group"
              whileHover={{ x: 8 }}
              whileTap={{ scale: 0.98 }}
              onClick={() => handleOptionClick(opt)}
            >
              {opt}
              <ChevronRight size={18} className="text-brand-orange opacity-0 group-hover:opacity-100 transition-all -translate-x-2 group-hover:translate-x-0" />
            </motion.button>
          ))}
        </div>
      </motion.div>
    </motion.div>
  );
}
