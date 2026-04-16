import React, { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { 
  Plus, Package, Trash2, Edit3, 
  ChevronDown, IndianRupee, Globe, Info,
  CheckCircle2, X, PlusCircle, LayoutGrid,
  Zap, Settings2, MoreHorizontal
} from 'lucide-react';
import { useVendor } from '../VendorContext';

export default function ServicesManagement() {
  const { vendor, setVendor } = useVendor();
  const [showAddService, setShowAddService] = useState(false);
  const [editingPackage, setEditingPackage] = useState(null);
  const [activeTab, setActiveTab] = useState('active');

  const services = [
    { 
      id: 1, 
      name: 'Gourmet Catering', 
      price: 1200, 
      type: 'per plate', 
      packages: 3, 
      popularity: 'High',
      image: 'https://images.unsplash.com/photo-1555244162-803834f70033?w=800&q=80'
    },
    { 
      id: 2, 
      name: 'Luxury Decor', 
      price: 85000, 
      type: 'starting', 
      packages: 2, 
      popularity: 'Trending',
      image: 'https://images.unsplash.com/photo-1519225421980-715cb0215aed?w=800&q=80'
    },
    { 
      id: 3, 
      name: 'Cinematic Photography', 
      price: 65000, 
      type: 'per day', 
      packages: 4, 
      popularity: 'Premium',
      image: 'https://images.unsplash.com/photo-1516035069371-29a1b244cc32?w=800&q=80'
    },
  ];

  return (
    <div className="space-y-12 pb-12">
      <header className="flex flex-col xl:flex-row justify-between items-start xl:items-end gap-8 mb-16">
        <div>
          <h1 className="text-5xl font-black text-brand-brown tracking-tighter mb-4 italic">Services</h1>
          <p className="text-brand-brown/40 font-bold uppercase tracking-[0.2em] text-xs">Architect your offerings and pricing intelligence.</p>
        </div>
        <div className="flex flex-wrap gap-4">
           <div className="flex bg-white p-1.5 rounded-2xl border border-brand-cream/50 shadow-sm">
             {['active', 'drafts', 'archived'].map(t => (
               <button 
                 key={t}
                 onClick={() => setActiveTab(t)}
                 className={`px-6 py-2.5 rounded-xl text-[10px] font-black uppercase tracking-widest transition-all ${activeTab === t ? 'bg-brand-brown text-white shadow-lg' : 'text-brand-brown/30 hover:bg-brand-orange/5 hover:text-brand-orange'}`}
               >
                 {t}
               </button>
             ))}
           </div>
           <button 
             onClick={() => setShowAddService(true)}
             className="flex items-center gap-3 px-8 py-4 bg-brand-orange text-white rounded-2xl font-black uppercase tracking-[0.2em] text-[10px] shadow-xl shadow-brand-orange/20 hover:scale-105 transition-all transform active:scale-95"
           >
             <PlusCircle size={18} strokeWidth={3} /> Add New Service
           </button>
        </div>
      </header>

      {/* Services Grid with Premium Cards */}
      <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-10">
        {services.map((service, idx) => (
          <motion.div
            key={service.id}
            initial={{ opacity: 0, y: 30 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: idx * 0.1 }}
            className="group relative"
          >
            <div className="bg-white rounded-[3.5rem] border-2 border-brand-cream/30 shadow-sm overflow-hidden transition-all duration-500 group-hover:border-brand-orange/30 group-hover:shadow-2xl group-hover:shadow-brand-orange/5 group-hover:-translate-y-2">
              {/* Card Image Header */}
              <div className="h-48 relative overflow-hidden">
                <img src={service.image} className="w-full h-full object-cover transition-transform duration-700 group-hover:scale-110" alt="" />
                <div className="absolute inset-0 bg-gradient-to-t from-black/60 to-transparent" />
                <div className="absolute top-6 right-6 flex gap-2">
                   <button className="p-2.5 bg-white/20 backdrop-blur-md rounded-xl text-white hover:bg-white/40 transition-all"><Edit3 size={16} /></button>
                   <button className="p-2.5 bg-white/20 backdrop-blur-md rounded-xl text-white hover:bg-red-500 transition-all"><Trash2 size={16} /></button>
                </div>
                <div className="absolute bottom-6 left-8 flex items-center gap-2">
                  <div className="bg-brand-orange px-3 py-1 rounded-lg text-[9px] font-black text-white uppercase tracking-widest flex items-center gap-1">
                    <Zap size={10} fill="currentColor" /> {service.popularity}
                  </div>
                </div>
              </div>

              <div className="p-10">
                <h3 className="text-2xl font-black text-brand-brown mb-3 italic tracking-tight">{service.name}</h3>
                
                <div className="flex items-baseline gap-2 mb-8">
                  <span className="text-3xl font-black text-brand-brown flex items-center italic">
                    <IndianRupee size={20} className="mt-1" />{service.price.toLocaleString()}
                  </span>
                  <span className="text-[10px] font-black text-brand-brown/40 uppercase tracking-widest">{service.type}</span>
                </div>

                <div className="grid grid-cols-2 gap-4 mb-8">
                  <div className="p-5 bg-[#FAF9F6] rounded-[2rem] border border-brand-cream/50">
                    <p className="text-[9px] font-black text-brand-brown/30 uppercase tracking-widest mb-1">Tiers</p>
                    <p className="text-lg font-black text-brand-brown">{service.packages} Packs</p>
                  </div>
                  <div className="p-5 bg-emerald-50 rounded-[2rem] border border-emerald-100">
                    <p className="text-[9px] font-black text-emerald-600/40 uppercase tracking-widest mb-1">Visibility</p>
                    <div className="flex items-center gap-1.5 text-emerald-600 font-black">
                      <div className="w-2 h-2 rounded-full bg-emerald-500 animate-pulse" />
                      Live
                    </div>
                  </div>
                </div>

                <button className="w-full py-5 bg-brand-brown text-white rounded-2xl text-[10px] font-black uppercase tracking-[0.2em] shadow-xl shadow-brand-brown/20 hover:bg-brand-orange transition-all flex items-center justify-center gap-2">
                  Customize Packages <ChevronDown size={14} />
                </button>
              </div>
            </div>
            
            {/* Decoration */}
            <div className="absolute -z-10 bottom-0 left-1/2 -translate-x-1/2 w-[80%] h-12 bg-brand-orange/5 blur-2xl rounded-full opacity-0 group-hover:opacity-100 transition-opacity" />
          </motion.div>
        ))}
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-10 mt-12">
        {/* Pricing Strategy Panel */}
        <div className="bg-white p-12 rounded-[4rem] border border-brand-cream shadow-sm relative overflow-hidden">
          <div className="absolute top-0 right-0 p-8">
             <Settings2 size={64} className="text-brand-orange/5 rotate-12" />
          </div>
          <h3 className="text-2xl font-black text-brand-brown mb-10 italic flex items-center gap-3">
            Strategy Intelligence
          </h3>
          <div className="space-y-6">
            {[
              { title: 'Negotiable Pricing', subtitle: 'Allow custom quote requests', enabled: true },
              { title: 'Dynamic Upselling', subtitle: 'Suggest add-ons during checkout', enabled: false },
              { title: 'Bulk Discounts', subtitle: 'Auto-apply for large guest counts', enabled: true },
            ].map((item, i) => (
              <div key={i} className="flex items-center justify-between p-8 bg-[#FAF9F6] rounded-[2.5rem] border border-brand-cream/30 group hover:border-brand-orange/30 transition-all">
                <div>
                  <p className="font-black text-brand-brown italic mb-1">{item.title}</p>
                  <p className="text-[10px] text-brand-brown/40 font-bold uppercase tracking-widest">{item.subtitle}</p>
                </div>
                <div 
                  className={`w-14 h-8 rounded-full relative cursor-pointer transition-all ${item.enabled ? 'bg-brand-orange' : 'bg-brand-cream'}`}
                >
                  <div className={`absolute top-1 w-6 h-6 bg-white rounded-full shadow-lg transition-all ${item.enabled ? 'right-1' : 'left-1'}`} />
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* Global Reach Card */}
        <div className="bg-brand-brown text-white p-12 rounded-[4rem] shadow-2xl relative overflow-hidden flex flex-col justify-between">
          <div className="absolute top-[-50px] left-[-50px] w-64 h-64 bg-brand-orange/10 rounded-full blur-[80px]" />
          <div className="absolute bottom-[-50px] right-[-50px] w-64 h-64 bg-brand-yellow/10 rounded-full blur-[80px]" />
          
          <div className="relative z-10">
             <div className="w-16 h-16 bg-white/10 backdrop-blur-xl rounded-2xl flex items-center justify-center mb-8 border border-white/10">
                <Globe size={32} className="text-brand-orange" />
             </div>
             <h3 className="text-3xl font-black italic tracking-tighter mb-4">Regional Logistics</h3>
             <p className="text-white/40 font-bold uppercase tracking-[0.2em] text-[10px] leading-loose mb-10 max-w-sm">
               Your primary operations are currently optimized for <span className="text-white">Pune & PCMC</span>. You can expand to Mumbai with a 15% luxury surcharge.
             </p>
          </div>
          
          <div className="relative z-10 flex gap-4">
             <button className="flex-1 py-5 bg-white text-brand-brown rounded-2xl text-[10px] font-black uppercase tracking-[0.2em] hover:bg-brand-orange hover:text-white transition-all">
               Manage Regions
             </button>
             <button className="p-5 bg-white/10 text-white rounded-2xl border border-white/10 hover:bg-white/20 transition-all">
                <LayoutGrid size={20} />
             </button>
          </div>
        </div>
      </div>

      {/* Add Service Modal */}
      <AnimatePresence>
        {showAddService && (
          <div className="fixed inset-0 bg-brand-brown/70 backdrop-blur-xl z-[100] flex items-center justify-center p-6">
            <motion.div 
              initial={{ opacity: 0, scale: 0.9, y: 30 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.9, y: 30 }}
              className="bg-white w-full max-w-2xl rounded-[4rem] overflow-hidden shadow-2xl relative border-4 border-brand-cream/50"
            >
              <div className="p-12 border-b border-brand-cream/50 flex justify-between items-center bg-[#FAF9F6]">
                <div>
                   <h3 className="text-3xl font-black text-brand-brown italic tracking-tighter">New Offering</h3>
                   <p className="text-[10px] font-black text-brand-brown/30 uppercase tracking-widest mt-1">Start by defining the core service type</p>
                </div>
                <button onClick={() => setShowAddService(false)} className="w-12 h-12 flex items-center justify-center bg-white rounded-2xl shadow-sm border border-brand-cream/50 hover:text-brand-orange transition-all">
                  <X size={24} />
                </button>
              </div>
              <div className="p-12 space-y-10">
                <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
                  <div className="space-y-4">
                    <label className="text-[11px] font-black text-brand-brown italic uppercase tracking-[0.2em] ml-2">Market Segment</label>
                    <div className="grid grid-cols-1 gap-3">
                       {['Catering', 'Photography', 'Decor'].map(cat => (
                         <button key={cat} className="w-full py-4 px-6 text-left bg-[#FAF9F6] border-2 border-brand-cream/50 rounded-2xl text-sm font-bold text-brand-brown hover:border-brand-orange hover:bg-white transition-all flex justify-between items-center">
                           {cat}
                           <ChevronDown size={16} className="opacity-30" />
                         </button>
                       ))}
                    </div>
                  </div>
                  <div className="space-y-8">
                     <div className="space-y-4">
                        <label className="text-[11px] font-black text-brand-brown italic uppercase tracking-[0.2em] ml-2">Base Entry Price</label>
                        <div className="relative">
                           <IndianRupee className="absolute left-6 top-1/2 -translate-y-1/2 text-brand-brown/30" size={20} />
                           <input type="number" placeholder="0.00" className="w-full bg-brand-cream/10 border-2 border-brand-cream/50 rounded-2xl py-5 pl-14 pr-6 font-black text-2xl text-brand-brown focus:outline-none focus:border-brand-orange transition-all" />
                        </div>
                     </div>
                     <div className="space-y-4">
                        <label className="text-[11px] font-black text-brand-brown italic uppercase tracking-[0.2em] ml-2">Billing Frequency</label>
                        <div className="flex bg-[#FAF9F6] p-1.5 rounded-2xl border border-brand-cream/50">
                           {['Plate', 'Day', 'Event'].map(unit => (
                             <button key={unit} className={`flex-1 py-3 px-2 rounded-xl text-[10px] font-black uppercase tracking-widest transition-all ${unit === 'Plate' ? 'bg-white shadow-md text-brand-orange border border-brand-cream/30' : 'text-brand-brown/40 hover:text-brand-brown'}`}>
                               {unit}
                             </button>
                           ))}
                        </div>
                     </div>
                  </div>
                </div>
                
                <div className="pt-8 border-t border-brand-cream/30">
                   <button className="w-full py-6 bg-brand-brown text-white rounded-3xl font-black uppercase tracking-[0.3em] text-[12px] shadow-2xl shadow-brand-brown/30 hover:bg-brand-orange transition-all transform active:scale-[0.98]">
                     Initialize Service & Define Tiers
                   </button>
                </div>
              </div>
            </motion.div>
          </div>
        )}
      </AnimatePresence>
    </div>
  );
}
