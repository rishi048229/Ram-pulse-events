import React from 'react';
import { motion } from 'framer-motion';
import { Camera, Music, Scissors, Utensils, Tent, Sparkles, Map, Gift } from 'lucide-react';
import { useNavigate } from 'react-router-dom';

const SERVICES = [
  { id: 'Catering', icon: <Utensils size={32} />, title: 'Catering & Food', desc: 'Premium catering services for all event sizes. From multi-course meals to live counters.', color: 'emerald' },
  { id: 'Decorators', icon: <Sparkles size={32} />, title: 'Decor & Theme', desc: 'Transform your venue with customized themes, floral arrangements, and stunning lighting.', color: 'orange' },
  { id: 'Photographers', icon: <Camera size={32} />, title: 'Photography', desc: 'Professional photographers and videographers to capture your most precious moments.', color: 'blue' },
  { id: 'Music', icon: <Music size={32} />, title: 'Music & Entertainment', desc: 'Live bands, DJs, and entertainers to keep your guests engaged and dancing.', color: 'violet' },
  { id: 'Venues', icon: <Map size={32} />, title: 'Venues & Locations', desc: 'Find the perfect setting: banquet halls, lawns, resorts, and exotic destinations.', color: 'sky' },
  { id: 'Makeup Artists', icon: <Scissors size={32} />, title: 'Makeup & Styling', desc: 'Expert makeup artists to make you look your absolute best on your big day.', color: 'pink' },
  { id: 'Rentals', icon: <Tent size={32} />, title: 'Equipment Rentals', desc: 'Tents, seating, AV equipment, and more for seamless event execution.', color: 'rose' },
  { id: 'Gifts', icon: <Gift size={32} />, title: 'Favors & Gifting', desc: 'Customized return gifts and welcome hampers for your attendees.', color: 'amber' }
];

export default function ExploreServices() {
  const navigate = useNavigate();

  return (
    <div className="container mx-auto px-6 py-20">
      <div className="text-center mb-20">
        <motion.h1 
          className="text-5xl md:text-7xl font-black text-brand-brown mb-6"
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
        >
          Explore <span className="italic bg-gradient-to-r from-brand-orange to-brand-yellow bg-clip-text text-transparent">Our Services</span>
        </motion.h1>
        <motion.p
          className="text-brand-brown-light text-xl max-w-2xl mx-auto leading-relaxed"
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.1 }}
        >
          Discover every element you need to bring your vision to life. From exquisite catering to stunning decor.
        </motion.p>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-8">
        {SERVICES.map((service, index) => (
          <motion.div 
            key={service.id}
            className="group relative bg-white p-10 rounded-[2.5rem] border border-brand-cream/60 shadow-sm cursor-pointer transition-all hover:shadow-2xl hover:shadow-brand-orange/10 overflow-hidden"
            initial={{ opacity: 0, scale: 0.95 }}
            animate={{ opacity: 1, scale: 1 }}
            transition={{ delay: index * 0.05 }}
            whileHover={{ y: -12 }}
            onClick={() => navigate(`/vendors?type=${encodeURIComponent(service.id)}`)}
          >
            {/* Background Accent */}
            <div className={`absolute -right-6 -top-6 w-24 h-24 rounded-full opacity-5 transition-transform group-hover:scale-150 bg-${service.color}-500`} />
            
            <div className={`w-16 h-16 rounded-2xl flex items-center justify-center mb-8 bg-${service.color}-50 text-${service.color}-600 transition-transform group-hover:scale-110 shadow-sm`}>
              {service.icon}
            </div>
            
            <h3 className="text-2xl font-black text-brand-brown mb-4 group-hover:text-brand-orange transition-colors">
              {service.title}
            </h3>
            
            <p className="text-brand-brown-light leading-relaxed mb-6">
              {service.desc}
            </p>
            
            <div className={`flex items-center gap-2 font-black text-sm uppercase tracking-widest text-${service.color}-600 group-hover:gap-4 transition-all`}>
              Find Vendors <span className="text-lg">➔</span>
            </div>
          </motion.div>
        ))}
      </div>
    </div>
  );
}
