import React from 'react';
import { motion } from 'framer-motion';
import { 
  ArrowDownRight, 
  CreditCard, Landmark, Clock, Download,
  MoreVertical, PieChart, ShieldCheck,
  IndianRupee, History,
  ArrowUpRight, Receipt, HelpCircle
} from 'lucide-react';
import { useVendor } from '../VendorContext';

export default function Payments() {
  const { vendor } = useVendor();

  const transactions = [
    { id: 'TXN-001', event: 'Corporate Gala Dinner', date: 'Apr 02, 2026', amount: '₹85,000', status: 'completed', type: 'Payout' },
    { id: 'TXN-002', event: 'Sangeet Night Catering', date: 'Mar 28, 2026', amount: '₹1,20,000', status: 'completed', type: 'Payout' },
    { id: 'TXN-003', event: 'Engagement Party', date: 'Mar 15, 2026', amount: '₹45,000', status: 'processing', type: 'Upcoming' },
    { id: 'TXN-004', event: 'Birthday Celebration', date: 'Mar 10, 2026', amount: '₹22,500', status: 'completed', type: 'Payout' },
  ];

  return (
    <div className="space-y-6 pb-8">
      <header className="flex flex-col md:flex-row justify-between items-start md:items-end gap-4 mb-6">
        <div>
           <h1 className="text-xl font-bold text-brand-brown tracking-tight mb-1">Earnings</h1>
           <p className="text-sm text-gray-400">Monetization tracking and payout intelligence.</p>
        </div>
        <div className="flex gap-4">
           <button className="flex items-center gap-3 px-10 py-5 bg-brand-brown text-white text-[10px] font-black uppercase tracking-[0.3em] rounded-2xl hover:bg-brand-orange transition-all shadow-2xl shadow-brand-brown/30 transform active:scale-95 group">
             <Landmark size={18} className="group-hover:scale-110 transition-transform" /> Withdraw Funds
           </button>
           <button className="p-5 bg-white border-2 border-brand-cream/50 rounded-2xl hover:bg-brand-orange/5 transition-all text-brand-brown/40 hover:text-brand-orange">
              <Download size={20} />
           </button>
        </div>
      </header>

      {/* Hero Financial Cards */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
         <motion.div 
           initial={{ opacity: 0, y: 20 }}
           animate={{ opacity: 1, y: 0 }}
           className="bg-brand-brown text-white p-12 rounded-[4.5rem] shadow-2xl relative overflow-hidden group"
         >
            <div className="absolute top-0 right-0 w-48 h-48 bg-brand-orange/40 rounded-full blur-[80px] -translate-y-1/2 translate-x-1/2 group-hover:scale-125 transition-transform duration-1000" />
            <div className="relative z-10">
               <div className="flex justify-between items-center mb-16">
                  <div className="p-4 bg-white/10 rounded-2xl border border-white/10 backdrop-blur-md">
                    <IndianRupee size={28} className="text-brand-yellow" />
                  </div>
                  <div className="flex flex-col items-end">
                    <span className="text-[10px] font-black uppercase tracking-[0.2em] text-emerald-400 flex items-center gap-1.5 bg-emerald-400/10 px-4 py-1.5 rounded-full mb-2">
                       <ArrowUpRight size={12} /> 12.8%
                    </span>
                    <span className="text-[8px] font-black text-white/30 uppercase tracking-widest">Growth (MOM)</span>
                  </div>
               </div>
               <div className="text-6xl font-black mb-4 tracking-tighter italic">₹{(vendor?.totalEarnings || 0).toLocaleString()}</div>
               <p className="text-[10px] font-black text-white/30 uppercase tracking-[0.3em]">Cumulative Revenue</p>
            </div>
         </motion.div>

         <motion.div 
           initial={{ opacity: 0, y: 20 }}
           animate={{ opacity: 1, y: 0 }}
           transition={{ delay: 0.1 }}
           className="bg-white p-12 rounded-[4.5rem] border-2 border-brand-cream/50 shadow-sm group hover:border-brand-orange/30 transition-all duration-500"
         >
            <div className="flex justify-between items-center mb-16">
               <div className="p-4 bg-brand-orange/5 rounded-2xl text-brand-orange group-hover:scale-110 transition-transform">
                 <Clock size={28} />
               </div>
            </div>
            <div className="text-5xl font-black text-brand-brown mb-4 tracking-tighter italic">₹45,000</div>
            <p className="text-[10px] font-black text-brand-brown/30 uppercase tracking-[0.3em]">Pending Settlement</p>
         </motion.div>

         <div className="bg-[#FAF9F6] p-12 rounded-[4.5rem] border-2 border-brand-cream/50 shadow-sm relative overflow-hidden group">
            <div className="flex justify-between items-center mb-16">
               <div className="p-4 bg-brand-yellow/10 rounded-2xl text-brand-yellow">
                 <Receipt size={28} />
               </div>
            </div>
            <div className="text-5xl font-black text-brand-brown mb-4 tracking-tighter italic">₹24,200</div>
            <p className="text-[10px] font-black text-brand-brown/30 uppercase tracking-[0.3em]">Escrow & Fees (YTD)</p>
            <div className="absolute bottom-[-20%] right-[-10%] opacity-[0.03] group-hover:opacity-[0.08] transition-opacity">
               <ShieldCheck size={200} />
            </div>
         </div>
      </div>

      <div className="grid grid-cols-1 xl:grid-cols-[1.8fr_1fr] gap-12">
         {/* Detailed Transaction Ledger */}
         <div className="bg-white p-12 rounded-[4.5rem] border-2 border-brand-cream/50 shadow-sm">
            <div className="flex justify-between items-center mb-12">
               <div>
                  <h3 className="text-3xl font-black text-brand-brown italic tracking-tighter">Financial Ledger</h3>
                  <p className="text-[10px] font-black text-brand-brown/30 uppercase tracking-widest mt-1">Real-time movement of your capital</p>
               </div>
               <button className="flex items-center gap-3 p-3 bg-brand-cream/20 text-brand-brown/40 hover:text-brand-brown hover:bg-brand-cream/40 rounded-2xl transition-all">
                  <History size={20} />
               </button>
            </div>
            
            <div className="space-y-4">
               {transactions.map((txn, idx) => (
                 <motion.div 
                   key={txn.id}
                   initial={{ opacity: 0, x: -20 }}
                   animate={{ opacity: 1, x: 0 }}
                   transition={{ delay: idx * 0.05 }}
                   className="p-8 bg-[#FAF9F6] border-2 border-brand-cream/20 rounded-[3rem] flex flex-col md:flex-row justify-between items-start md:items-center gap-8 group hover:border-brand-orange/40 transition-all cursor-pointer relative"
                 >
                    <div className="flex items-center gap-6">
                       <div className={`w-16 h-16 rounded-2xl flex items-center justify-center shadow-sm ${
                         txn.status === 'completed' ? 'bg-emerald-50 text-emerald-500' : 'bg-brand-orange/5 text-brand-orange'
                       }`}>
                          {txn.status === 'completed' ? <ArrowDownRight size={28} strokeWidth={2.5} /> : <Clock size={28} strokeWidth={2.5} />}
                       </div>
                       <div>
                          <p className="text-lg font-black text-brand-brown mb-1 italic group-hover:text-brand-orange transition-colors">{txn.event}</p>
                          <p className="text-[10px] font-black text-brand-brown/20 uppercase tracking-[0.2em]">{txn.date} • {txn.id}</p>
                       </div>
                    </div>
                    
                    <div className="flex items-center gap-12 w-full md:w-auto">
                       <div className="md:text-right flex-1 md:flex-none">
                          <p className={`text-2xl font-black ${txn.status === 'completed' ? 'text-brand-brown italic' : 'text-brand-orange'}`}>{txn.amount}</p>
                          <p className="text-[9px] font-black text-brand-brown/20 uppercase tracking-[0.2em]">{txn.type}</p>
                       </div>
                       <button className="w-12 h-12 flex items-center justify-center bg-white rounded-[1.2rem] border border-brand-cream/50 text-brand-brown/30 hover:text-brand-orange transition-all"><MoreVertical size={20} /></button>
                    </div>
                 </motion.div>
               ))}
            </div>
            
            <button className="w-full py-6 mt-10 border-2 border-dashed border-brand-cream/60 text-brand-brown/30 rounded-[3rem] text-[10px] font-black uppercase tracking-[0.4em] hover:border-brand-orange/40 hover:text-brand-orange transition-all">
               Load Historical Data
            </button>
         </div>

         {/* Settlements & Settings */}
         <div className="space-y-10">
            <div className="bg-brand-brown text-white p-12 rounded-[4rem] shadow-2xl relative overflow-hidden group">
               <h4 className="text-2xl font-black italic mb-10 flex items-center gap-4">
                  <Landmark className="text-brand-orange" /> Payout Pipeline
               </h4>
               <div className="bg-white/5 p-8 rounded-[2.5rem] border border-white/10 group cursor-pointer hover:bg-white/10 transition-all duration-500 mb-10 relative overflow-hidden">
                  <div className="absolute top-0 right-0 p-4">
                     <ShieldCheck size={48} className="text-emerald-500/10" />
                  </div>
                  <div className="flex items-center gap-6 mb-8">
                     <div className="w-16 h-16 bg-white rounded-2xl flex items-center justify-center shadow-2xl">
                        <img src="https://upload.wikimedia.org/wikipedia/commons/2/2a/HDFC_Bank_Logo.svg" className="w-10 h-10 object-contain" alt="" />
                     </div>
                     <div>
                        <p className="text-sm font-black uppercase tracking-[0.1em] text-white">HDFC Bank Ltd</p>
                        <p className="text-[10px] font-bold text-white/40 uppercase tracking-widest">Ending in ****4290</p>
                     </div>
                  </div>
                  <div className="flex justify-between items-center">
                     <span className="text-[9px] font-black uppercase tracking-[0.2em] text-emerald-400 bg-emerald-400/10 px-3 py-1.5 rounded-full">Primary Account</span>
                     <button className="text-[10px] font-black text-brand-orange uppercase underline underline-offset-8">Configure</button>
                  </div>
               </div>
               <p className="text-[11px] font-medium text-white/40 leading-relaxed italic">
                 Next automated payout scheduled for <span className="text-white">Monday, April 13th</span>. Minimum threshold reached.
               </p>
            </div>

            <div className="bg-white p-12 rounded-[4rem] border-2 border-brand-cream/50 shadow-sm relative group overflow-hidden">
               <div className="absolute top-12 right-12">
                  <HelpCircle size={48} className="text-brand-brown/5 group-hover:text-brand-orange/10 transition-all" />
               </div>
               <h4 className="text-2xl font-black text-brand-brown italic mb-12">Monetization Mix</h4>
               <div className="flex items-center gap-10">
                  <div className="w-32 h-32 relative">
                     <svg viewBox="0 0 36 36" className="w-full h-full transform -rotate-90">
                        <circle cx="18" cy="18" r="15.9" className="text-brand-brown/5" stroke="currentColor" strokeWidth="4" fill="none" />
                        <motion.circle 
                          initial={{ strokeDasharray: "0, 100" }}
                          animate={{ strokeDasharray: "75, 100" }}
                          transition={{ duration: 1.5, ease: 'easeOut' }}
                          cx="18" cy="18" r="15.9" className="text-brand-orange" stroke="currentColor" strokeWidth="4" fill="none" strokeLinecap="round" />
                        <motion.circle 
                          initial={{ strokeDasharray: "0, 100" }}
                          animate={{ strokeDasharray: "25, 100" }}
                          transition={{ duration: 1.5, ease: 'easeOut', delay: 0.2 }}
                          cx="18" cy="18" r="15.9" className="text-brand-yellow" stroke="currentColor" strokeWidth="4" fill="none" strokeDashoffset="-75" strokeLinecap="round" />
                     </svg>
                     <div className="absolute inset-0 flex items-center justify-center">
                        <PieChart size={24} className="text-brand-brown opacity-20" />
                     </div>
                  </div>
                  <div className="flex-1 space-y-5">
                     <div className="flex items-center justify-between">
                        <span className="text-[10px] font-black uppercase tracking-widest text-brand-brown/40 flex items-center gap-2">
                           <div className="w-2.5 h-2.5 rounded-full bg-brand-orange" /> Bookings
                        </span>
                        <span className="text-sm font-black text-brand-brown">75%</span>
                     </div>
                     <div className="flex items-center justify-between">
                        <span className="text-[10px] font-black uppercase tracking-widest text-brand-brown/40 flex items-center gap-2">
                           <div className="w-2.5 h-2.5 rounded-full bg-brand-yellow" /> Add-ons
                        </span>
                        <span className="text-sm font-black text-brand-brown">25%</span>
                     </div>
                  </div>
               </div>
            </div>
         </div>
      </div>
    </div>
  );
}
