import React, { useState, useEffect } from 'react';
import { createPortal } from 'react-dom';
import { motion, AnimatePresence } from 'framer-motion';
import {
  X, MapPin, Star, ShieldCheck, Mail, Phone,
  ImageIcon, CheckCircle2, Sparkles, Camera,
} from 'lucide-react';
import { ProfileData } from '../profileMockData';
import api from '../../../../utils/api';

interface PreviewProfileModalProps {
  isOpen: boolean;
  onClose: () => void;
  profile: ProfileData;
}

export const PreviewProfileModal: React.FC<PreviewProfileModalProps> = ({
  isOpen,
  onClose,
  profile,
}) => {
  const [activeTab, setActiveTab] = useState<'gallery' | 'about' | 'services' | 'reviews'>('gallery');
  const [reviews, setReviews] = useState<Array<{ id: string; customerName: string; rating: number; text: string; date: string }>>([]);

  useEffect(() => {
    if (!isOpen) return;
    api.get('/vendors/me/reviews').then(({ data }) => {
      setReviews((data.reviews || []).map((r: any) => ({
        id: r.id,
        customerName: r.customer_name || 'Customer',
        rating: r.rating,
        text: r.comment || '',
        date: r.created_at,
      })));
    }).catch(() => setReviews([]));
  }, [isOpen]);

  const avgRating = reviews.length
    ? Math.round((reviews.reduce((s, r) => s + r.rating, 0) / reviews.length) * 10) / 10
    : 0;
  const reviewCount = reviews.length;

  const businessName = profile.businessName?.trim() || 'Your Business';
  const category = profile.category?.trim() || 'Vendor';
  const city = profile.city?.trim() || 'Location not set';
  const serviceAreas = profile.serviceAreas || [];
  const portfolioImages = profile.portfolioImages || [];
  const eventTypes = profile.eventTypesCovered || [];

  useEffect(() => {
    if (!isOpen) return;
    const prev = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    return () => {
      document.body.style.overflow = prev;
    };
  }, [isOpen]);

  if (!isOpen) return null;

  const modal = (
    <AnimatePresence>
      <motion.div
        key="preview-overlay"
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        exit={{ opacity: 0 }}
        className="fixed inset-0 z-[500] flex items-center justify-center p-3 sm:p-6"
        role="dialog"
        aria-modal="true"
        aria-label="Profile preview"
      >
        {/* Backdrop */}
        <button
          type="button"
          aria-label="Close preview"
          className="absolute inset-0 bg-[#2a0e05]/70 backdrop-blur-sm"
          onClick={onClose}
        />

        {/* Modal shell — centered, scrollable, never clipped by portal layout */}
        <motion.div
          initial={{ opacity: 0, y: 24, scale: 0.98 }}
          animate={{ opacity: 1, y: 0, scale: 1 }}
          exit={{ opacity: 0, y: 24, scale: 0.98 }}
          transition={{ type: 'spring', damping: 28, stiffness: 320 }}
          className="relative z-10 w-full max-w-4xl max-h-[92vh] flex flex-col bg-[#FFFBF8] rounded-3xl shadow-2xl border border-[#F3E0D6] overflow-hidden"
          onClick={(e) => e.stopPropagation()}
        >
          {/* Top bar */}
          <div className="shrink-0 flex items-center justify-between px-5 py-3.5 bg-white border-b border-[#F3E0D6]">
            <div className="flex items-center gap-2 min-w-0">
              <Sparkles size={16} className="text-[#FF5C35] shrink-0" />
              <span className="text-xs font-bold text-[#5C2D1F]/70 uppercase tracking-wider truncate">
                Customer preview
              </span>
            </div>
            <button
              type="button"
              onClick={onClose}
              className="p-2 rounded-xl text-[#5C2D1F]/50 hover:text-[#5C2D1F] hover:bg-[#FFF5F1] transition-colors"
              title="Close preview"
            >
              <X size={18} />
            </button>
          </div>

          {/* Scrollable body */}
          <div className="flex-1 overflow-y-auto overscroll-contain">
            {/* Cover */}
            <div className="relative h-40 sm:h-48 w-full bg-gradient-to-br from-[#712B13] via-[#5C2D1F] to-[#2a0e05]">
              {portfolioImages.length > 0 ? (
                <>
                  <img
                    src={portfolioImages[profile.coverPhotoIndex || 0]}
                    alt="Cover"
                    className="absolute inset-0 w-full h-full object-cover"
                  />
                  <div className="absolute inset-0 bg-gradient-to-t from-[#2a0e05]/90 via-[#2a0e05]/40 to-transparent" />
                </>
              ) : (
                <div className="absolute inset-0 opacity-30 bg-[radial-gradient(circle_at_30%_20%,#FF5C35_0%,transparent_50%)]" />
              )}
            </div>

            {/* Profile identity — overlaps cover cleanly */}
            <div className="relative px-5 sm:px-8 -mt-14 sm:-mt-16 pb-6">
              <div className="flex flex-col sm:flex-row sm:items-end gap-4 sm:gap-6">
                {/* Avatar */}
                <div className="relative shrink-0 self-start sm:self-auto">
                  {profile.avatarUrl ? (
                    <img
                      src={profile.avatarUrl}
                      alt={businessName}
                      className="w-24 h-24 sm:w-28 sm:h-28 rounded-2xl border-4 border-white shadow-xl object-cover bg-white"
                    />
                  ) : (
                    <div className="w-24 h-24 sm:w-28 sm:h-28 rounded-2xl border-4 border-white shadow-xl bg-[#FFF5F1] text-[#D85A30]/40 flex items-center justify-center">
                      <Camera size={28} />
                    </div>
                  )}
                  <div className="absolute -bottom-1 -right-1 w-8 h-8 bg-emerald-500 text-white rounded-lg flex items-center justify-center border-2 border-white shadow-md">
                    <CheckCircle2 size={14} />
                  </div>
                </div>

                {/* Name & meta */}
                <div className="flex-1 min-w-0 space-y-2 pt-1 sm:pb-1">
                  <div className="flex flex-wrap items-center gap-2">
                    <span className="bg-[#FF5C35] text-white text-[10px] font-bold px-2.5 py-1 rounded-lg uppercase tracking-wide">
                      {category}
                    </span>
                    <span className="inline-flex items-center gap-1 bg-emerald-50 text-emerald-700 text-[10px] font-bold px-2.5 py-1 rounded-lg border border-emerald-100">
                      <ShieldCheck size={11} /> Verified
                    </span>
                  </div>
                  <h1 className="text-xl sm:text-2xl font-black text-[#5C2D1F] tracking-tight leading-tight">
                    {businessName}
                  </h1>
                  <div className="flex flex-wrap items-center gap-x-3 gap-y-1 text-sm text-[#5C2D1F]/60 font-medium">
                    <span className="inline-flex items-center gap-1">
                      <MapPin size={14} className="text-[#FF5C35]" /> {city}
                    </span>
                    <span className="hidden sm:inline text-[#5C2D1F]/30">•</span>
                    <span className="inline-flex items-center gap-1">
                      <Star size={14} className="text-amber-400 fill-amber-400" />
                      {avgRating} ({reviewCount} reviews)
                    </span>
                    {profile.experience > 0 && (
                      <>
                        <span className="hidden sm:inline text-[#5C2D1F]/30">•</span>
                        <span>{profile.experience}+ years experience</span>
                      </>
                    )}
                  </div>
                </div>

                {/* CTA */}
                <div className="shrink-0 w-full sm:w-auto">
                  <button
                    type="button"
                    onClick={() => alert('Enquiry form — demo only')}
                    className="w-full sm:w-auto px-6 py-3 bg-[#FF5C35] hover:bg-[#e54a24] text-white rounded-xl text-sm font-bold shadow-lg shadow-[#FF5C35]/25 transition-all active:scale-[0.98]"
                  >
                    Send enquiry
                  </button>
                </div>
              </div>
            </div>

            {/* Main content grid */}
            <div className="px-5 sm:px-8 pb-8 grid grid-cols-1 lg:grid-cols-[1fr_240px] gap-6 lg:gap-8 items-start">
              {/* Left: tabs + content */}
              <div className="min-w-0 space-y-5">
                <div className="flex gap-1 p-1 bg-white rounded-xl border border-[#F3E0D6] overflow-x-auto">
                  {[
                    { id: 'gallery', label: 'Portfolio' },
                    { id: 'about', label: 'About' },
                    { id: 'services', label: 'Services' },
                    { id: 'reviews', label: 'Reviews' },
                  ].map((t) => (
                    <button
                      key={t.id}
                      type="button"
                      onClick={() => setActiveTab(t.id as typeof activeTab)}
                      className={`flex-1 min-w-[72px] px-3 py-2.5 rounded-lg text-xs font-bold transition-all whitespace-nowrap ${
                        activeTab === t.id
                          ? 'bg-[#FF5C35] text-white shadow-sm'
                          : 'text-[#5C2D1F]/50 hover:text-[#5C2D1F] hover:bg-[#FFF5F1]'
                      }`}
                    >
                      {t.label}
                    </button>
                  ))}
                </div>

                <div className="min-h-[200px]">
                  {activeTab === 'gallery' && (
                    portfolioImages.length > 0 ? (
                      <div className="grid grid-cols-2 sm:grid-cols-3 gap-3">
                        {portfolioImages.map((img, index) => (
                          <div
                            key={index}
                            className="aspect-[4/3] rounded-xl overflow-hidden border border-[#F3E0D6] bg-white shadow-sm relative group"
                          >
                            <img
                              src={img}
                              alt={`Portfolio ${index + 1}`}
                              className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300"
                            />
                            {index === (profile.coverPhotoIndex || 0) && (
                              <span className="absolute top-2 left-2 bg-[#FF5C35] text-white text-[9px] font-bold uppercase px-2 py-0.5 rounded-md">
                                Cover
                              </span>
                            )}
                          </div>
                        ))}
                      </div>
                    ) : (
                      <EmptyBlock icon={ImageIcon} title="No portfolio photos yet" hint="Add photos in the Portfolio tab to showcase your work." />
                    )
                  )}

                  {activeTab === 'about' && (
                    <div className="space-y-4">
                      <div className="bg-white p-5 rounded-2xl border border-[#F3E0D6] shadow-sm">
                        <h3 className="text-xs font-bold text-[#FF5C35] uppercase tracking-wider mb-3">About the business</h3>
                        <p className="text-sm text-[#5C2D1F]/75 leading-relaxed whitespace-pre-wrap">
                          {profile.description?.trim() || 'No description added yet. Tell customers what makes your business special.'}
                        </p>
                      </div>
                      <div className="grid grid-cols-3 gap-3">
                        {[
                          { label: 'Experience', value: `${profile.experience || 0} yrs` },
                          { label: 'Base city', value: city },
                          { label: 'Service radius', value: `${profile.serviceRadius || 50} km` },
                        ].map((stat) => (
                          <div key={stat.label} className="bg-white p-4 rounded-xl border border-[#F3E0D6] text-center">
                            <p className="text-[10px] font-bold text-[#5C2D1F]/40 uppercase tracking-wide mb-1">{stat.label}</p>
                            <p className="text-sm font-black text-[#5C2D1F]">{stat.value}</p>
                          </div>
                        ))}
                      </div>
                    </div>
                  )}

                  {activeTab === 'services' && (
                    <div className="bg-white p-5 rounded-2xl border border-[#F3E0D6] shadow-sm space-y-4">
                      <div className="flex items-start justify-between gap-3">
                        <div>
                          <h3 className="text-base font-black text-[#5C2D1F]">Professional {category} services</h3>
                          <p className="text-sm text-[#5C2D1F]/55 mt-1 leading-relaxed">
                            Custom packages for weddings, corporate events, and private celebrations.
                          </p>
                        </div>
                        <span className="shrink-0 text-[10px] font-bold text-emerald-700 bg-emerald-50 px-2 py-1 rounded-lg border border-emerald-100">
                          Active
                        </span>
                      </div>
                      {eventTypes.length > 0 ? (
                        <div className="flex flex-wrap gap-2">
                          {eventTypes.map((evt) => (
                            <span key={evt} className="px-3 py-1 bg-[#FFF5F1] text-[#5C2D1F] text-xs font-semibold rounded-lg border border-[#F3E0D6]">
                              {evt}
                            </span>
                          ))}
                        </div>
                      ) : (
                        <p className="text-sm text-[#5C2D1F]/45">Event types will appear here once added.</p>
                      )}
                    </div>
                  )}

                  {activeTab === 'reviews' && (
                    <div className="space-y-3">
                      {reviews.length === 0 ? (
                        <p className="text-sm text-[#5C2D1F]/45 text-center py-8">No reviews yet.</p>
                      ) : reviews.map((rev) => (
                        <div key={rev.id} className="bg-white p-4 rounded-2xl border border-[#F3E0D6] shadow-sm">
                          <div className="flex justify-between items-start gap-3 mb-2">
                            <div>
                              <p className="text-sm font-bold text-[#5C2D1F]">{rev.customerName}</p>
                              <p className="text-xs text-[#5C2D1F]/40">{new Date(rev.date).toLocaleDateString()}</p>
                            </div>
                            <div className="flex gap-0.5">
                              {Array.from({ length: 5 }).map((_, i) => (
                                <Star key={i} size={12} className={i < rev.rating ? 'text-amber-400 fill-amber-400' : 'text-[#F3E0D6]'} />
                              ))}
                            </div>
                          </div>
                          <p className="text-sm text-[#5C2D1F]/70 leading-relaxed">&ldquo;{rev.text}&rdquo;</p>
                        </div>
                      ))}
                    </div>
                  )}
                </div>
              </div>

              {/* Right sidebar */}
              <div className="space-y-4 lg:sticky lg:top-0">
                <div className="bg-gradient-to-br from-[#712B13] to-[#5C2D1F] text-white p-5 rounded-2xl shadow-lg text-center">
                  <ShieldCheck className="mx-auto text-[#FFB899] mb-2" size={28} />
                  <h3 className="font-black text-sm uppercase tracking-wide">Infiesta verified</h3>
                  <p className="text-xs text-white/60 mt-2 leading-relaxed">
                    Identity and business documents reviewed by our team.
                  </p>
                </div>

                <div className="bg-white p-4 rounded-2xl border border-[#F3E0D6] shadow-sm space-y-3">
                  <p className="text-[10px] font-bold text-[#5C2D1F]/40 uppercase tracking-wider border-b border-[#F3E0D6] pb-2">
                    Contact
                  </p>
                  <ContactRow icon={Mail} label={profile.email || 'Email not set'} />
                  <ContactRow icon={Phone} label={`${profile.phonePrefix || '+91'} ${profile.phone || '—'}`} />
                  <ContactRow icon={MapPin} label={`${city} · ${profile.serviceRadius || 50} km radius`} />
                </div>

                {serviceAreas.length > 0 && (
                  <div className="bg-white p-4 rounded-2xl border border-[#F3E0D6] shadow-sm">
                    <p className="text-[10px] font-bold text-[#5C2D1F]/40 uppercase tracking-wider mb-3">
                      Service areas
                    </p>
                    <div className="flex flex-wrap gap-1.5">
                      {serviceAreas.map((area) => (
                        <span key={area} className="px-2.5 py-1 bg-[#FFF5F1] text-[#5C2D1F] text-xs font-semibold rounded-lg border border-[#F3E0D6]">
                          {area}
                        </span>
                      ))}
                    </div>
                  </div>
                )}
              </div>
            </div>
          </div>
        </motion.div>
      </motion.div>
    </AnimatePresence>
  );

  return createPortal(modal, document.body);
};

function ContactRow({ icon: Icon, label }: { icon: React.ElementType; label: string }) {
  return (
    <div className="flex items-center gap-2.5 text-sm text-[#5C2D1F]/75 min-w-0">
      <Icon size={15} className="text-[#FF5C35] shrink-0" />
      <span className="truncate font-medium">{label}</span>
    </div>
  );
}

function EmptyBlock({
  icon: Icon,
  title,
  hint,
}: {
  icon: React.ElementType;
  title: string;
  hint: string;
}) {
  return (
    <div className="py-14 px-6 text-center bg-white rounded-2xl border border-dashed border-[#F3E0D6]">
      <Icon className="mx-auto mb-3 text-[#F3E0D6]" size={32} />
      <p className="text-sm font-bold text-[#5C2D1F]/70">{title}</p>
      <p className="text-xs text-[#5C2D1F]/45 mt-1 max-w-xs mx-auto">{hint}</p>
    </div>
  );
}
