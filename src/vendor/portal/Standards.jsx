import React from 'react';
import { motion } from 'framer-motion';
import { 
  ShieldCheck, Award, Heart, ScrollText, 
  CheckCircle2, AlertCircle, Scale, 
  UserCheck, Zap, Info, HelpCircle
} from 'lucide-react';

export default function Standards() {
  const sections = [
    {
      title: 'Service Excellence',
      icon: Award,
      color: 'text-brand-orange',
      bg: 'bg-brand-orange/5',
      rules: [
        'Maintain a minimum response rate of 90% within 4 hours.',
        'High-resolution (4K) portfolio media mandatory for premium listings.',
        'Professional attire required for all on-site event personnel.',
        'Mandatory service backup/contingency plan for every booking.'
      ]
    },
    {
      title: 'Ethical Conduct',
      icon: Heart,
      color: 'text-red-500',
      bg: 'bg-red-50',
      rules: [
        'Zero tolerance for discriminatory behavior or harassment.',
        'No direct solicitation of clients outside the platform.',
        'Transparent pricing with no hidden surcharges after booking.',
        'Confidentiality of client data and event details.'
      ]
    },
    {
      title: 'Safety & Protection',
      icon: ShieldCheck,
      color: 'text-emerald-600',
      bg: 'bg-emerald-50',
      rules: [
        'Current Public Liability Insurance certificate on file.',
        'Adherence to local health and safety regulations.',
        'Verification of all staff identities and clearances.',
        'Secure payment processing through Infiesta escrow.'
      ]
    }
  ];

  return (
    <div className="space-y-8 pb-8 max-w-5xl mx-auto">
      <header className="text-center space-y-3 pt-6">
        <motion.div 
          initial={{ scale: 0.8, opacity: 0 }}
          animate={{ scale: 1, opacity: 1 }}
          className="inline-flex items-center gap-3 px-6 py-2.5 bg-brand-brown text-white rounded-full text-[10px] font-black uppercase tracking-[0.3em] shadow-2xl shadow-brand-brown/40"
        >
          <ShieldCheck size={16} className="text-brand-orange" /> Quality Guarantee
        </motion.div>
        <h1 className="text-2xl font-bold text-brand-brown tracking-tight">Standards of Excellence</h1>
        <p className="max-w-2xl mx-auto text-brand-brown/40 font-bold uppercase tracking-[0.2em] text-xs leading-loose">
           The foundation of our elite marketplace is built on uncompromising professional excellence and customer trust.
        </p>
      </header>

      {/* Standards Cards */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-10">
        {sections.map((section, i) => (
          <motion.div
            key={i}
            initial={{ opacity: 0, y: 30 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: i * 0.1 }}
            className="bg-white p-12 rounded-[4rem] border-2 border-brand-cream/50 shadow-sm relative group overflow-hidden hover:border-brand-orange/30 transition-all duration-500"
          >
            <div className={`w-20 h-20 rounded-[2.5rem] ${section.bg} ${section.color} flex items-center justify-center mb-10 group-hover:scale-110 transition-transform duration-500 shadow-sm`}>
               <section.icon size={36} strokeWidth={2} />
            </div>
            <h3 className="text-3xl font-black text-brand-brown italic mb-10 tracking-tight">{section.title}</h3>
            <ul className="space-y-6">
              {section.rules.map((rule, idx) => (
                <li key={idx} className="flex items-start gap-4">
                  <div className={`mt-1.5 w-1.5 h-1.5 rounded-full shrink-0 ${section.color}`} />
                  <p className="text-sm font-semibold text-brand-brown/70 leading-relaxed">{rule}</p>
                </li>
              ))}
            </ul>
            
            <div className="absolute top-[-20%] right-[-20%] w-64 h-64 bg-brand-orange/5 rounded-full blur-[80px] opacity-0 group-hover:opacity-100 transition-opacity" />
          </motion.div>
        ))}
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-10">
        {/* Certification Status */}
        <div className="bg-brand-brown text-white p-12 rounded-[4rem] shadow-2xl relative overflow-hidden flex flex-col justify-between group">
           <div className="absolute top-0 right-0 p-12 opacity-10 blur-sm group-hover:blur-0 transition-all">
             <Scale size={160} className="rotate-12" />
           </div>
           
           <div className="relative z-10">
             <div className="inline-flex items-center gap-2 px-5 py-2 bg-brand-orange text-white rounded-xl text-[10px] font-black uppercase tracking-widest mb-10">
                <Zap size={14} fill="currentColor" /> Pulse Verified
             </div>
             <h3 className="text-4xl font-black italic tracking-tighter mb-4">Elite Compliance</h3>
             <p className="text-white/40 font-bold uppercase tracking-[0.2em] text-[10px] leading-loose max-w-sm mb-12">
               Your business has successfully passed the 2026 Pulse Compliance Audit. Your badge remains active for <span className="text-brand-orange">245 days</span>.
             </p>
           </div>
           
           <div className="relative z-10 flex gap-4">
              <button className="flex-1 py-5 bg-white text-brand-brown rounded-2xl text-[10px] font-black uppercase tracking-[0.2em] hover:bg-brand-orange hover:text-white transition-all">
                 Download Audit Report
              </button>
              <button className="p-5 bg-white/10 border border-white/20 rounded-2xl hover:bg-white/20 transition-all">
                 <HelpCircle size={20} />
              </button>
           </div>
        </div>

        {/* Action Board */}
        <div className="bg-white p-12 rounded-[4rem] border-2 border-brand-cream/50 shadow-sm space-y-10">
           <h4 className="text-2xl font-black text-brand-brown italic flex items-center gap-3">
              <ScrollText className="text-brand-orange" /> Essential Actions
           </h4>
           <div className="space-y-4">
              {[
                { label: 'Update Insurance Policy', status: 'expiring in 12d', urgent: true },
                { label: 'Submit Staff Clearances', status: 'pending', urgent: false },
                { label: 'Platform Guidelines V2', status: 'read required', urgent: false },
              ].map((action, i) => (
                <div key={i} className="flex items-center justify-between p-8 bg-[#FAF9F6] rounded-[2.5rem] border border-brand-cream/30 hover:border-brand-orange/30 transition-all cursor-pointer group">
                   <div>
                      <p className="font-black text-brand-brown italic mb-1">{action.label}</p>
                      <p className={`text-[9px] font-black uppercase tracking-[0.2em] ${action.urgent ? 'text-brand-orange animate-pulse' : 'text-brand-brown/30'}`}>{action.status}</p>
                   </div>
                   <button className="w-12 h-12 bg-white rounded-2xl border border-brand-cream/50 flex items-center justify-center text-brand-brown group-hover:bg-brand-orange group-hover:text-white transition-all shadow-sm">
                      <CheckCircle2 size={20} />
                   </button>
                </div>
              ))}
           </div>
        </div>
      </div>

      <footer className="bg-brand-cream/10 p-12 rounded-[4.5rem] border-2 border-brand-cream/30 text-center">
         <div className="flex items-center justify-center gap-4 text-brand-brown/40 font-black text-[11px] uppercase tracking-[0.3em] mb-6">
            <Info size={16} /> Need help understanding these rules?
         </div>
         <p className="text-sm font-semibold text-brand-brown/60 max-w-2xl mx-auto mb-10 leading-relaxed italic">
           Our standards are designed to ensure the safety of our vendors and the delight of our customers. Non-compliance may result in temporary profile suspension.
         </p>
         <button className="px-10 py-5 border-2 border-brand-brown text-brand-brown rounded-2xl text-[10px] font-black uppercase tracking-[0.3em] hover:bg-brand-brown hover:text-white transition-all transform active:scale-95">
            Connect with Partner Manager
         </button>
      </footer>
    </div>
  );
}
