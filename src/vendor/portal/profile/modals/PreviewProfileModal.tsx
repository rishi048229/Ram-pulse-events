import React, { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { 
  X, MapPin, Star, ShieldCheck, Mail, Phone, Users, Award, 
  ImageIcon, Calendar, CheckCircle2, StarHalf, FileText
} from 'lucide-react';
import { ProfileData, MOCK_REVIEWS } from '../profileMockData';

interface PreviewProfileModalProps {
  isOpen: boolean;
  onClose: () => void;
  profile: ProfileData;
}

export const PreviewProfileModal: React.FC<PreviewProfileModalProps> = ({
  isOpen,
  onClose,
  profile
}) => {
  const [activeTab, setActiveTab] = useState<'gallery' | 'about' | 'services' | 'reviews'>('gallery');
  const avStyles = { bg: 'bg-[#FFF0E6]', text: 'text-[#D85A30]', border: 'border-[#FFD5CC]' };

  // Calculate stars average and count
  const allReviews = [...MOCK_REVIEWS];
  const avgRating = 4.8;

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 bg-slate-900/80 backdrop-blur-md z-[200] overflow-y-auto p-4 md:p-10 select-text flex justify-center items-start">
      <motion.div 
        initial={{ opacity: 0, scale: 0.96, y: 30 }}
        animate={{ opacity: 1, scale: 1, y: 0 }}
        exit={{ opacity: 0, scale: 0.96, y: 30 }}
        className="bg-[#FAFAFA] w-full max-w-5xl rounded-[2rem] shadow-2xl overflow-hidden border border-slate-200/50 flex flex-col relative"
      >
        {/* Floating Close Button */}
        <button 
          onClick={onClose}
          className="absolute top-5 right-5 p-2 bg-black/60 hover:bg-black/80 text-white rounded-full transition-all border border-white/20 z-[220]"
          title="Close Preview"
        >
          <X size={18} />
        </button>

        {/* 1. HERO BANNER COVER PHOTO */}
        <div className="relative h-[280px] w-full shrink-0 bg-slate-900">
          {profile.portfolioImages && profile.portfolioImages.length > 0 ? (
            <img 
              src={profile.portfolioImages[profile.coverPhotoIndex || 0]} 
              alt="Cover Photo" 
              className="w-full h-full object-cover opacity-85"
            />
          ) : (
            <div className="w-full h-full bg-gradient-to-br from-[#712B13] to-[#2a0e05]" />
          )}
          <div className="absolute inset-0 bg-gradient-to-t from-slate-950 via-slate-950/20 to-transparent" />
          
          {/* Public Title and Category Pills inside Hero */}
          <div className="absolute inset-x-0 bottom-0 p-6 md:p-8 flex flex-col md:flex-row items-end justify-between gap-6 translate-y-16">
            <div className="flex items-end gap-5">
              
              {/* Profile Avatar */}
              <div className="relative shrink-0">
                {profile.avatarUrl ? (
                  <img 
                    src={profile.avatarUrl} 
                    alt={profile.businessName} 
                    className="w-32 h-32 rounded-3xl border-4 border-white shadow-2xl object-cover bg-white"
                  />
                ) : (
                  <div className={`w-32 h-32 rounded-3xl border-4 border-white shadow-2xl flex items-center justify-center text-4xl font-extrabold ${avStyles.bg} ${avStyles.text} ${avStyles.border}`}>
                    {profile.businessName.slice(0, 2).toUpperCase()}
                  </div>
                )}
                <div className="absolute -bottom-1 -right-1 w-9 h-9 bg-emerald-500 text-white rounded-xl flex items-center justify-center border-4 border-white shadow-lg">
                  <CheckCircle2 size={16} />
                </div>
              </div>

              {/* Title & Info */}
              <div className="space-y-1.5 pb-2 text-slate-800 md:text-white">
                <div className="flex items-center gap-2">
                  <span className="bg-[#D85A30] text-white text-[8px] font-black px-2.5 py-0.5 rounded uppercase tracking-widest shadow-sm">
                    {profile.category.toUpperCase()}
                  </span>
                  <div className="hidden md:flex items-center gap-1 bg-emerald-500/20 text-emerald-400 text-[8px] font-black px-2.5 py-0.5 rounded uppercase tracking-widest border border-emerald-500/20">
                    <ShieldCheck size={9} /> Verified Partner
                  </div>
                </div>
                <h1 className="text-2xl md:text-3xl font-black md:text-white text-slate-900 tracking-tight leading-none drop-shadow-sm md:drop-shadow-lg">
                  {profile.businessName || 'Business Name'}
                </h1>
                <div className="flex items-center gap-3 text-xs text-slate-500 md:text-slate-200">
                  <span className="flex items-center gap-1 font-bold">
                    <MapPin size={13} className="text-[#D85A30]" /> {profile.city || 'Pune'}
                  </span>
                  <span>•</span>
                  <span className="flex items-center gap-1 font-bold">
                    <Star size={13} className="text-yellow-400 fill-yellow-400" /> {avgRating} ({allReviews.length} Reviews)
                  </span>
                </div>
              </div>
            </div>

            {/* Quick action placeholders for customers */}
            <div className="flex items-center gap-2 pb-2 shrink-0 self-start md:self-end">
              <button 
                onClick={() => alert('Customer Enquiry Form Opened (Demo)')}
                className="px-5 py-2.5 bg-[#D85A30] hover:bg-[#c24e28] text-white rounded-xl text-[10px] font-black uppercase tracking-wider transition-all shadow-md shadow-[#D85A30]/25"
              >
                Send Enquiry
              </button>
            </div>
          </div>
        </div>

        {/* 2. PUBLIC BODY CONTENT (GRID WRAPPER) */}
        <div className="mt-24 p-6 md:p-8 grid grid-cols-1 md:grid-cols-[1fr_260px] gap-8">
          
          {/* Main profile section */}
          <div className="space-y-6">
            
            {/* Inner navigation Tabs */}
            <div className="flex gap-6 border-b border-slate-200/60 pb-3">
              {[
                { id: 'gallery', label: 'Portfolio' },
                { id: 'about', label: 'About Us' },
                { id: 'services', label: 'Services' },
                { id: 'reviews', label: 'Reviews' },
              ].map(t => (
                <button
                  key={t.id}
                  onClick={() => setActiveTab(t.id as any)}
                  className={`relative pb-2.5 text-[10px] font-bold uppercase tracking-wider transition-all ${
                    activeTab === t.id ? 'text-slate-900 font-extrabold' : 'text-slate-400 hover:text-slate-700'
                  }`}
                >
                  {t.label}
                  {activeTab === t.id && (
                    <motion.div layoutId="previewActiveTab" className="absolute bottom-0 left-0 right-0 h-1 bg-[#D85A30] rounded-full" />
                  )}
                </button>
              ))}
            </div>

            {/* Tab Contents */}
            <div className="min-h-[220px]">
              
              {/* A. GALLERY VIEW */}
              {activeTab === 'gallery' && (
                <div className="grid grid-cols-2 sm:grid-cols-3 gap-4">
                  {profile.portfolioImages && profile.portfolioImages.length > 0 ? (
                    profile.portfolioImages.map((img, index) => (
                      <div 
                        key={index}
                        className="aspect-[4/3] rounded-2xl overflow-hidden border border-slate-200/50 shadow-sm relative group cursor-pointer bg-slate-100"
                      >
                        <img 
                          src={img} 
                          alt={`Portfolio Item ${index}`}
                          className="w-full h-full object-cover transition-transform duration-500 group-hover:scale-105"
                        />
                        {index === profile.coverPhotoIndex && (
                          <span className="absolute top-2 left-2 bg-[#D85A30] text-white text-[8px] font-black uppercase tracking-wider px-2 py-0.5 rounded shadow-md">
                            Cover Photo
                          </span>
                        )}
                      </div>
                    ))
                  ) : (
                    <div className="col-span-full py-12 text-center text-slate-400">
                      <ImageIcon className="mx-auto mb-2 text-slate-300" size={28} />
                      <p className="text-xs font-semibold uppercase tracking-wider">No photos uploaded</p>
                    </div>
                  )}
                </div>
              )}

              {/* B. ABOUT VIEW */}
              {activeTab === 'about' && (
                <div className="space-y-6">
                  <div className="bg-white p-5 rounded-2xl border border-slate-200/40 shadow-sm space-y-3">
                    <h3 className="font-extrabold text-[#D85A30] text-xs uppercase tracking-wider">Business Biography</h3>
                    <p className="text-slate-600 text-xs font-medium leading-relaxed whitespace-pre-wrap">
                      {profile.description || 'No business description provided yet.'}
                    </p>
                  </div>
                  
                  {/* Grid details */}
                  <div className="grid grid-cols-3 gap-4">
                    <div className="bg-white p-3.5 rounded-xl border border-slate-100 text-center">
                      <span className="text-[8px] text-slate-400 font-bold uppercase tracking-wider block mb-0.5">Experience</span>
                      <span className="text-slate-800 font-extrabold text-xs">{profile.experience} Years</span>
                    </div>
                    <div className="bg-white p-3.5 rounded-xl border border-slate-100 text-center">
                      <span className="text-[8px] text-slate-400 font-bold uppercase tracking-wider block mb-0.5">Location Base</span>
                      <span className="text-slate-800 font-extrabold text-xs">{profile.city}</span>
                    </div>
                    <div className="bg-white p-3.5 rounded-xl border border-slate-100 text-center">
                      <span className="text-[8px] text-slate-400 font-bold uppercase tracking-wider block mb-0.5">Service Area</span>
                      <span className="text-slate-800 font-extrabold text-xs">Up to {profile.serviceRadius} KM</span>
                    </div>
                  </div>
                </div>
              )}

              {/* C. SERVICES VIEW */}
              {activeTab === 'services' && (
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div className="bg-white p-5 rounded-2xl border border-slate-200/40 shadow-sm space-y-3">
                    <div className="flex justify-between items-start">
                      <div className="w-10 h-10 bg-[#D85A30]/10 text-[#D85A30] rounded-xl flex items-center justify-center">
                        <CheckCircle2 size={20} />
                      </div>
                      <span className="text-[9px] text-[#D85A30] font-black uppercase bg-[#D85A30]/5 px-2 py-0.5 rounded">
                        Active Category
                      </span>
                    </div>
                    <h4 className="font-extrabold text-slate-900 text-sm italic">
                      Professional {profile.category} Services
                    </h4>
                    <p className="text-slate-500 text-[11px] leading-relaxed font-medium">
                      Provides customizable catering, buffet setups, food preparation counters, and dedicated logistics coordinators for all event scales.
                    </p>
                    <div className="pt-2 flex flex-wrap gap-1">
                      {profile.eventTypesCovered.map((evt, idx) => (
                        <span key={idx} className="px-2 py-0.5 bg-slate-100 rounded text-slate-600 text-[8px] font-bold uppercase tracking-wider border border-slate-200/40">
                          {evt}
                        </span>
                      ))}
                    </div>
                  </div>
                </div>
              )}

              {/* D. REVIEWS VIEW */}
              {activeTab === 'reviews' && (
                <div className="space-y-4">
                  {allReviews.map(rev => (
                    <div key={rev.id} className="bg-white p-4 rounded-2xl border border-slate-100 shadow-sm space-y-3">
                      <div className="flex justify-between items-start">
                        <div>
                          <span className="text-xs font-bold text-slate-800 block">{rev.customerName}</span>
                          <span className="text-[9px] text-slate-400 font-medium block mt-0.5">{rev.date}</span>
                        </div>
                        <div className="flex items-center gap-0.5 text-yellow-400">
                          {Array.from({ length: 5 }).map((_, starI) => (
                            <Star key={starI} size={11} className={starI < rev.rating ? 'fill-yellow-400' : 'text-slate-200'} />
                          ))}
                        </div>
                      </div>
                      <p className="text-slate-600 text-[11px] font-medium leading-relaxed italic">
                        "{rev.text}"
                      </p>
                      
                      {rev.reply && (
                        <div className="bg-slate-50 p-3 rounded-xl border border-slate-100 text-[10px] space-y-1">
                          <span className="font-black text-[#D85A30] uppercase tracking-wider block">
                            Reply from Vendor:
                          </span>
                          <p className="text-slate-600 font-semibold italic leading-relaxed">
                            "{rev.reply}"
                          </p>
                        </div>
                      )}
                    </div>
                  ))}
                </div>
              )}

            </div>
          </div>

          {/* Right quick details panel */}
          <div className="space-y-5 shrink-0">
            
            {/* Verified Trust badge */}
            <div className="bg-[#712B13] text-white p-4.5 rounded-2xl shadow-md text-center space-y-1.5 relative overflow-hidden">
              <ShieldCheck className="mx-auto text-orange-400" size={24} />
              <h3 className="font-extrabold text-[12px] uppercase tracking-wider text-white italic">
                Infiesta Verified
              </h3>
              <p className="text-[9px] text-white/50 leading-relaxed font-semibold">
                Official documents, bank accounts, and commercial logistics have been verified by our security panel.
              </p>
            </div>

            {/* Quick Contact Info */}
            <div className="bg-white p-4 rounded-xl border border-slate-100 shadow-sm space-y-3.5">
              <span className="text-[10px] font-black text-slate-400 uppercase tracking-widest block pb-1 border-b border-slate-100">
                Contact Business
              </span>
              <div className="space-y-2 text-[11px] font-semibold text-slate-600">
                <div className="flex items-center gap-2">
                  <Mail size={13} className="text-[#D85A30]" />
                  <span className="truncate">{profile.email}</span>
                </div>
                <div className="flex items-center gap-2">
                  <Phone size={13} className="text-[#D85A30]" />
                  <span>{profile.phonePrefix} {profile.phone}</span>
                </div>
                <div className="flex items-center gap-2">
                  <MapPin size={13} className="text-[#D85A30]" />
                  <span>Serving {profile.city} (+ {profile.serviceRadius} KM)</span>
                </div>
              </div>
            </div>

            {/* Coverage Tag lists */}
            <div className="bg-white p-4 rounded-xl border border-slate-100 shadow-sm space-y-2.5">
              <span className="text-[10px] font-black text-slate-400 uppercase tracking-widest block">
                Local Coverage Areas
              </span>
              <div className="flex flex-wrap gap-1">
                {profile.serviceAreas.map((area, index) => (
                  <span key={index} className="px-2 py-0.5 bg-slate-50 text-slate-500 rounded text-[9px] font-bold border border-slate-100">
                    {area}
                  </span>
                ))}
              </div>
            </div>

          </div>
        </div>

      </motion.div>
    </div>
  );
};
