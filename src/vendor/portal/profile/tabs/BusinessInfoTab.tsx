import React, { useRef, useState } from 'react';
import { 
  Camera, Eye, EyeOff, Instagram, Youtube, Facebook, Globe, Shield, CreditCard, Loader2
} from 'lucide-react';
import { ProfileData } from '../profileMockData';
import { CATEGORIES, BUSINESS_TYPES } from '../../../constants/vendorOptions';
import { useVendor } from '../../../VendorContext';
import api from '../../../../utils/api';

interface BusinessInfoTabProps {
  values: ProfileData;
  setFieldValue: (field: keyof ProfileData, value: any) => void;
  errors: Record<string, string>;
}

export const BusinessInfoTab: React.FC<BusinessInfoTabProps> = ({
  values,
  setFieldValue,
  errors
}) => {
  const fileInputRef = useRef<HTMLInputElement>(null);
  const [showAadhaar, setShowAadhaar] = useState(false);
  const [uploadingAvatar, setUploadingAvatar] = useState(false);
  const { updateVendorProfile } = useVendor();

  const handleAvatarChange = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    const preview = URL.createObjectURL(file);
    setFieldValue('avatarUrl', preview);
    setUploadingAvatar(true);

    try {
      const formData = new FormData();
      formData.append('profile_image', file);
      const { data } = await api.put('/vendors/me/profile', formData);
      if (data.vendor) {
        updateVendorProfile(data.vendor);
        if (data.vendor.profile_image_url) {
          setFieldValue('avatarUrl', data.vendor.profile_image_url);
        }
      }
    } catch (err) {
      console.error('Avatar upload failed:', err);
      alert('Could not save profile photo. Try again.');
      setFieldValue('avatarUrl', '');
    } finally {
      setUploadingAvatar(false);
      if (fileInputRef.current) fileInputRef.current.value = '';
    }
  };

  // Mask Aadhaar number: e.g. "•••• •••• 9012"
  const maskAadhaar = (num: string) => {
    if (!num) return '';
    if (num.length < 4) return num;
    return `•••• •••• ${num.slice(-4)}`;
  };

  const handlePanChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    setFieldValue('panNumber', e.target.value.toUpperCase());
  };

  const toggleSocialConnect = (platform: 'instagram' | 'facebook' | 'youtube' | 'website') => {
    const connectedField = `${platform}Connected` as keyof ProfileData;
    const urlField = `${platform}Url` as keyof ProfileData;
    const isCurrentlyConnected = values[connectedField];

    if (isCurrentlyConnected) {
      if (confirm(`Are you sure you want to disconnect your ${platform} account?`)) {
        setFieldValue(connectedField, false);
        setFieldValue(urlField, '');
      }
    } else {
      let defaultUrl = '';
      if (platform === 'instagram') defaultUrl = 'https://instagram.com/';
      if (platform === 'facebook') defaultUrl = 'https://facebook.com/';
      if (platform === 'youtube') defaultUrl = 'https://youtube.com/';
      if (platform === 'website') defaultUrl = 'https://';
      
      setFieldValue(connectedField, true);
      setFieldValue(urlField, defaultUrl);
    }
  };

  return (
    <div className="space-y-6">
      
      {/* CARD 1: PROFILE IDENTITY */}
      <div className="bg-white p-5 rounded-2xl border border-slate-100 shadow-sm space-y-6">
        
        {/* Header section with photo upload */}
        <div className="flex flex-col sm:flex-row items-center gap-5 pb-5 border-b border-slate-50">
          <div className="relative group shrink-0">
            {values.avatarUrl ? (
              <img 
                src={values.avatarUrl} 
                alt="" 
                className="w-20 h-20 rounded-2xl object-cover border border-slate-200"
              />
            ) : (
              <div className="w-20 h-20 rounded-2xl bg-[#FFF5F1] border border-dashed border-[#F3E0D6] flex items-center justify-center text-[#D85A30]/50">
                <Camera size={22} />
              </div>
            )}
            <button 
              type="button"
              onClick={() => fileInputRef.current?.click()}
              disabled={uploadingAvatar}
              className="absolute -bottom-1 -right-1 w-7 h-7 bg-[#D85A30] text-white rounded-lg flex items-center justify-center border-2 border-white shadow-md disabled:opacity-60"
              title="Upload photo"
            >
              {uploadingAvatar ? <Loader2 size={13} className="animate-spin" /> : <Camera size={13} />}
            </button>
            <input 
              type="file" 
              ref={fileInputRef} 
              className="hidden" 
              accept="image/*"
              onChange={handleAvatarChange}
            />
          </div>
          
          <div className="text-center sm:text-left space-y-1">
            <h3 className="font-extrabold text-slate-800 text-sm tracking-tight italic">
              Profile Identity
            </h3>
            <p className="text-[10px] font-bold text-slate-400 uppercase tracking-widest leading-relaxed">
              Visible to customers as your primary business representative.
            </p>
          </div>
        </div>

        {/* 2-Column Editable Inputs Grid */}
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 text-xs font-semibold">
          
          {/* Business Name */}
          <div className="space-y-1">
            <label className="text-[9px] font-black text-slate-400 uppercase tracking-wider block ml-1">
              Business Name *
            </label>
            <input 
              type="text" 
              className={`w-full bg-slate-50/70 border rounded-xl px-3.5 py-2.5 text-slate-800 focus:bg-white focus:outline-none focus:ring-2 focus:ring-orange-400 transition-all ${
                errors.businessName ? 'border-red-500 bg-red-50/20' : 'border-slate-200/70'
              }`}
              value={values.businessName}
              onChange={(e) => setFieldValue('businessName', e.target.value)}
              placeholder="e.g. Royal Caterers"
            />
            {errors.businessName && (
              <p className="text-[9px] font-black text-red-500 tracking-wider mt-0.5 ml-1 uppercase">{errors.businessName}</p>
            )}
          </div>

          {/* Contact phone */}
          <div className="space-y-1">
            <label className="text-[9px] font-black text-slate-400 uppercase tracking-wider block ml-1">
              Contact Phone *
            </label>
            <div className="flex gap-1.5">
              <select 
                className="bg-slate-50/70 border border-slate-200/70 rounded-xl px-2 py-2 text-slate-700 font-bold focus:outline-none focus:ring-2 focus:ring-orange-400 shrink-0"
                value={values.phonePrefix}
                onChange={(e) => setFieldValue('phonePrefix', e.target.value)}
              >
                <option value="+91">🇮🇳 +91</option>
                <option value="+1">🇺🇸 +1</option>
                <option value="+44">🇬🇧 +44</option>
              </select>
              <input 
                type="tel" 
                className={`w-full bg-slate-50/70 border rounded-xl px-3.5 py-2.5 text-slate-800 focus:bg-white focus:outline-none focus:ring-2 focus:ring-orange-400 transition-all ${
                  errors.phone ? 'border-red-500 bg-red-50/20' : 'border-slate-200/70'
                }`}
                value={values.phone}
                onChange={(e) => setFieldValue('phone', e.target.value)}
                placeholder="10 digit number"
              />
            </div>
            {errors.phone && (
              <p className="text-[9px] font-black text-red-500 tracking-wider mt-0.5 ml-1 uppercase">{errors.phone}</p>
            )}
          </div>

          {/* Business Email */}
          <div className="space-y-1">
            <label className="text-[9px] font-black text-slate-400 uppercase tracking-wider block ml-1">
              Business Email *
            </label>
            <input 
              type="email" 
              className={`w-full bg-slate-50/70 border rounded-xl px-3.5 py-2.5 text-slate-800 focus:bg-white focus:outline-none focus:ring-2 focus:ring-orange-400 transition-all ${
                errors.email ? 'border-red-500 bg-red-50/20' : 'border-slate-200/70'
              }`}
              value={values.email}
              onChange={(e) => setFieldValue('email', e.target.value)}
              placeholder="e.g. rajesh@email.com"
            />
            {errors.email && (
              <p className="text-[9px] font-black text-red-500 tracking-wider mt-0.5 ml-1 uppercase">{errors.email}</p>
            )}
          </div>

          {/* City Location */}
          <div className="space-y-1">
            <label className="text-[9px] font-black text-slate-400 uppercase tracking-wider block ml-1">
              City / Location *
            </label>
            <input 
              type="text" 
              className={`w-full bg-slate-50/70 border rounded-xl px-3.5 py-2.5 text-slate-800 focus:bg-white focus:outline-none focus:ring-2 focus:ring-orange-400 transition-all ${
                errors.city ? 'border-red-500 bg-red-50/20' : 'border-slate-200/70'
              }`}
              value={values.city}
              onChange={(e) => setFieldValue('city', e.target.value)}
              placeholder="e.g. Pune"
            />
            {errors.city && (
              <p className="text-[9px] font-black text-red-500 tracking-wider mt-0.5 ml-1 uppercase">{errors.city}</p>
            )}
          </div>

          {/* Aadhaar (Masked with Visibility Toggle) */}
          <div className="space-y-1">
            <label className="text-[9px] font-black text-slate-400 uppercase tracking-wider block ml-1 flex items-center gap-1">
              <Shield size={10} className="text-[#D85A30]" /> Aadhaar Number (12 Digits)
            </label>
            <div className="relative">
              <input 
                type={showAadhaar ? 'text' : 'password'} 
                className={`w-full bg-slate-50/70 border border-slate-200/70 rounded-xl px-3.5 py-2.5 pr-10 text-slate-800 focus:bg-white focus:outline-none focus:ring-2 focus:ring-orange-400 transition-all ${
                  errors.aadhaarNumber ? 'border-red-500 bg-red-50/20' : ''
                }`}
                value={values.aadhaarNumber}
                onChange={(e) => setFieldValue('aadhaarNumber', e.target.value)}
                placeholder="12 digit number"
              />
              <button
                type="button"
                onClick={() => setShowAadhaar(!showAadhaar)}
                className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-600"
              >
                {showAadhaar ? <EyeOff size={16} /> : <Eye size={16} />}
              </button>
            </div>
            {values.aadhaarNumber && !showAadhaar && (
              <span className="text-[9px] font-bold text-slate-400 uppercase tracking-widest block mt-0.5 ml-1 select-none">
                Masked: {maskAadhaar(values.aadhaarNumber)}
              </span>
            )}
            {errors.aadhaarNumber && (
              <p className="text-[9px] font-black text-red-500 tracking-wider mt-0.5 ml-1 uppercase">{errors.aadhaarNumber}</p>
            )}
          </div>

          {/* PAN Number (Enforce Uppercase) */}
          <div className="space-y-1">
            <label className="text-[9px] font-black text-slate-400 uppercase tracking-wider block ml-1 flex items-center gap-1">
              <CreditCard size={10} className="text-[#D85A30]" /> PAN Card ID (Uppercase)
            </label>
            <input 
              type="text" 
              className={`w-full bg-slate-50/70 border border-slate-200/70 rounded-xl px-3.5 py-2.5 text-slate-800 focus:bg-white focus:outline-none focus:ring-2 focus:ring-orange-400 transition-all ${
                errors.panNumber ? 'border-red-500 bg-red-50/20' : ''
              }`}
              value={values.panNumber}
              onChange={handlePanChange}
              placeholder="e.g. ABCDE1234F"
            />
            {errors.panNumber && (
              <p className="text-[9px] font-black text-red-500 tracking-wider mt-0.5 ml-1 uppercase">{errors.panNumber}</p>
            )}
          </div>

          {/* Category Dropdown */}
          <div className="space-y-1">
            <label className="text-[9px] font-black text-slate-400 uppercase tracking-wider block ml-1">
              Business Category
            </label>
            <select
              className="w-full bg-slate-50/70 border border-slate-200/70 rounded-xl px-3.5 py-2.5 text-slate-800 font-bold focus:outline-none focus:ring-2 focus:ring-orange-400 transition-all"
              value={values.category}
              onChange={(e) => setFieldValue('category', e.target.value)}
            >
              <option value="">Select category</option>
              {CATEGORIES.map((cat) => (
                <option key={cat} value={cat}>{cat}</option>
              ))}
            </select>
          </div>

          {/* Business Type Dropdown */}
          <div className="space-y-1">
            <label className="text-[9px] font-black text-slate-400 uppercase tracking-wider block ml-1">
              Business Type
            </label>
            <select
              className="w-full bg-slate-50/70 border border-slate-200/70 rounded-xl px-3.5 py-2.5 text-slate-800 font-bold focus:outline-none focus:ring-2 focus:ring-orange-400 transition-all"
              value={values.businessType}
              onChange={(e) => setFieldValue('businessType', e.target.value)}
            >
              <option value="">Select business type</option>
              {BUSINESS_TYPES.map((type) => (
                <option key={type} value={type}>{type}</option>
              ))}
            </select>
          </div>

          {/* Years in Business */}
          <div className="space-y-1">
            <label className="text-[9px] font-black text-slate-400 uppercase tracking-wider block ml-1">
              Years in Business
            </label>
            <input 
              type="number" 
              min="0"
              className="w-full bg-slate-50/70 border border-slate-200/70 rounded-xl px-3.5 py-2.5 text-slate-800 focus:bg-white focus:outline-none focus:ring-2 focus:ring-orange-400 transition-all"
              value={values.experience}
              onChange={(e) => setFieldValue('experience', parseInt(e.target.value) || 0)}
              placeholder="e.g. 5"
            />
          </div>

        </div>

        {/* Business Description (Full Width TextArea) */}
        <div className="space-y-1 text-xs font-semibold">
          <div className="flex justify-between items-center px-1">
            <label className="text-[9px] font-black text-slate-400 uppercase tracking-wider block">
              Business Description
            </label>
            <span className={`text-[9px] font-bold ${
              (values.description?.length || 0) > 480 ? 'text-red-500' : 'text-slate-400'
            }`}>
              {values.description?.length || 0} / 500 characters
            </span>
          </div>
          <textarea 
            rows={4}
            maxLength={500}
            className="w-full bg-slate-50/70 border border-slate-200/70 rounded-xl px-3.5 py-2.5 text-slate-800 focus:bg-white focus:outline-none focus:ring-2 focus:ring-orange-400 transition-all resize-none leading-relaxed"
            value={values.description}
            onChange={(e) => setFieldValue('description', e.target.value)}
            placeholder="Write a brief overview of your special services, cuisines, setups..."
          />
        </div>

      </div>

      {/* CARD 2: SOCIAL & WEB PRESENCE */}
      <div className="bg-white p-5 rounded-2xl border border-slate-100 shadow-sm space-y-4">
        <div className="pb-3 border-b border-slate-50">
          <h3 className="font-extrabold text-slate-800 text-sm tracking-tight italic">
            Social & Web Presence
          </h3>
          <p className="text-[10px] font-bold text-slate-400 uppercase tracking-widest leading-relaxed mt-0.5">
            Boost customer trust by linking your digital channels.
          </p>
        </div>

        {/* Connected channel list rows */}
        <div className="space-y-3">
          {[
            { id: 'instagram', label: 'Instagram', icon: Instagram, prefix: values.instagramConnected, url: values.instagramUrl },
            { id: 'facebook', label: 'Facebook', icon: Facebook, prefix: values.facebookConnected, url: values.facebookUrl },
            { id: 'youtube', label: 'YouTube', icon: Youtube, prefix: values.youtubeConnected, url: values.youtubeUrl },
            { id: 'website', label: 'Website / Portfolio', icon: Globe, prefix: values.websiteConnected, url: values.websiteUrl }
          ].map(social => (
            <div 
              key={social.id} 
              className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3 p-3 bg-slate-50 rounded-xl border border-slate-200/40 text-xs font-semibold"
            >
              <div className="flex items-center gap-2.5 min-w-0 flex-1 w-full">
                <social.icon size={16} className="text-[#D85A30] shrink-0" />
                
                {social.prefix ? (
                  <input 
                    type="text" 
                    className="flex-1 bg-white border border-slate-200 rounded-lg px-2.5 py-1.5 text-slate-700 outline-none focus:ring-2 focus:ring-orange-400 focus:border-orange-400 text-xs font-medium"
                    value={social.url}
                    onChange={(e) => setFieldValue(`${social.id}Url` as any, e.target.value)}
                    placeholder={`${social.label} Profile URL`}
                  />
                ) : (
                  <span className="text-slate-400 font-medium uppercase tracking-wider text-[10px]">
                    {social.label} Disconnected
                  </span>
                )}
              </div>

              <div className="flex items-center gap-2 shrink-0 self-end sm:self-center">
                {social.prefix && (
                  <span className="bg-emerald-50 text-emerald-700 border border-emerald-100 text-[8px] font-black px-2 py-0.5 rounded uppercase tracking-wider leading-none shadow-sm">
                    Connected
                  </span>
                )}
                
                <button
                  onClick={() => toggleSocialConnect(social.id as any)}
                  className={`px-3 py-1.5 rounded-lg text-[9px] font-black uppercase tracking-wider transition-all border ${
                    social.prefix 
                      ? 'bg-white border-slate-200 text-slate-500 hover:text-red-500 hover:bg-red-50 hover:border-red-200' 
                      : 'bg-[#D85A30] text-white hover:bg-[#c24e28] border-transparent shadow-sm'
                  }`}
                >
                  {social.prefix ? 'Disconnect' : 'Connect'}
                </button>
              </div>
            </div>
          ))}
        </div>
      </div>

    </div>
  );
};
