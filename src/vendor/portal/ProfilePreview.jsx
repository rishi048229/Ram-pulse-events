import React, { useState, useEffect, useRef } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { 
  MapPin, Star, ShieldCheck, Mail, Phone, 
  Camera, ArrowLeft, Heart, Share2,
  CheckCircle2, Image as ImageIcon,
  ChevronRight, Instagram, Facebook, Twitter, 
  Edit2, Check, X, Users, Award, Clock
} from 'lucide-react';
import { useNavigate } from 'react-router-dom';
import { useVendor } from '../VendorContext';

export default function ProfilePreview() {
  const { vendor, updateVendorProfile } = useVendor();
  const navigate = useNavigate();
  const fileInputRef = useRef(null);
  const avatarInputRef = useRef(null);
  const [uploading, setUploading] = useState(false);
  const [uploadingAvatar, setUploadingAvatar] = useState(false);
  
  // Inline Editing State
  const [editMode, setEditMode] = useState({
    header: false,
    about: false,
    radius: false,
    stats: false,
  });

  const [editedDetails, setEditedDetails] = useState({
    business_name: vendor?.business_name || '',
    city: vendor?.city || '',
    description: vendor?.description || '',
    service_radius: vendor?.service_radius || 50,
    experience: vendor?.experience || 0,
    min_guests: vendor?.min_guests || 0,
    max_guests: vendor?.max_guests || 1000,
  });

  const [availability, setAvailability] = useState([]);
  const [currentMonth, setCurrentMonth] = useState(new Date());

  // Sync state with vendor context
  useEffect(() => {
    if (vendor) {
      setEditedDetails({
        business_name: vendor.business_name || '',
        city: vendor.city || '',
        description: vendor.description || '',
        service_radius: vendor.service_radius || 50,
        experience: vendor.experience || 0,
        min_guests: vendor.min_guests || 0,
        max_guests: vendor.max_guests || 1000,
      });
    }
  }, [vendor]);

  const handleEditToggle = (section) => {
    setEditMode(prev => ({ ...prev, [section]: !prev[section] }));
  };

  const handleInputChange = (e) => {
    const { name, value } = e.target;
    setEditedDetails(prev => ({ ...prev, [name]: value }));
  };

  const handleSave = async (section) => {
    try {
      setUploading(true);
      const response = await fetch('http://localhost:5000/api/vendors/me/profile', {
        method: 'PUT',
        headers: {
          'Authorization': `Bearer ${localStorage.getItem('token')}`,
          'Content-Type': 'application/json'
        },
        body: JSON.stringify(editedDetails)
      });

      if (response.ok) {
        const data = await response.json();
        updateVendorProfile(data.vendor);
        handleEditToggle(section);
      }
    } catch (error) {
      console.error('Failed to save profile:', error);
    } finally {
      setUploading(false);
    }
  };

  const [activeSegment, setActiveSegment] = useState('gallery');
  const [portfolio, setPortfolio] = useState([]);
  const [services, setServices] = useState([]);
  const [error, setError] = useState(null);

  useEffect(() => {
    fetchMedia();
    fetchServices();
    fetchAvailability();
  }, []);

  const fetchAvailability = async () => {
    try {
      const response = await fetch('http://localhost:5000/api/vendors/me/availability', {
        headers: {
          'Authorization': `Bearer ${localStorage.getItem('token')}`
        }
      });
      if (response.ok) {
        const data = await response.json();
        setAvailability(data.availability || []);
      }
    } catch (err) {
      console.error('Failed to fetch availability:', err);
    }
  };

  const toggleAvailability = async (date) => {
    const dateStr = date.toISOString().split('T')[0];
    const isCurrentlyBlocked = availability.some(a => a.blocked_date.split('T')[0] === dateStr);
    
    try {
      const response = await fetch('http://localhost:5000/api/vendors/me/availability', {
        method: 'POST',
        headers: {
          'Authorization': `Bearer ${localStorage.getItem('token')}`,
          'Content-Type': 'application/json'
        },
        body: JSON.stringify({
          date: dateStr,
          is_blocked: !isCurrentlyBlocked,
          reason: 'Manual Block'
        })
      });

      if (response.ok) {
        fetchAvailability();
      }
    } catch (err) {
      console.error('Failed to toggle availability:', err);
    }
  };

  const fetchMedia = async () => {
    try {
      const response = await fetch('http://localhost:5000/api/vendors/me/media', {
        headers: {
          'Authorization': `Bearer ${localStorage.getItem('token')}`
        }
      });
      if (response.ok) {
        const data = await response.json();
        setPortfolio(data.media || []);
      }
    } catch (err) {
      console.error('Failed to fetch media:', err);
    }
  };

  const fetchServices = async () => {
    try {
      // Assuming there's an endpoint to get vendor services
      const response = await fetch(`http://localhost:5000/api/vendors/me/profile`, {
        headers: {
          'Authorization': `Bearer ${localStorage.getItem('token')}`
        }
      });
      if (response.ok) {
        const data = await response.json();
        // The endpoint might need to be adjusted based on actual backend
        // For now, if response doesn't have services, use vendor context
        setServices(data.vendor?.services || vendor?.services || []);
      }
    } catch (err) {
      console.error('Failed to fetch services:', err);
    }
  };

  const handleCoverUpload = async (e) => {
    const file = e.target.files[0];
    if (!file) return;

    setUploading(true);
    const formData = new FormData();
    formData.append('cover_photo', file);

    try {
      const response = await fetch('http://localhost:5000/api/vendors/me/profile', {
        method: 'PUT',
        headers: {
          'Authorization': `Bearer ${localStorage.getItem('token')}`
        },
        body: formData
      });

      if (!response.ok) {
        const errorData = await response.json();
        throw new Error(errorData.message || 'Failed to upload cover photo');
      }

      const data = await response.json();
      updateVendorProfile(data.vendor);
    } catch (error) {
      console.error('Error uploading cover photo:', error);
      alert('Failed to upload cover photo: ' + error.message);
    } finally {
      setUploading(false);
    }
  };

  const handleAvatarUpload = async (e) => {
    const file = e.target.files[0];
    if (!file) return;

    setUploadingAvatar(true);
    const formData = new FormData();
    formData.append('profile_image', file);

    try {
      const response = await fetch('http://localhost:5000/api/vendors/me/profile', {
        method: 'PUT',
        headers: {
          'Authorization': `Bearer ${localStorage.getItem('token')}`
        },
        body: formData
      });

      if (!response.ok) {
        const errorData = await response.json();
        throw new Error(errorData.message || 'Failed to upload avatar');
      }

      const data = await response.json();
      updateVendorProfile(data.vendor);
    } catch (error) {
      console.error('Error uploading avatar:', error);
      alert('Failed to upload avatar: ' + error.message);
    } finally {
      setUploadingAvatar(false);
    }
  };

  if (!vendor) {
    return (
      <div className="min-h-screen bg-[#FDFCFB] flex items-center justify-center">
        <div className="text-center space-y-4">
          <motion.div 
            animate={{ rotate: 360 }}
            transition={{ duration: 2, repeat: Infinity, ease: "linear" }}
            className="w-12 h-12 border-4 border-brand-orange border-t-transparent rounded-full mx-auto"
          />
          <p className="text-brand-brown/40 font-black uppercase tracking-widest text-xs">Loading Profile...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-[#FDFCFB] pb-20">
      {/* Back Navigation Bar */}
      <div className="sticky top-0 z-50 bg-white/80 backdrop-blur-md border-b border-brand-cream/30 px-6 py-4 flex items-center justify-between">
        <button 
          onClick={() => navigate('/portal/profile')}
          className="flex items-center gap-2 text-brand-brown/60 hover:text-brand-brown font-bold text-xs uppercase tracking-widest transition-colors"
        >
          <ArrowLeft size={16} /> Back to Editor
        </button>
        <div className="flex gap-4">
          <button className="p-2 hover:bg-brand-cream/20 rounded-xl transition-colors text-brand-brown/40">
            <Share2 size={18} />
          </button>
          <button className="px-6 py-2 bg-brand-brown text-white rounded-xl font-black text-[10px] uppercase tracking-widest hover:bg-brand-orange transition-all shadow-lg shadow-brand-brown/10">
            Copy Public Link
          </button>
        </div>
      </div>

      {/* Hero Section */}
      <div className="relative h-[400px] w-full group">
        {vendor?.cover_photo_url ? (
          <img 
            src={vendor.cover_photo_url.startsWith('http') ? vendor.cover_photo_url : `http://localhost:5000${vendor.cover_photo_url}`} 
            alt="Cover" 
            className="w-full h-full object-cover"
          />
        ) : (
          <div className="w-full h-full bg-gradient-to-br from-[#5C2D1F] to-[#2D160F] flex items-center justify-center">
            <div className="text-center">
              <div className="w-20 h-20 bg-white/10 backdrop-blur-xl rounded-full flex items-center justify-center mx-auto mb-4 border border-white/20">
                <ImageIcon className="text-white/40" size={32} />
              </div>
              <p className="text-white/40 font-black uppercase tracking-[0.2em] text-[10px]">No Cover Photo</p>
            </div>
          </div>
        )}
        <div className="absolute inset-0 bg-gradient-to-t from-black/80 via-black/20 to-transparent" />
        
        <input 
          type="file" 
          ref={fileInputRef} 
          className="hidden" 
          onChange={handleCoverUpload}
          accept="image/*"
        />
        
        <button 
          onClick={() => fileInputRef.current?.click()}
          disabled={uploading}
          className="absolute top-6 right-6 flex items-center gap-2 bg-white/10 backdrop-blur-md text-white px-4 py-2 rounded-xl text-[10px] font-black uppercase tracking-widest opacity-0 group-hover:opacity-100 transition-all hover:bg-white/20 border border-white/20 disabled:opacity-50"
        >
          {uploading ? (
            <div className="w-4 h-4 border-2 border-white/30 border-t-white rounded-full animate-spin" />
          ) : <Camera size={14} />} 
          {uploading ? 'Uploading...' : 'Update Cover'}
        </button>

        <div className="absolute inset-x-0 bottom-0 p-12 flex flex-col md:flex-row items-end justify-between gap-8 translate-y-12">
          <div className="flex items-end gap-8">
            <div className="relative group/avatar shrink-0">
              {vendor?.profile_image_url ? (
                <img 
                  src={vendor.profile_image_url} 
                  alt="" 
                  className="w-44 h-44 rounded-[3.5rem] border-[8px] border-white shadow-2xl object-cover bg-white"
                />
              ) : (
                <div className="w-44 h-44 rounded-[3.5rem] border-[8px] border-white shadow-2xl bg-[#FFF5F1] flex items-center justify-center text-[#D85A30]/40">
                  <Camera size={40} />
                </div>
              )}
              <input 
                type="file" 
                ref={avatarInputRef} 
                className="hidden" 
                onChange={handleAvatarUpload}
                accept="image/*"
              />
              <button 
                onClick={() => avatarInputRef.current?.click()}
                disabled={uploadingAvatar}
                className="absolute inset-0 bg-brand-brown/40 rounded-[3.5rem] flex items-center justify-center opacity-0 group-hover/avatar:opacity-100 transition-all text-white"
              >
                {uploadingAvatar ? (
                  <div className="w-8 h-8 border-4 border-white/30 border-t-white rounded-full animate-spin" />
                ) : <Camera size={24} />}
              </button>
              <div className="absolute -bottom-2 -right-2 w-12 h-12 bg-emerald-500 text-white rounded-2xl flex items-center justify-center border-4 border-white shadow-xl">
                <ShieldCheck size={24} />
              </div>
            </div>

            <div className="pb-8 space-y-4">
              <div className="space-y-1">
                <div className="flex items-center gap-3">
                  <span className="bg-brand-orange text-white text-[9px] font-black px-3 py-1 rounded-lg uppercase tracking-widest shadow-lg shadow-brand-orange/20">
                    {vendor?.category || 'CATERERS'}
                  </span>
                  <div className="flex items-center gap-2 bg-emerald-500/10 text-emerald-500 text-[9px] font-black px-3 py-1 rounded-lg uppercase tracking-widest border border-emerald-500/20">
                    <ShieldCheck size={10} /> Verified Partner
                  </div>
                </div>
                {editMode.header ? (
                  <div className="flex gap-2 items-center">
                    <input
                      type="text"
                      name="business_name"
                      value={editedDetails.business_name}
                      onChange={handleInputChange}
                      className="bg-white/10 border-2 border-white/20 focus:border-brand-orange rounded-xl px-4 py-2 text-white font-black text-4xl outline-none w-[400px]"
                    />
                    <button onClick={() => handleSave('header')} className="p-2 bg-brand-orange text-white rounded-xl"><Check size={20}/></button>
                    <button onClick={() => setEditMode({...editMode, header: false})} className="p-2 bg-white/10 text-white rounded-xl"><X size={20}/></button>
                  </div>
                ) : (
                  <div className="flex items-center gap-4 group/name">
                    <h1 className="text-5xl md:text-6xl font-black text-white tracking-tighter drop-shadow-2xl">
                      {vendor?.business_name || 'Business Name'}
                    </h1>
                    <button onClick={() => setEditMode({...editMode, header: true})} className="p-2 bg-white/10 opacity-0 group-hover/name:opacity-100 transition-all rounded-full text-white/40 hover:text-white hover:bg-brand-orange">
                      <Edit2 size={18} />
                    </button>
                  </div>
                )}
              </div>

              <div className="flex flex-wrap items-center gap-6">
                <div className="flex items-center gap-2 group/city">
                   <MapPin size={16} className="text-brand-orange" />
                   {editMode.header ? (
                     <input
                       type="text"
                       name="city"
                       value={editedDetails.city}
                       onChange={handleInputChange}
                       className="bg-transparent border-b border-white/20 text-white/80 font-bold text-sm outline-none w-24"
                     />
                   ) : (
                     <span className="text-white/80 font-bold text-sm uppercase tracking-widest">{vendor?.city || 'Pune'}</span>
                   )}
                </div>
                <div className="flex items-center gap-2 bg-white/10 backdrop-blur-md px-4 py-1.5 rounded-full border border-white/10">
                  <Star size={14} className="fill-brand-yellow text-brand-yellow" />
                  <span className="text-white font-black text-sm">{vendor?.rating || '4.8'}</span>
                  <span className="text-white/40 text-[10px] uppercase font-bold tracking-widest">({vendor?.total_reviews || 156} reviews)</span>
                </div>
                <div className="flex items-center gap-2 bg-white/10 backdrop-blur-md px-4 py-1.5 rounded-full border border-white/10">
                  <Users size={14} className="text-brand-orange" />
                  {editMode.stats ? (
                    <div className="flex items-center gap-1">
                      <input type="number" name="min_guests" value={editedDetails.min_guests} onChange={handleInputChange} className="w-12 bg-transparent text-white text-[10px] outline-none" />
                      <span className="text-white/40">-</span>
                      <input type="number" name="max_guests" value={editedDetails.max_guests} onChange={handleInputChange} className="w-12 bg-transparent text-white text-[10px] outline-none" />
                    </div>
                  ) : (
                    <span className="text-white font-black text-[10px] uppercase tracking-widest">{vendor?.min_guests || 50} - {vendor?.max_guests || 2000} Guests</span>
                  )}
                </div>
                <div className="flex items-center gap-2 bg-white/10 backdrop-blur-md px-4 py-1.5 rounded-full border border-white/10">
                  <Award size={14} className="text-brand-orange" />
                  {editMode.stats ? (
                    <input type="number" name="experience" value={editedDetails.experience} onChange={handleInputChange} className="w-8 bg-transparent text-white text-[10px] outline-none" />
                  ) : (
                    <span className="text-white font-black text-[10px] uppercase tracking-widest">{vendor?.experience || 15}+ Years</span>
                  )}
                </div>
                {!editMode.stats && (
                  <button onClick={() => setEditMode({...editMode, stats: true})} className="p-2 bg-white/5 hover:bg-brand-orange text-white/40 hover:text-white rounded-full transition-all">
                    <Edit2 size={14} />
                  </button>
                )}
                {editMode.stats && (
                  <div className="flex gap-2">
                    <button onClick={() => handleSave('stats')} className="p-1.5 bg-brand-orange text-white rounded-lg"><Check size={14}/></button>
                    <button onClick={() => setEditMode({...editMode, stats: false})} className="p-1.5 bg-white/10 text-white rounded-lg"><X size={14}/></button>
                  </div>
                )}
              </div>
            </div>
          </div>
        </div>
      </div>

      <div className="mt-32 max-w-7xl mx-auto px-10 grid grid-cols-1 lg:grid-cols-[1fr_350px] gap-12">
        {/* Main Content */}
        <div className="space-y-12">
          {/* Tabs */}
          <div className="flex gap-10 border-b border-brand-cream/30 overflow-x-auto scrollbar-hide">
            {['gallery', 'about', 'services', 'availability', 'reviews'].map(tab => (
              <button
                key={tab}
                onClick={() => setActiveSegment(tab)}
                className={`pb-5 text-[11px] font-black uppercase tracking-[0.2em] transition-all relative shrink-0 ${
                  activeSegment === tab ? 'text-brand-brown' : 'text-brand-brown/30 hover:text-brand-brown/60'
                }`}
              >
                {tab}
                {activeSegment === tab && (
                  <motion.div layoutId="activeTab" className="absolute bottom-0 left-0 right-0 h-1.5 bg-brand-orange rounded-full" />
                )}
              </button>
            ))}
          </div>

          {/* Dynamic Content */}
          <AnimatePresence mode="wait">
            {activeSegment === 'gallery' && (
              <motion.div 
                key="gallery"
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -20 }}
                className="grid grid-cols-2 lg:grid-cols-3 gap-6"
              >
                {portfolio.length > 0 ? portfolio.map(item => (
                  <motion.div 
                    key={item.id}
                    whileHover={{ scale: 1.02 }}
                    className="aspect-[4/5] bg-white rounded-[2.5rem] border border-brand-cream/30 overflow-hidden shadow-sm group cursor-pointer"
                  >
                    <img src={item.cloudinary_url} alt="Portfolio" className="w-full h-full object-cover transition-transform duration-700 group-hover:scale-110" />
                  </motion.div>
                )) : (
                  <div className="col-span-full py-20 text-center space-y-4">
                    <div className="w-20 h-20 bg-brand-cream/10 text-brand-brown/20 rounded-[2rem] flex items-center justify-center mx-auto">
                      <ImageIcon size={40} />
                    </div>
                    <p className="text-xs font-bold text-brand-brown/30 uppercase tracking-widest">No portfolio items added yet</p>
                  </div>
                )}
              </motion.div>
            )}

            {activeSegment === 'services' && (
              <motion.div
                key="services"
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -20 }}
                className="space-y-8"
              >
                <div className="flex justify-between items-center">
                  <h3 className="text-2xl font-black text-brand-brown italic">Our Services</h3>
                  <button 
                    onClick={() => navigate('/portal/profile')} // Redirect to main editor for now
                    className="flex items-center gap-2 px-6 py-3 bg-brand-orange text-white text-[10px] font-black uppercase tracking-widest rounded-xl hover:bg-brand-brown transition-all shadow-lg"
                  >
                    Manage Services
                  </button>
                </div>
                
                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                  {services.length > 0 ? services.map((service, idx) => (
                    <div key={service.id || idx} className="bg-white p-8 rounded-[2.5rem] border border-brand-cream/30 shadow-sm group hover:border-brand-orange transition-all">
                      <div className="flex justify-between items-start mb-6">
                        <div className="w-12 h-12 bg-brand-cream/10 rounded-2xl flex items-center justify-center text-brand-orange">
                          <CheckCircle2 size={24} />
                        </div>
                        <span className="text-[10px] font-black text-brand-brown/20 uppercase tracking-widest">
                          {service.service_area?.length ? `${service.service_area.length} Areas` : 'Standard'}
                        </span>
                      </div>
                      <h4 className="text-xl font-black text-brand-brown mb-2">{service.service_type || 'Custom Service'}</h4>
                      <p className="text-brand-orange text-xs font-black uppercase tracking-widest mb-4">
                        Starting from ₹{service.starting_price || 500}
                      </p>
                      {service.packages && service.packages.length > 0 && (
                        <div className="pt-4 border-t border-brand-cream/10 space-y-2">
                          <p className="text-[9px] font-black text-brand-brown/30 uppercase tracking-[0.2em]">Packages</p>
                          {service.packages.slice(0, 2).map((pkg, pIdx) => (
                            <div key={pIdx} className="flex justify-between items-center">
                              <span className="text-xs font-bold text-brand-brown/60">{pkg.package_name}</span>
                              <span className="text-xs font-black text-brand-brown">₹{pkg.price}</span>
                            </div>
                          ))}
                        </div>
                      )}
                    </div>
                  )) : (
                    <div className="col-span-full py-20 text-center space-y-8 bg-white rounded-[4rem] border-2 border-dashed border-brand-cream/30 group hover:border-brand-orange/30 transition-all">
                      <div className="w-24 h-24 bg-brand-cream/5 rounded-[2.5rem] flex items-center justify-center mx-auto text-brand-brown/10 group-hover:scale-110 transition-all">
                        <CheckCircle2 size={48} />
                      </div>
                      <div className="space-y-2">
                        <h3 className="text-2xl font-black text-brand-brown italic">Launch Your Services</h3>
                        <p className="text-brand-brown/40 text-sm font-medium max-w-xs mx-auto">
                          Create your first service package to start appearing in search results and receiving booking requests.
                        </p>
                      </div>
                      <button 
                        onClick={() => navigate('/portal/profile')}
                        className="bg-brand-brown hover:bg-brand-orange text-white px-10 py-5 rounded-[2rem] font-black uppercase text-[11px] tracking-widest transition-all shadow-xl shadow-brand-brown/20 active:scale-95"
                      >
                         Add Details Now
                      </button>
                    </div>
                  )}
                </div>
              </motion.div>
            )}

            {activeSegment === 'reviews' && (
              <motion.div
                key="reviews"
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -20 }}
                className="space-y-8"
              >
                <div className="bg-white p-12 rounded-[3.5rem] border border-brand-cream/30 shadow-sm text-center space-y-6">
                  <div className="w-20 h-20 bg-brand-yellow/10 text-brand-yellow rounded-[2rem] flex items-center justify-center mx-auto">
                    <Star size={40} className="fill-brand-yellow" />
                  </div>
                  <div>
                    <h3 className="text-2xl font-black text-brand-brown italic">Customer Reviews</h3>
                    <p className="text-xs font-bold text-brand-brown/40 uppercase tracking-widest mt-2">Coming soon to your profile</p>
                  </div>
                  <p className="text-brand-brown/60 text-sm max-w-md mx-auto leading-relaxed">
                    Once you start completing bookings through our platform, verified reviews from your customers will appear here automatically.
                  </p>
                </div>
              </motion.div>
            )}

            {activeSegment === 'availability' && (
              <motion.div
                key="availability"
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -20 }}
                className="space-y-8"
              >
                <div className="bg-white p-12 rounded-[3.5rem] border border-brand-cream/30 shadow-sm space-y-10">
                  <div className="flex justify-between items-center">
                    <div>
                      <h3 className="text-3xl font-black text-brand-brown italic">Manage Availability</h3>
                      <p className="text-brand-brown/40 text-sm font-medium mt-1">Select dates to mark them as booked or unavailable</p>
                    </div>
                    <div className="flex items-center gap-4 bg-brand-cream/10 px-6 py-3 rounded-2xl">
                       <button onClick={() => setCurrentMonth(new Date(currentMonth.setMonth(currentMonth.getMonth() - 1)))} className="p-2 hover:bg-white rounded-xl transition-all"><ChevronRight className="rotate-180" size={16}/></button>
                       <span className="font-black text-brand-brown text-sm uppercase tracking-widest min-w-[150px] text-center">
                         {currentMonth.toLocaleString('default', { month: 'long', year: 'numeric' })}
                       </span>
                       <button onClick={() => setCurrentMonth(new Date(currentMonth.setMonth(currentMonth.getMonth() + 1)))} className="p-2 hover:bg-white rounded-xl transition-all"><ChevronRight size={16}/></button>
                    </div>
                  </div>

                  <div className="grid grid-cols-7 gap-4">
                    {['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'].map(day => (
                      <div key={day} className="text-center text-[10px] font-black text-brand-brown/20 uppercase tracking-widest pb-4">{day}</div>
                    ))}
                    {Array.from({ length: 42 }).map((_, i) => {
                      const firstDayOfMonth = new Date(currentMonth.getFullYear(), currentMonth.getMonth(), 1);
                      const startOffset = firstDayOfMonth.getDay();
                      const date = new Date(currentMonth.getFullYear(), currentMonth.getMonth(), i - startOffset + 1);
                      const isCurrentMonth = date.getMonth() === currentMonth.getMonth();
                      const dateStr = date.toISOString().split('T')[0];
                      const isBlocked = availability.some(a => a.blocked_date.split('T')[0] === dateStr);
                      const isToday = new Date().toISOString().split('T')[0] === dateStr;

                      return (
                        <button
                          key={i}
                          onClick={() => isCurrentMonth && toggleAvailability(date)}
                          disabled={!isCurrentMonth}
                          className={`aspect-square rounded-2xl flex flex-col items-center justify-center gap-1 transition-all relative group
                            ${!isCurrentMonth ? 'opacity-0 scale-90 cursor-default' : 'hover:scale-105'}
                            ${isBlocked ? 'bg-brand-brown text-white shadow-xl shadow-brand-brown/20' : 'bg-brand-cream/5 hover:bg-brand-orange/10 text-brand-brown'}
                            ${isToday && !isBlocked ? 'ring-2 ring-brand-orange ring-offset-4' : ''}
                          `}
                        >
                          <span className={`text-lg font-black ${isBlocked ? 'text-white' : 'text-brand-brown'}`}>{date.getDate()}</span>
                          {isBlocked && <span className="text-[8px] font-black uppercase tracking-tighter opacity-60">Booked</span>}
                          {!isBlocked && isCurrentMonth && <span className="text-[8px] font-black uppercase tracking-tighter text-brand-brown/20 group-hover:text-brand-orange">Available</span>}
                        </button>
                      );
                    })}
                  </div>

                  <div className="flex gap-8 pt-6 border-t border-brand-cream/20">
                    <div className="flex items-center gap-3">
                      <div className="w-4 h-4 rounded-md bg-brand-brown" />
                      <span className="text-xs font-bold text-brand-brown/60 uppercase tracking-widest">Booked / Blocked</span>
                    </div>
                    <div className="flex items-center gap-3">
                      <div className="w-4 h-4 rounded-md bg-brand-cream/10" />
                      <span className="text-xs font-bold text-brand-brown/60 uppercase tracking-widest">Available</span>
                    </div>
                  </div>
                </div>
              </motion.div>
            )}

            {activeSegment === 'about' && (
              <motion.div 
                key="about"
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -20 }}
                className="space-y-12"
              >
                <div className="bg-white p-12 rounded-[3.5rem] border border-brand-cream/30 shadow-sm space-y-10 relative">
                  {!editMode.about && (
                    <button 
                      onClick={() => handleEditToggle('about')}
                      className="absolute top-8 right-12 p-3 bg-brand-cream/10 hover:bg-brand-orange text-brand-brown/40 hover:text-white rounded-2xl transition-all"
                    >
                      <Edit2 size={18} />
                    </button>
                  )}
                  
                  <div className="space-y-6">
                    <h3 className="text-2xl font-black text-brand-brown italic">About Us</h3>
                    {editMode.about ? (
                      <div className="space-y-4">
                        <textarea
                          name="description"
                          value={editedDetails.description}
                          onChange={handleInputChange}
                          className="w-full h-48 bg-brand-cream/5 border-2 border-brand-cream/20 focus:border-brand-orange focus:bg-white rounded-[2rem] p-6 text-brand-brown font-bold outline-none transition-all placeholder:text-brand-brown/20 resize-none"
                          placeholder="Describe your business..."
                        />
                        <div className="flex gap-3">
                          <button 
                            onClick={() => handleSave('about')}
                            className="bg-brand-orange text-white px-6 py-3 rounded-2xl font-black uppercase text-xs tracking-widest shadow-lg shadow-brand-orange/20 flex items-center gap-2"
                          >
                            <Check size={16} /> Save Changes
                          </button>
                          <button 
                            onClick={() => handleEditToggle('about')}
                            className="bg-brand-cream/10 text-brand-brown px-6 py-3 rounded-2xl font-black uppercase text-xs tracking-widest flex items-center gap-2"
                          >
                            <X size={16} /> Cancel
                          </button>
                        </div>
                      </div>
                    ) : (
                      vendor?.description ? (
                        <p className="text-brand-brown/70 leading-relaxed text-lg font-medium whitespace-pre-wrap">
                          {vendor.description}
                        </p>
                      ) : (
                        <div className="py-10 text-center space-y-4">
                          <p className="text-brand-brown/30 italic text-sm">Tell your customers about your journey and expertise...</p>
                          <button 
                            onClick={() => handleEditToggle('about')}
                            className="text-brand-orange font-black text-[10px] uppercase tracking-widest hover:underline"
                          >
                            Add business description
                          </button>
                        </div>
                      )
                    )}
                  </div>

                  <div className="pt-10 border-t border-brand-cream/30">
                    <div className="flex items-center justify-between mb-8">
                      <h4 className="text-xs font-black uppercase tracking-[0.2em] text-brand-brown/30">Business Statistics</h4>
                      {!editMode.stats && (
                        <button 
                          onClick={() => setEditMode({...editMode, stats: true})}
                          className="p-2 bg-brand-cream/5 hover:bg-brand-orange text-brand-brown/40 hover:text-white rounded-xl transition-all"
                        >
                          <Edit2 size={14} />
                        </button>
                      )}
                    </div>
                    
                    <div className="grid grid-cols-1 md:grid-cols-3 gap-12">
                      <div className="space-y-4">
                        <span className="text-[10px] font-black uppercase tracking-widest text-brand-brown/30 flex items-center gap-2">
                          <MapPin size={12} className="text-brand-orange" /> Service Radius
                        </span>
                        {editMode.radius || (editMode.stats && !editMode.radius) ? (
                          <div className="flex items-center gap-2">
                            <input
                              type="number"
                              name="service_radius"
                              value={editedDetails.service_radius}
                              onChange={handleInputChange}
                              className="w-20 bg-brand-cream/5 border border-brand-cream/20 rounded-lg px-2 py-1 text-sm font-bold text-brand-brown outline-none"
                            />
                            <span className="text-xs font-black text-brand-brown/30">KM</span>
                          </div>
                        ) : (
                          <p className="text-lg font-black text-brand-brown">{vendor?.service_radius || 50} KM</p>
                        )}
                      </div>

                      <div className="space-y-4">
                        <span className="text-[10px] font-black uppercase tracking-widest text-brand-brown/30 flex items-center gap-2">
                          <Award size={12} className="text-brand-orange" /> Experience
                        </span>
                        {editMode.stats ? (
                          <div className="flex items-center gap-2">
                             <input
                              type="number"
                              name="experience"
                              value={editedDetails.experience}
                              onChange={handleInputChange}
                              className="w-20 bg-brand-cream/5 border border-brand-cream/20 rounded-lg px-2 py-1 text-sm font-bold text-brand-brown outline-none"
                            />
                            <span className="text-xs font-black text-brand-brown/30">Years</span>
                          </div>
                        ) : (
                          <p className="text-lg font-black text-brand-brown">{vendor?.experience || 0} Years</p>
                        )}
                      </div>

                      <div className="space-y-4">
                        <span className="text-[10px] font-black uppercase tracking-widest text-brand-brown/30 flex items-center gap-2">
                          <Users size={12} className="text-brand-orange" /> Capacity (Pax)
                        </span>
                        {editMode.stats ? (
                          <div className="flex items-center gap-2">
                             <input
                              type="number"
                              name="min_guests"
                              value={editedDetails.min_guests}
                              onChange={handleInputChange}
                              className="w-16 bg-brand-cream/5 border border-brand-cream/20 rounded-lg px-2 py-1 text-xs font-bold text-brand-brown outline-none"
                              placeholder="Min"
                            />
                            <span className="text-brand-brown/30">-</span>
                            <input
                              type="number"
                              name="max_guests"
                              value={editedDetails.max_guests}
                              onChange={handleInputChange}
                              className="w-16 bg-brand-cream/5 border border-brand-cream/20 rounded-lg px-2 py-1 text-xs font-bold text-brand-brown outline-none"
                              placeholder="Max"
                            />
                          </div>
                        ) : (
                          <p className="text-lg font-black text-brand-brown">{vendor?.min_guests || 50} - {vendor?.max_guests || 2000}</p>
                        )}
                      </div>
                    </div>

                    {editMode.stats && (
                      <div className="mt-8 flex gap-3">
                        <button 
                          onClick={() => handleSave('stats')}
                          className="bg-brand-orange text-white px-6 py-2 rounded-xl font-black uppercase text-[10px] tracking-widest shadow-lg shadow-brand-orange/20"
                        >
                          Save Stats
                        </button>
                        <button 
                          onClick={() => setEditMode({...editMode, stats: false})}
                          className="bg-brand-cream/10 text-brand-brown px-6 py-2 rounded-xl font-black uppercase text-[10px] tracking-widest"
                        >
                          Cancel
                        </button>
                      </div>
                    )}
                  </div>
                </div>
              </motion.div>
            )}
          </AnimatePresence>
        </div>

        {/* Sidebar */}
        <div className="space-y-8">
          <div className="bg-white p-10 rounded-[4rem] shadow-2xl space-y-10 sticky top-32 border border-brand-cream/20 transition-all hover:shadow-brand-orange/5">
            <div className="flex items-center justify-between">
              <div className="bg-brand-orange/10 px-4 py-1.5 rounded-full">
                <span className="text-brand-orange text-[10px] font-black uppercase tracking-widest">Book Now</span>
              </div>
              <div className="flex gap-2">
                <button className="p-3 hover:bg-brand-cream/10 rounded-2xl transition-all text-brand-brown/30 hover:text-brand-orange">
                  <Heart size={20} />
                </button>
                <button className="p-3 hover:bg-brand-cream/10 rounded-2xl transition-all text-brand-brown/30 hover:text-brand-orange">
                  <Share2 size={20} />
                </button>
              </div>
            </div>

            <div className="space-y-4">
               <div>
                 <p className="text-[10px] font-black text-brand-brown/30 uppercase tracking-[0.2em] mb-1">Starting from</p>
                 <h2 className="text-5xl font-black text-brand-brown tracking-tighter">
                   ₹{services[0]?.starting_price || '50,000'}
                   <span className="text-lg font-bold text-brand-brown/40 ml-2">/ event</span>
                 </h2>
               </div>
            </div>

            <div className="space-y-4 pt-4">
              <button className="w-full bg-brand-brown hover:bg-brand-orange text-white py-6 rounded-[2rem] font-black uppercase tracking-[0.2em] text-[11px] transition-all shadow-2xl shadow-brand-brown/20 active:scale-95 flex items-center justify-center gap-3">
                <Mail size={18} /> Request Free Quote
              </button>
              <button className="w-full bg-brand-cream/10 hover:bg-brand-cream/20 text-brand-brown py-6 rounded-[2rem] font-black uppercase tracking-[0.2em] text-[11px] transition-all active:scale-95 flex items-center justify-center gap-3">
                <Phone size={18} /> Call Business
              </button>
            </div>

            <div className="space-y-6 pt-6 border-t border-brand-cream/20">
              {[
                { label: 'Avg. Response', value: 'Under 2 Hours', icon: Clock, color: 'text-emerald-500' },
                { label: 'Booking Capacity', value: '50 - 2000 PAX', icon: Users, color: 'text-brand-orange' },
                { label: 'Service Coverage', value: '50 KM Radius', icon: MapPin, color: 'text-brand-orange' }
              ].map((item, i) => (
                <div key={i} className="flex justify-between items-center">
                  <div className="flex items-center gap-3">
                    <item.icon size={16} className="text-brand-brown/20" />
                    <span className="text-[10px] font-black text-brand-brown/40 uppercase tracking-widest">{item.label}</span>
                  </div>
                  <span className={`text-[10px] font-black uppercase tracking-widest ${item.color}`}>{item.value}</span>
                </div>
              ))}
            </div>

            <div className="flex justify-center gap-8 pt-4">
              <Instagram size={20} className="text-brand-brown/20 hover:text-brand-orange cursor-pointer transition-colors" />
              <Facebook size={20} className="text-brand-brown/20 hover:text-brand-orange cursor-pointer transition-colors" />
              <Twitter size={20} className="text-brand-brown/20 hover:text-brand-orange cursor-pointer transition-colors" />
            </div>
          </div>

          <div className="bg-emerald-50/50 border border-emerald-100 p-8 rounded-[2.5rem] space-y-6">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-3 text-emerald-600">
                <ShieldCheck size={20} />
                <span className="text-xs font-black uppercase tracking-widest">Verified Vendor</span>
              </div>
              {vendor?.itr_url && (
                <div className="bg-emerald-500 text-white px-2 py-0.5 rounded-md text-[8px] font-black uppercase tracking-widest">
                  Compliance OK
                </div>
              )}
            </div>
            <div className="space-y-4">
              <div className="flex items-center justify-between text-[10px] font-black uppercase tracking-widest">
                <span className="text-brand-brown/40">Business ID</span>
                <span className="text-brand-brown">{vendor?.pan_number ? 'Linked' : 'Missing'}</span>
              </div>
              <div className="flex items-center justify-between text-[10px] font-black uppercase tracking-widest">
                <span className="text-brand-brown/40">ITR Status</span>
                <span className={vendor?.itr_url ? 'text-emerald-500' : 'text-amber-500'}>
                  {vendor?.itr_url ? 'Document Verified' : 'Filing Pending'}
                </span>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
