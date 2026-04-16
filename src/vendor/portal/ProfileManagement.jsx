import React, { useState, useRef, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { motion, AnimatePresence } from 'framer-motion';
import { 
  User, MapPin, Globe, Phone, Mail, 
  Camera, Plus, Trash2, Save, ExternalLink,
  ShieldCheck, Briefcase, Star, Lock, 
  Upload, X, CheckCircle2, Image as ImageIcon,
  FileText
} from 'lucide-react';
import { useVendor } from '../VendorContext';

export default function ProfileManagement() {
  const { vendor, updateVendorProfile } = useVendor();
  const navigate = useNavigate();
  const [activeTab, setActiveTab] = useState('basic');
  const [formData, setFormData] = useState({
    business_name: vendor?.business_name || '',
    phone: vendor?.phone || '',
    description: vendor?.description || '',
    city: vendor?.city || '',
    experience: vendor?.experience || '',
    aadhaar_number: vendor?.aadhaar_number || '',
    pan_number: vendor?.pan_number || '',
    service_radius: vendor?.service_radius || 20,
  });
  const [portfolio, setPortfolio] = useState([]);
  const [isSaving, setIsSaving] = useState(false);
  const [isLoadingMedia, setIsLoadingMedia] = useState(false);
  const [showUploadModal, setShowUploadModal] = useState(false);
  const [uploadProgress, setUploadProgress] = useState(0);
  const [error, setError] = useState(null);
  const fileInputRef = useRef(null);

  useEffect(() => {
    fetchMedia();
  }, []);

  const fetchMedia = async () => {
    setIsLoadingMedia(true);
    try {
      const response = await fetch('http://localhost:5000/api/vendors/me/media', {
        headers: {
          'Authorization': `Bearer ${localStorage.getItem('token')}`
        }
      });
      const data = await response.json();
      if (response.ok) {
        setPortfolio(data.media || []);
      }
    } catch (err) {
      console.error('Failed to fetch media:', err);
    } finally {
      setIsLoadingMedia(false);
    }
  };

  const handleSave = async () => {
    setIsSaving(true);
    setError(null);
    try {
      const response = await fetch('http://localhost:5000/api/vendors/me/profile', {
        method: 'PUT',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${localStorage.getItem('token')}`
        },
        body: JSON.stringify(formData)
      });
      
      const result = await response.json();
      if (response.ok) {
        updateVendorProfile(result.vendor);
      } else {
        setError(result.error || 'Failed to update profile');
      }
    } catch (err) {
      setError('Connection error. Please try again.');
    } finally {
      setIsSaving(false);
    }
  };

  const handleFileUpload = async (e) => {
    const file = e.target.files[0];
    if (!file) return;

    setUploadProgress(10);
    const data = new FormData();
    data.append('file', file);
    data.append('media_type', file.type.startsWith('video') ? 'video' : 'image');

    try {
      setUploadProgress(30);
      const response = await fetch('http://localhost:5000/api/vendors/me/media', {
        method: 'POST',
        headers: {
          'Authorization': `Bearer ${localStorage.getItem('token')}`
        },
        body: data
      });
      
      setUploadProgress(70);
      const result = await response.json();
      if (response.ok) {
        setPortfolio(prev => [result.media, ...prev]);
        setUploadProgress(100);
        setTimeout(() => {
          setShowUploadModal(false);
          setUploadProgress(0);
        }, 500);
      } else {
        setError(result.error || 'Upload failed');
        setUploadProgress(0);
      }
    } catch (err) {
      setError('Upload failed. Please try again.');
      setUploadProgress(0);
    }
  };

  const handleDeleteMedia = async (mediaId) => {
    if (!window.confirm('Are you sure you want to delete this media?')) return;
    
    try {
      const response = await fetch(`http://localhost:5000/api/vendors/me/media/${mediaId}`, {
        method: 'DELETE',
        headers: {
          'Authorization': `Bearer ${localStorage.getItem('token')}`
        }
      });
      if (response.ok) {
        setPortfolio(prev => prev.filter(m => m.id !== mediaId));
      }
    } catch (err) {
      setError('Failed to delete media');
    }
  };

  const tabs = [
    { id: 'basic', label: 'Business info', icon: User },
    { id: 'details', label: 'Service areas', icon: Briefcase },
    { id: 'gallery', label: 'Portfolio gallery', icon: Camera },
    { id: 'documents', label: 'Verification Docs', icon: ShieldCheck },
  ];

  return (
    <div className="space-y-6 pb-8">
      <header className="flex flex-col md:flex-row justify-between items-start md:items-end gap-4 mb-6">
        <div>
          <h1 className="text-xl font-bold text-brand-brown tracking-tight mb-1">My Profile</h1>
          <p className="text-sm text-gray-400">Control how your business appears to potential customers.</p>
        </div>
        <div className="flex gap-4">
           <button 
             onClick={() => navigate('/portal/profile-preview')}
             className="px-6 py-3 border-2 border-brand-brown text-brand-brown rounded-2xl text-[10px] font-black uppercase tracking-widest hover:bg-brand-brown hover:text-white transition-all"
           >
             Preview Profile
           </button>
           <button 
             onClick={handleSave}
             disabled={isSaving}
             className="px-8 py-3 bg-brand-orange text-white rounded-2xl text-[10px] font-black uppercase tracking-widest transition-all shadow-xl shadow-brand-orange/20 flex items-center gap-2 hover:scale-105 active:scale-95 disabled:opacity-50"
           >
             {isSaving ? 'Saving...' : <><Save size={16} /> Save Profile</>}
           </button>
        </div>
      </header>

      {/* Tabs */}
      <div className="flex gap-1.5 p-1 bg-white rounded-xl border border-gray-100 shadow-sm w-fit overflow-x-auto max-w-full">
         {tabs.map((tab) => (
           <button
             key={tab.id}
             onClick={() => setActiveTab(tab.id)}
             className={`px-6 py-3 rounded-2xl flex items-center gap-3 text-[10px] font-black uppercase tracking-widest transition-all whitespace-nowrap ${
               activeTab === tab.id ? 'bg-brand-brown text-white shadow-lg' : 'text-brand-brown/40 hover:text-brand-brown'
             }`}
           >
             <tab.icon size={16} /> {tab.label}
           </button>
         ))}
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-[1.5fr_1fr] gap-10">
         <div className="space-y-10">
            {activeTab === 'basic' && (
              <motion.div initial={{ opacity: 0, x: -20 }} animate={{ opacity: 1, x: 0 }} className="space-y-8">
                 <div className="bg-white p-10 rounded-[3.5rem] border border-brand-cream/50 shadow-sm space-y-10">
                    <div className="flex items-center gap-8">
                       <div className="relative group">
                          <img 
                            src={vendor?.avatar} 
                            alt={vendor?.name} 
                            className="w-32 h-32 rounded-[2.5rem] object-cover border-4 border-white shadow-xl"
                          />
                          <button className="absolute -bottom-2 -right-2 w-10 h-10 bg-brand-orange text-white rounded-xl flex items-center justify-center shadow-lg border-2 border-white hover:scale-110 transition-transform">
                             <Camera size={18} />
                           </button>
                        </div>
                        <div className="space-y-2">
                           <h3 className="text-2xl font-black text-brand-brown italic">Profile Identity</h3>
                           <p className="text-xs font-bold text-brand-brown/40">Visible to customers as your primary representative photo.</p>
                        </div>
                     </div>

                     <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
                        <div className="space-y-2">
                           <label className="text-[10px] font-black uppercase tracking-widest text-brand-brown/40 ml-4">Business Name</label>
                           <input 
                             type="text" 
                             className="w-full bg-[#FAF9F6] border border-brand-cream/50 rounded-2xl px-6 py-4 text-sm font-bold text-brand-brown focus:border-brand-orange outline-none"
                             value={formData.business_name || ''}
                             onChange={(e) => setFormData({ ...formData, business_name: e.target.value })}
                           />
                        </div>
                        <div className="space-y-2">
                           <label className="text-[10px] font-black uppercase tracking-widest text-brand-brown/40 ml-4">Contact Phone</label>
                           <div className="relative">
                             <Phone className="absolute left-6 top-1/2 -translate-y-1/2 text-brand-brown/20" size={18} />
                             <input 
                               type="text" 
                               className="w-full bg-[#FAF9F6] border border-brand-cream/50 rounded-2xl px-6 py-4 pl-14 text-sm font-bold text-brand-brown focus:border-brand-orange outline-none"
                               value={formData.phone || ''}
                               onChange={(e) => setFormData({ ...formData, phone: e.target.value })}
                             />
                           </div>
                        </div>
                     </div>

                     <div className="pt-8 border-t border-brand-cream/30 grid grid-cols-1 md:grid-cols-2 gap-8">
                        <div className="space-y-2">
                           <label className="text-[10px] font-black uppercase tracking-widest text-brand-brown/40 ml-4">Aadhaar Number</label>
                           <div className="relative">
                             <ShieldCheck className="absolute left-6 top-1/2 -translate-y-1/2 text-brand-brown/20" size={18} />
                             <input 
                               type="text" 
                               placeholder="12 digit number"
                               className="w-full bg-[#FAF9F6] border border-brand-cream/50 rounded-2xl px-6 py-4 pl-14 text-sm font-bold text-brand-brown focus:border-brand-orange outline-none"
                               value={formData.aadhaar_number || ''}
                               onChange={(e) => setFormData({ ...formData, aadhaar_number: e.target.value })}
                             />
                           </div>
                        </div>
                        <div className="space-y-2">
                           <label className="text-[10px] font-black uppercase tracking-widest text-brand-brown/40 ml-4">PAN Number</label>
                           <div className="relative">
                             <FileText className="absolute left-6 top-1/2 -translate-y-1/2 text-brand-brown/20" size={18} />
                             <input 
                               type="text" 
                               placeholder="ABCDE1234F"
                               className="w-full bg-[#FAF9F6] border border-brand-cream/50 rounded-2xl px-6 py-4 pl-14 text-sm font-bold text-brand-brown focus:border-brand-orange outline-none"
                               value={formData.pan_number || ''}
                               onChange={(e) => setFormData({ ...formData, pan_number: e.target.value })}
                             />
                           </div>
                        </div>
                     </div>

                     <div className="space-y-2">
                        <label className="text-[10px] font-black uppercase tracking-widest text-brand-brown/40 ml-4">Business Description</label>
                        <textarea 
                          rows="5"
                          className="w-full bg-[#FAF9F6] border border-brand-cream/50 rounded-2xl px-6 py-4 text-sm font-bold text-brand-brown focus:border-brand-orange outline-none resize-none"
                          value={formData.description || ''}
                          onChange={(e) => setFormData({ ...formData, description: e.target.value })}
                        />
                     </div>
                  </div>
               </motion.div>
             )}

            {activeTab === 'details' && (
              <motion.div initial={{ opacity: 0, x: -20 }} animate={{ opacity: 1, x: 0 }} className="space-y-8">
                 <div className="bg-white p-10 rounded-[3.5rem] border border-brand-cream/50 shadow-sm space-y-10">
                    <h3 className="text-2xl font-black text-brand-brown italic">Service Locations</h3>
                    <div className="space-y-6">
                       <div className="space-y-2">
                          <label className="text-[10px] font-black uppercase tracking-widest text-brand-brown/40 ml-4">Primary City</label>
                          <input 
                            type="text" 
                            className="w-full bg-[#FAF9F6] border border-brand-cream/50 rounded-2xl px-6 py-4 text-sm font-bold text-brand-brown focus:border-brand-orange outline-none"
                            value={formData.city || ''}
                            onChange={(e) => setFormData({ ...formData, city: e.target.value })}
                          />
                       </div>
                        <div className="space-y-2">
                           <label className="text-[10px] font-black uppercase tracking-widest text-brand-brown/40 ml-4">Service Radius (KM)</label>
                           <div className="space-y-4">
                             <input 
                               type="range" 
                               min="5"
                               max="100"
                               step="5"
                               className="w-full h-2 bg-brand-cream rounded-lg appearance-none cursor-pointer accent-brand-orange"
                               value={formData.service_radius || 20}
                               onChange={(e) => setFormData({ ...formData, service_radius: parseInt(e.target.value) })}
                             />
                             <div className="flex justify-between text-[10px] font-black uppercase tracking-widest text-brand-brown/40 px-2">
                               <span>5 KM</span>
                               <span className="text-brand-orange">{formData.service_radius} KM Coverage</span>
                               <span>100 KM</span>
                             </div>
                           </div>
                        </div>
                    </div>
                 </div>
              </motion.div>
            )}

            {activeTab === 'gallery' && (
               <motion.div initial={{ opacity: 0, scale: 0.95 }} animate={{ opacity: 1, scale: 1 }} className="bg-white p-10 rounded-[3.5rem] border border-brand-cream/50 shadow-sm space-y-10">
                  <div className="flex justify-between items-center">
                    <h3 className="text-2xl font-black text-brand-brown italic">Portfolio Gallery</h3>
                    <button 
                      onClick={() => setShowUploadModal(true)}
                      className="flex items-center gap-2 px-6 py-3 bg-brand-brown text-white text-[10px] font-black uppercase tracking-widest rounded-xl hover:bg-brand-orange transition-all"
                    >
                      <Plus size={16} /> Add Media
                    </button>
                  </div>
                  <div className="grid grid-cols-2 sm:grid-cols-3 gap-6">
                     {portfolio.map(item => (
                       <div key={item.id} className="aspect-square bg-[#FAF9F6] rounded-3xl border-2 border-brand-cream overflow-hidden group relative">
                          <img src={item.cloudinary_url} className="w-full h-full object-cover group-hover:scale-110 transition-transform duration-500" alt="Portfolio" />
                          <div className="absolute inset-0 bg-brand-brown/60 opacity-0 group-hover:opacity-100 transition-opacity flex items-center justify-center gap-4">
                             <button 
                               onClick={() => handleDeleteMedia(item.id)}
                               className="p-2 bg-white rounded-lg text-red-500 hover:scale-110 transition-transform"
                             >
                               <Trash2 size={16} />
                             </button>
                             <a href={item.cloudinary_url} target="_blank" rel="noopener noreferrer" className="p-2 bg-white rounded-lg text-brand-brown hover:scale-110 transition-transform">
                               <ExternalLink size={16} />
                             </a>
                          </div>
                       </div>
                     ))}
                     <button 
                        onClick={() => setShowUploadModal(true)}
                        className="aspect-square bg-brand-cream/10 rounded-3xl border-2 border-dashed border-brand-cream flex flex-col items-center justify-center gap-3 text-brand-brown/30 hover:bg-brand-orange/5 hover:border-brand-orange hover:text-brand-orange transition-all"
                      >
                        <Upload size={32} />
                        <span className="text-[10px] font-black uppercase tracking-widest text-center px-4">Upload Media</span>
                     </button>
                  </div>
               </motion.div>
             )}
            {activeTab === 'documents' && (
              <motion.div initial={{ opacity: 0, scale: 0.95 }} animate={{ opacity: 1, scale: 1 }} className="bg-white p-10 rounded-[3.5rem] border border-brand-cream/50 shadow-sm space-y-10">
                <div className="space-y-6">
                  <div className="flex items-center gap-4 mb-4">
                    <div className="w-12 h-12 bg-brand-orange/10 text-brand-orange rounded-2xl flex items-center justify-center">
                      <ShieldCheck size={24} />
                    </div>
                    <div>
                      <h3 className="text-2xl font-black text-brand-brown italic">Verification Documents</h3>
                      <p className="text-xs font-bold text-brand-brown/40 uppercase tracking-widest">Manage your certificates and proofs</p>
                    </div>
                  </div>
                  
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
                     <div className="space-y-4">
                        <label className="text-[10px] font-black uppercase tracking-widest text-brand-brown/40 ml-4">Income Tax Return (ITR)</label>
                        <div className="bg-[#FAF9F6] p-8 rounded-[2.5rem] border-2 border-dashed border-brand-cream/50 flex flex-col items-center justify-center gap-4 text-center">
                           {vendor?.itr_url ? (
                             <>
                               <FileText size={48} className="text-brand-orange" />
                               <div>
                                 <p className="text-sm font-bold text-brand-brown italic">ITR Document Uploaded</p>
                                 <a href={vendor.itr_url} target="_blank" rel="noopener noreferrer" className="text-[10px] font-black uppercase tracking-widest text-brand-orange hover:underline mt-2 inline-block">View Current</a>
                               </div>
                             </>
                           ) : (
                             <>
                               <Upload size={48} className="text-brand-brown/20" />
                               <p className="text-xs font-bold text-brand-brown/40">No ITR document uploaded yet.</p>
                             </>
                           )}
                           <button 
                             onClick={() => fileInputRef.current?.click()}
                             className="mt-2 px-6 py-3 bg-brand-brown text-white text-[10px] font-black uppercase tracking-widest rounded-xl hover:bg-brand-orange transition-all"
                           >
                             {vendor?.itr_url ? 'Update ITR' : 'Upload ITR'}
                           </button>
                           <input 
                             type="file" 
                             ref={fileInputRef}
                             className="hidden"
                             accept=".pdf,image/*"
                             onChange={async (e) => {
                               const file = e.target.files[0];
                               if (!file) return;
                               setIsSaving(true);
                               const data = new FormData();
                               data.append('file', file);
                               data.append('document_type', 'itr');
                               try {
                                 const response = await fetch('http://localhost:5000/api/vendors/me/documents', {
                                   method: 'POST',
                                   headers: {
                                     'Authorization': `Bearer ${localStorage.getItem('token')}`
                                   },
                                   body: data
                                 });
                                 const result = await response.json();
                                 if (response.ok) {
                                   updateVendorProfile({ ...vendor, itr_url: result.document.document_url });
                                 } else {
                                   setError(result.error || 'Failed to upload ITR');
                                 }
                               } catch (err) {
                                 setError('Upload failed');
                               } finally {
                                 setIsSaving(false);
                               }
                             }}
                           />
                        </div>
                     </div>
                  </div>
                </div>
              </motion.div>
            )}
          </div>

         {/* Trust & Verification */}
         <div className="space-y-8">
            <div className="bg-brand-brown text-white p-8 rounded-[3rem] shadow-xl relative overflow-hidden">
               <div className="absolute top-0 right-0 w-32 h-32 bg-brand-orange/20 rounded-full -translate-y-1/2 translate-x-1/2 blur-2xl opacity-50" />
               <div className="relative z-10">
                  <div className="flex items-center gap-2 text-brand-yellow font-black text-[10px] uppercase tracking-[0.2em] mb-8">
                    <ShieldCheck size={14} /> Profile Integrity
                  </div>
                  <div className="flex items-end gap-3 mb-6">
                    <span className="text-4xl font-black italic">92%</span>
                    <span className="text-xs font-bold opacity-40 pb-1.5 uppercase">Strength</span>
                  </div>
                  
                  <div className="space-y-6">
                    <div className="space-y-4">
                      <div className="w-full h-1.5 bg-white/10 rounded-full overflow-hidden">
                        <motion.div initial={{ width: 0 }} animate={{ width: '92%' }} className="h-full bg-brand-orange" />
                      </div>
                      <p className="text-[10px] text-white/50 font-bold uppercase tracking-widest">Profile is highly optimized for reach.</p>
                    </div>

                    <div className="pt-6 border-t border-white/10 space-y-4">
                       <h4 className="text-[10px] font-black uppercase tracking-[0.2em] text-brand-yellow">Recommendations</h4>
                       <ul className="space-y-4">
                         <li className="flex items-start gap-3">
                           <div className="mt-1 w-1 h-1 bg-brand-yellow rounded-full shrink-0" />
                           <p className="text-[10px] font-bold text-white/70 leading-relaxed uppercase tracking-widest">Connect Instagram for more reach</p>
                         </li>
                         <li className="flex items-start gap-3 opacity-40">
                           <CheckCircle2 size={12} className="text-emerald-400 mt-0.5" />
                           <p className="text-[10px] font-bold text-white leading-relaxed uppercase tracking-widest line-through">Add professional bio</p>
                         </li>
                       </ul>
                    </div>
                  </div>
               </div>
            </div>

            <div className="bg-white p-8 rounded-[3rem] border border-brand-cream/50 shadow-sm text-center">
               <div className="w-16 h-16 bg-brand-orange/10 text-brand-orange rounded-[1.5rem] flex items-center justify-center mx-auto mb-6">
                 <Star size={32} />
               </div>
               <h3 className="font-black text-brand-brown mb-2 tracking-tight italic">Top Tier Vendor</h3>
               <p className="text-[10px] font-bold text-brand-brown/40 uppercase tracking-widest leading-relaxed">
                 You are in the <span className="text-brand-orange">Top 5%</span> of vendors in Pune this month.
               </p>
            </div>
         </div>
      </div>

      {/* Cloudinary-style Upload Modal */}
      <AnimatePresence>
        {showUploadModal && (
          <div className="fixed inset-0 bg-brand-brown/80 backdrop-blur-md z-[200] flex items-center justify-center p-6">
            <motion.div 
              initial={{ opacity: 0, scale: 0.9, y: 20 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.9, y: 20 }}
              className="bg-white w-full max-w-2xl rounded-[3rem] overflow-hidden shadow-2xl"
            >
              <div className="p-8 border-b border-brand-cream/50 flex justify-between items-center bg-[#FAF9F6]">
                <div className="flex items-center gap-4">
                  <div className="w-10 h-10 bg-brand-orange text-white rounded-xl flex items-center justify-center">
                    <Upload size={20} />
                  </div>
                  <h3 className="text-2xl font-black text-brand-brown italic">Media Upload</h3>
                </div>
                <button onClick={() => setShowUploadModal(false)} className="p-2 hover:bg-brand-cream/50 rounded-xl">
                  <X size={20} />
                </button>
              </div>
              
              <div className="p-12 text-center">
                {uploadProgress === 0 ? (
                   <div 
                     onClick={() => fileInputRef.current?.click()}
                     className="border-4 border-dashed border-brand-cream/50 rounded-[3rem] p-16 space-y-6 flex flex-col items-center cursor-pointer hover:border-brand-orange/50 hover:bg-brand-orange/5 transition-all group"
                   >
                     <input 
                       type="file" 
                       ref={fileInputRef} 
                       className="hidden" 
                       onChange={handleFileUpload}
                       accept="image/*,video/*"
                     />
                     <div className="w-20 h-20 bg-brand-cream/10 text-brand-brown/20 rounded-[2rem] flex items-center justify-center group-hover:text-brand-orange group-hover:bg-brand-orange/10 transition-all">
                       <ImageIcon size={40} />
                     </div>
                     <div>
                       <h4 className="text-xl font-black text-brand-brown mb-1">Select Media Files</h4>
                       <p className="text-xs font-bold text-brand-brown/40 uppercase tracking-widest">Drag and drop photos or videos here</p>
                     </div>
                     <button className="px-8 py-3 bg-brand-brown text-white rounded-xl text-[10px] font-black uppercase tracking-widest">
                       Browse Files
                     </button>
                   </div>
                ) : (
                  <div className="space-y-8 py-10">
                    <div className="relative w-40 h-40 mx-auto">
                      <svg className="w-full h-full transform -rotate-90">
                        <circle cx="80" cy="80" r="70" stroke="currentColor" strokeWidth="8" fill="transparent" className="text-brand-cream/20" />
                        <motion.circle 
                          cx="80" cy="80" r="70" stroke="currentColor" strokeWidth="8" fill="transparent" strokeDasharray="440" 
                          strokeDashoffset={440 - (440 * uploadProgress) / 100}
                          className="text-brand-orange" 
                        />
                      </svg>
                      <div className="absolute inset-0 flex flex-col items-center justify-center">
                        <span className="text-3xl font-black text-brand-brown italic">{uploadProgress}%</span>
                        <span className="text-[10px] font-black text-brand-brown/40 uppercase tracking-widest">Uploading</span>
                      </div>
                    </div>
                    <p className="text-sm font-bold text-brand-brown/60 italic">Optimizing media for web delivery...</p>
                  </div>
                )}
              </div>
              
              <div className="p-8 bg-[#FAF9F6] border-t border-brand-cream/50 flex justify-between items-center">
                <p className="text-[10px] font-bold text-brand-brown/40 uppercase tracking-widest">Supported: JPG, PNG, MP4 (Max 10MB)</p>
                <button 
                  onClick={() => setShowUploadModal(false)}
                  className="px-6 py-3 text-brand-brown/40 font-black text-[10px] uppercase tracking-widest hover:text-brand-brown transition-colors"
                >
                  Cancel
                </button>
              </div>
            </motion.div>
          </div>
        )}
      </AnimatePresence>
    </div>
  );
}
