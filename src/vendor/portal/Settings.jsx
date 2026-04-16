import React, { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { 
  User, Lock, Bell, Shield, 
  Eye, Monitor, Globe, Mail,
  Smartphone, ChevronRight, Save,
  X, Fingerprint, Trash2, KeyRound
} from 'lucide-react';

export default function Settings() {
  const [activeTab, setActiveTab] = useState('profile');

  const tabs = [
    { id: 'profile', label: 'Public Profile', icon: User },
    { id: 'security', label: 'Security', icon: Lock },
    { id: 'notifications', label: 'Alerts', icon: Bell },
    { id: 'privacy', label: 'Privacy', icon: Shield },
  ];

  return (
    <div className="max-w-5xl mx-auto pb-8">
      <header className="flex flex-col md:flex-row justify-between items-start md:items-end gap-4 mb-8">
        <div>
          <h1 className="text-xl font-bold text-brand-brown tracking-tight mb-1">Settings</h1>
          <p className="text-sm text-gray-400">Configure your environment and security parameters.</p>
        </div>
        <button className="px-5 py-2 bg-brand-brown text-white rounded-lg text-xs font-semibold hover:bg-brand-orange transition-all flex items-center gap-2 active:scale-95">
           <Save size={14} /> Save Changes
        </button>
      </header>

      <div className="grid grid-cols-1 lg:grid-cols-[220px_1fr] gap-6">
        {/* Tab Navigation */}
        <div className="space-y-1">
          {tabs.map((tab) => (
            <button
              key={tab.id}
              onClick={() => setActiveTab(tab.id)}
              className={`w-full flex items-center gap-3 px-3 py-2.5 rounded-lg transition-all text-sm ${
                activeTab === tab.id 
                ? 'bg-brand-orange/10 text-brand-orange font-semibold' 
                : 'text-gray-500 hover:bg-gray-50 hover:text-brand-brown'
              }`}
            >
              <tab.icon size={16} />
              <span>{tab.label}</span>
              <ChevronRight size={14} className={`ml-auto transition-transform ${activeTab === tab.id ? 'text-brand-orange' : 'opacity-0'}`} />
            </button>
          ))}

          <div className="mt-6 p-3 bg-red-50 rounded-lg border border-red-100 cursor-pointer hover:bg-red-500 hover:text-white transition-all group">
             <div className="flex items-center gap-3">
                <div className="p-1.5 bg-red-500 text-white rounded-md">
                   <Trash2 size={14} />
                </div>
                <div>
                   <p className="text-xs font-semibold">Danger Zone</p>
                   <p className="text-[10px] text-gray-400 group-hover:text-red-100">Deactivate Account</p>
                </div>
             </div>
          </div>
        </div>

        {/* Dynamic Content */}
        <div className="bg-white rounded-xl border border-gray-100 shadow-sm p-6">
           <AnimatePresence mode="wait">
             {activeTab === 'profile' && (
               <motion.div
                 initial={{ opacity: 0, x: 10 }}
                 animate={{ opacity: 1, x: 0 }}
                 exit={{ opacity: 0, x: -10 }}
                 className="space-y-6"
               >
                 <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    <div className="space-y-1.5">
                       <label className="text-xs font-medium text-gray-500">Public Username</label>
                       <input type="text" defaultValue="Royal Pune Catering" className="w-full bg-gray-50 border border-gray-200 rounded-lg px-3 py-2.5 text-sm font-medium text-brand-brown focus:border-brand-orange outline-none transition-all" />
                    </div>
                    <div className="space-y-1.5">
                       <label className="text-xs font-medium text-gray-500">Business Email</label>
                       <input type="email" defaultValue="contact@royalcatering.com" className="w-full bg-gray-50 border border-gray-200 rounded-lg px-3 py-2.5 text-sm font-medium text-brand-brown focus:border-brand-orange outline-none transition-all" />
                    </div>
                 </div>

                 <div className="space-y-1.5">
                    <label className="text-xs font-medium text-gray-500">Short Bio</label>
                    <textarea rows="3" className="w-full bg-gray-50 border border-gray-200 rounded-lg px-3 py-2.5 text-sm text-gray-600 leading-relaxed focus:border-brand-orange outline-none transition-all" defaultValue="Providing elite culinary experiences for luxury events across Maharashtra since 2012." />
                 </div>

                 <div className="pt-4 border-t border-gray-100 grid grid-cols-1 md:grid-cols-2 gap-4">
                    <div className="flex items-center justify-between p-3 bg-gray-50 rounded-lg border border-gray-100">
                       <div className="flex items-center gap-3">
                          <Globe size={16} className="text-brand-orange" />
                          <span className="text-xs font-medium text-brand-brown">Public Visibility</span>
                       </div>
                       <div className="w-9 h-5 bg-brand-orange rounded-full relative"><div className="absolute right-0.5 top-0.5 w-4 h-4 bg-white rounded-full shadow-sm" /></div>
                    </div>
                    <div className="flex items-center justify-between p-3 bg-gray-50 rounded-lg border border-gray-100">
                       <div className="flex items-center gap-3">
                          <Eye size={16} className="text-brand-orange" />
                          <span className="text-xs font-medium text-brand-brown">SEO Indexing</span>
                       </div>
                       <div className="w-9 h-5 bg-brand-orange rounded-full relative"><div className="absolute right-0.5 top-0.5 w-4 h-4 bg-white rounded-full shadow-sm" /></div>
                    </div>
                 </div>
               </motion.div>
             )}

             {activeTab === 'security' && (
               <motion.div
                 initial={{ opacity: 0, x: 10 }}
                 animate={{ opacity: 1, x: 0 }}
                 exit={{ opacity: 0, x: -10 }}
                 className="space-y-5"
               >
                 <div className="space-y-4">
                    <div className="flex items-center justify-between group cursor-pointer p-3 rounded-lg hover:bg-gray-50 transition-all">
                       <div className="flex items-center gap-4">
                          <div className="w-10 h-10 bg-brand-orange/10 rounded-lg flex items-center justify-center text-brand-orange">
                             <KeyRound size={18} />
                          </div>
                          <div>
                             <h4 className="text-sm font-semibold text-brand-brown">Change Password</h4>
                             <p className="text-[11px] text-gray-400 mt-0.5">Last changed 4 months ago</p>
                          </div>
                       </div>
                       <ChevronRight className="text-gray-300 group-hover:text-brand-orange group-hover:translate-x-1 transition-all" size={16} />
                    </div>

                    <div className="flex items-center justify-between group cursor-pointer p-3 rounded-lg hover:bg-gray-50 transition-all border-t border-gray-100">
                       <div className="flex items-center gap-4">
                          <div className="w-10 h-10 bg-indigo-50 rounded-lg flex items-center justify-center text-indigo-600">
                             <Fingerprint size={18} />
                          </div>
                          <div>
                             <h4 className="text-sm font-semibold text-brand-brown">Two-Factor Auth</h4>
                             <p className="text-[11px] text-emerald-600 font-medium mt-0.5">Status: Active</p>
                          </div>
                       </div>
                       <button className="text-[10px] font-semibold underline text-red-500">Deactivate</button>
                    </div>
                 </div>

                 <div className="p-5 bg-brand-brown text-white rounded-xl relative overflow-hidden">
                    <Monitor size={80} className="absolute -right-4 -bottom-4 opacity-5" />
                    <h5 className="text-sm font-bold mb-2">Device Management</h5>
                    <p className="text-[11px] text-white/50 mb-4">
                      You are currently logged in on <span className="text-brand-orange font-semibold">3 devices</span>.
                    </p>
                    <button className="px-4 py-2 bg-white/10 border border-white/20 rounded-lg text-[10px] font-semibold hover:bg-white/20 transition-all">
                      Review Sessions
                    </button>
                 </div>
               </motion.div>
             )}
             
             {activeTab === 'notifications' && (
               <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="space-y-3">
                  <h3 className="text-base font-bold text-brand-brown mb-4">Subscription & Alerts</h3>
                  {['New Booking Request', 'Customer Message', 'Account Insights', 'Platform Updates'].map((item, i) => (
                    <div key={i} className="flex items-center justify-between p-3 bg-gray-50 rounded-xl border border-gray-100 hover:border-brand-orange/20 transition-all">
                       <div className="flex items-center gap-3">
                          <div className="w-8 h-8 bg-white rounded-lg flex items-center justify-center shadow-sm border border-gray-100 text-brand-orange">
                             {i % 2 === 0 ? <Smartphone size={14} /> : <Mail size={14} />}
                          </div>
                          <div>
                             <p className="text-sm font-medium text-brand-brown">{item}</p>
                             <p className="text-[10px] text-gray-400">Push & Email</p>
                          </div>
                       </div>
                       <div className="w-9 h-5 bg-brand-orange rounded-full relative"><div className="absolute right-0.5 top-0.5 w-4 h-4 bg-white rounded-full shadow-sm" /></div>
                    </div>
                  ))}
               </motion.div>
             )}

             {activeTab === 'privacy' && (
               <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="space-y-4">
                  <h3 className="text-base font-bold text-brand-brown mb-4">Privacy Settings</h3>
                  <div className="space-y-3">
                    {[
                      { label: 'Show profile in search results', enabled: true },
                      { label: 'Allow customers to see my phone number', enabled: false },
                      { label: 'Allow review responses to be public', enabled: true },
                      { label: 'Share analytics data with Infiesta', enabled: true },
                    ].map((item, i) => (
                      <div key={i} className="flex items-center justify-between p-3 bg-gray-50 rounded-xl border border-gray-100">
                        <span className="text-sm font-medium text-brand-brown">{item.label}</span>
                        <div className={`w-9 h-5 rounded-full relative ${item.enabled ? 'bg-brand-orange' : 'bg-gray-300'}`}>
                          <div className={`absolute top-0.5 w-4 h-4 bg-white rounded-full shadow-sm transition-all ${item.enabled ? 'right-0.5' : 'left-0.5'}`} />
                        </div>
                      </div>
                    ))}
                  </div>
               </motion.div>
             )}
           </AnimatePresence>
        </div>
      </div>
    </div>
  );
}
