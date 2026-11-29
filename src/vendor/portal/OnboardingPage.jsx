import React, { useState, useRef, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { 
  ShieldCheck, 
  Camera, 
  Upload, 
  FileText, 
  CheckCircle2, 
  AlertCircle,
  Loader2,
  ChevronRight,
  ArrowLeft,
  X,
  Building2,
  User,
  Phone,
  Mail,
  MapPin,
  Briefcase,
  Image as ImageIcon
} from 'lucide-react';
import { useNavigate } from 'react-router-dom';
import { useVendor } from '../VendorContext';
import { CATEGORIES, BUSINESS_TYPES } from '../constants/vendorOptions';

const STATE_CITY_MAP = {
  'Maharashtra': ['Pune', 'Mumbai', 'Nagpur', 'Nashik', 'Thane'],
  'Delhi': ['New Delhi', 'Noida', 'Gurgaon', 'Faridabad', 'Ghaziabad'],
  'Karnataka': ['Bangalore', 'Mysore', 'Hubli', 'Mangalore', 'Belgaum'],
  'Tamil Nadu': ['Chennai', 'Coimbatore', 'Madurai', 'Trichy', 'Salem'],
  'Telangana': ['Hyderabad', 'Warangal', 'Nizamabad', 'Karimnagar'],
  'Gujarat': ['Ahmedabad', 'Surat', 'Vadodara', 'Rajkot', 'Jamnagar'],
  'Rajasthan': ['Jaipur', 'Jodhpur', 'Udaipur', 'Kota', 'Ajmer'],
  'Uttar Pradesh': ['Lucknow', 'Kanpur', 'Agra', 'Varanasi', 'Allahabad']
};

const METRO_SUGGESTIONS = [
  { city: 'Mumbai', state: 'Maharashtra' },
  { city: 'Pune', state: 'Maharashtra' },
  { city: 'Bangalore', state: 'Karnataka' },
  { city: 'Delhi', state: 'Delhi' },
  { city: 'Hyderabad', state: 'Telangana' },
  { city: 'Chennai', state: 'Tamil Nadu' }
];

const OnboardingPage = () => {
  const navigate = useNavigate();
  const { vendor, updateVendorProfile } = useVendor();
  const [currentStep, setCurrentStep] = useState(1);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);
  const [successMessage, setSuccessMessage] = useState(null);
  
  const [selectedState, setSelectedState] = useState('');
  const [selectedCities, setSelectedCities] = useState([]);

  // Initialize selected state and cities from vendor.city or formData.city on mount
  useEffect(() => {
    const initialCity = vendor?.city || '';
    if (initialCity) {
      const citiesList = initialCity.split(',').map(c => c.trim());
      let foundState = '';
      for (const [state, cities] of Object.entries(STATE_CITY_MAP)) {
        if (citiesList.some(c => cities.includes(c))) {
          foundState = state;
          break;
        }
      }
      if (foundState) {
        setSelectedState(foundState);
        const validCities = citiesList.filter(c => STATE_CITY_MAP[foundState].includes(c));
        setSelectedCities(validCities);
      }
    }
  }, [vendor]);

  // Vendor data can arrive asynchronously (e.g. after a page refresh, before
  // VendorContext finishes fetching /api/auth/me). Backfill any still-empty
  // fields once it lands, without clobbering anything the user has typed.
  const backfilledFromVendor = useRef(false);
  useEffect(() => {
    try {
      const draftRaw = sessionStorage.getItem('vendorOnboardingDraft');
      if (draftRaw) {
        const d = JSON.parse(draftRaw);
        setFormData((prev) => ({
          ...prev,
          name: d.name || prev.name,
          business_name: d.businessName || prev.business_name,
          category: d.category || prev.category,
          phone: d.phone || prev.phone,
          email: d.email || prev.email,
          city: d.city || prev.city,
          experience: d.experience || prev.experience,
        }));
      }
    } catch { /* ignore */ }
  }, []);

  useEffect(() => {
    if (vendor && !backfilledFromVendor.current) {
      setFormData(prev => ({
        ...prev,
        name: prev.name || vendor.name || '',
        business_name: prev.business_name || vendor.business_name || '',
        category: prev.category || vendor.category || '',
        business_type: prev.business_type || vendor.business_type || '',
        phone: prev.phone || vendor.phone || '',
        email: prev.email || vendor.email || '',
        city: prev.city || vendor.city || '',
        experience: prev.experience || vendor.experience || '',
        description: prev.description || vendor.description || '',
      }));
      backfilledFromVendor.current = true;
    }
  }, [vendor]);

  // Form State
  const [formData, setFormData] = useState({
    name: vendor?.name || '',
    business_name: vendor?.business_name || '',
    category: vendor?.category || '',
    business_type: vendor?.business_type || '',
    phone: vendor?.phone || '',
    email: vendor?.email || '',
    city: vendor?.city || '',
    experience: vendor?.experience || '',
    description: vendor?.description || ''
  });

  const [errors, setErrors] = useState({});
  const [touched, setTouched] = useState({});

  const validateField = (name, value) => {
    let err = '';
    if (name === 'name') {
      if (!value) err = 'Full Name is required';
      else if (value.trim().length < 3) err = 'Name must be at least 3 characters';
      else if (!/^[a-zA-Z\s]+$/.test(value)) err = 'Only letters and spaces allowed';
    }
    if (name === 'business_name') {
      if (!value) err = 'Business Name is required';
      else if (value.trim().length < 2) err = 'Business Name must be at least 2 characters';
    }
    if (name === 'category') {
      if (!value) err = 'Please select a business category';
    }
    if (name === 'business_type') {
      if (!value) err = 'Please select a business type';
    }
    if (name === 'phone') {
      if (!value) err = 'Phone is required';
      else if (!/^\d{10}$/.test(value)) err = 'Must be exactly 10 digits';
    }
    if (name === 'city') {
      if (!value || value.trim().length === 0) err = 'Please select at least one city';
    }
    if (name === 'experience') {
      if (value === '') err = 'Experience is required';
      else if (parseInt(value) < 0) err = 'Experience cannot be negative';
    }
    setErrors(prev => ({ ...prev, [name]: err }));
    return !err;
  };

  const [files, setFiles] = useState({
    aadhaar: null,
    pan: null,
    businessPhoto: null,
    businessProof: null,
    itr: null
  });
  
  const [previews, setPreviews] = useState({
    aadhaar: null,
    pan: null,
    businessPhoto: null,
    businessProof: null,
    itr: null
  });

  // Camera State
  const [showCamera, setShowCamera] = useState(false);
  const [selfie, setSelfie] = useState(null);
  const [cameraStream, setCameraStream] = useState(null);
  const videoRef = useRef(null);
  const canvasRef = useRef(null);

  const handleInputChange = (e) => {
    const { name, value } = e.target;
    let cleanedValue = value;

    if (name === 'phone') {
      cleanedValue = value.replace(/\D/g, '').slice(0, 10);
    } else if (name === 'name') {
      cleanedValue = value.replace(/[^a-zA-Z\s]/g, '');
    } else if (name === 'experience') {
      cleanedValue = value.replace(/\D/g, '');
    }

    setFormData(prev => ({ ...prev, [name]: cleanedValue }));

    if (touched[name]) {
      validateField(name, cleanedValue);
    }
  };

  const handleBlur = (name) => {
    setTouched(prev => ({ ...prev, [name]: true }));
    validateField(name, formData[name]);
  };

  const handleStateChange = (stateName) => {
    setSelectedState(stateName);
    setSelectedCities([]);
    setFormData(prev => ({ ...prev, city: '' }));
    setErrors(prev => ({ ...prev, city: 'Please select at least one city' }));
  };

  const handleCityToggle = (cityName) => {
    let newCities = [];
    if (selectedCities.includes(cityName)) {
      newCities = selectedCities.filter(c => c !== cityName);
    } else {
      newCities = [...selectedCities, cityName];
    }
    setSelectedCities(newCities);
    const joined = newCities.join(', ');
    setFormData(prev => ({ ...prev, city: joined }));
    validateField('city', joined);
  };

  const handleFileChange = (e, type) => {
    const file = e.target.files[0];
    if (file) {
      setFiles(prev => ({ ...prev, [type]: file }));
      const reader = new FileReader();
      reader.onloadend = () => {
        setPreviews(prev => ({ ...prev, [type]: reader.result }));
      };
      reader.readAsDataURL(file);
    }
  };

  const startCamera = async () => {
    try {
      const stream = await navigator.mediaDevices.getUserMedia({ 
        video: { facingMode: 'user' }, 
        audio: false 
      });
      setCameraStream(stream);
      if (videoRef.current) videoRef.current.srcObject = stream;
      setShowCamera(true);
    } catch (err) {
      setError('Please allow camera access to take a selfie.');
    }
  };

  const stopCamera = () => {
    if (cameraStream) {
      cameraStream.getTracks().forEach(track => track.stop());
      setCameraStream(null);
    }
    setShowCamera(false);
  };

  const takeSelfie = () => {
    if (videoRef.current && canvasRef.current) {
      const video = videoRef.current;
      const canvas = canvasRef.current;
      canvas.width = video.videoWidth;
      canvas.height = video.videoHeight;
      const ctx = canvas.getContext('2d');
      ctx.drawImage(video, 0, 0, canvas.width, canvas.height);
      const dataUrl = canvas.toDataURL('image/jpeg');
      setSelfie(dataUrl);
      stopCamera();
    }
  };

  const REQUIRED_CORE_FIELDS = ['business_name', 'category', 'business_type', 'phone', 'city'];

  const hasRequiredCoreFields = () => {
    return formData.business_name.trim().length >= 2 &&
           !!formData.category &&
           !!formData.business_type &&
           /^\d{10}$/.test(formData.phone) &&
           formData.city.trim().length > 0 &&
           !!formData.email;
  };

  // mode: 'draft' (save progress, stay in onboarding), 'final' (submit full wizard),
  // 'skip' (minimal fields only, marks onboarding complete right away)
  const handleSubmit = async (mode = 'final') => {
    if (mode === 'skip' || mode === 'final') {
      const coreValid = REQUIRED_CORE_FIELDS.every(f => validateField(f, formData[f]));
      setTouched(prev => ({
        ...prev,
        business_name: true,
        category: true,
        business_type: true,
        phone: true,
        city: true,
      }));
      if (!coreValid || !formData.email) {
        setError('Please fill business name, category, type, phone, and location. Email comes from signup.');
        return;
      }
    }

    setLoading(true);
    setError(null);
    setSuccessMessage(null);

    const data = new FormData();

    if (mode === 'skip') {
      data.append('business_name', formData.business_name);
      data.append('category', formData.category);
      data.append('business_type', formData.business_type);
      data.append('phone', formData.phone);
      data.append('city', formData.city);
      if (formData.name) data.append('name', formData.name);
      data.append('onboarding_completed', true);
    } else {
      // Appending text fields
      Object.keys(formData).forEach(key => data.append(key, formData[key]));

      // Append draft / final completion status
      data.append('onboarding_completed', mode === 'final');

      // Appending files
      if (files.aadhaar) data.append('aadhaar', files.aadhaar);
      if (files.pan) data.append('pan', files.pan);
      if (files.businessPhoto) data.append('businessPhoto', files.businessPhoto);
      if (files.businessProof) data.append('businessProof', files.businessProof);
      if (files.itr) data.append('itr', files.itr);

      if (selfie) {
        const res = await fetch(selfie);
        const blob = await res.blob();
        data.append('selfie', blob, 'selfie.jpg');
      }
    }

    try {
      const response = await fetch('http://localhost:5000/api/vendors/complete-onboarding', {
        method: 'POST',
        headers: {
          'Authorization': `Bearer ${localStorage.getItem('token')}`
        },
        body: data
      });

      const result = await response.json();
      if (response.ok) {
        // Ensure result.vendor is valid before spreading
        const vendorUpdate = result.vendor || {};
        if (mode === 'draft') {
          updateVendorProfile({ onboarding_completed: false, ...vendorUpdate });
          setSuccessMessage('Progress saved successfully as a draft!');
          setTimeout(() => setSuccessMessage(null), 4000);
        } else {
          updateVendorProfile({ onboarding_completed: true, ...vendorUpdate });
          sessionStorage.removeItem('vendorOnboardingDraft');
          navigate('/portal/dashboard');
        }
      } else {
        // Detailed error extraction
        const errorMsg = result.error?.message || result.error || result.message || 'Server error occurred during onboarding.';
        setError(typeof errorMsg === 'string' ? errorMsg : 'Onboarding failed. Please check your data and try again.');
        console.error('Onboarding submission error:', result);
      }
    } catch (err) {
      console.error('Onboarding connection error:', err);
      setError('Connection failed. Please ensure the server is running and try again.');
    } finally {
      setLoading(false);
    }

  };

  const steps = [
    { id: 1, title: 'Profile' },
    { id: 2, title: 'KYC' },
    { id: 3, title: 'Business' },
    { id: 4, title: 'Identity' },
    { id: 5, title: 'Finish' },
  ];

  const canContinue = () => {
    if (currentStep === 1) {
      return hasRequiredCoreFields();
    }
    return true;
  };

  const canSkip = () => hasRequiredCoreFields();

  return (
    <div className="min-h-screen bg-[#FFF5F1] py-12 px-4 sm:px-6 lg:px-8">
      <div className="max-w-4xl mx-auto">
        {/* Header */}
        <div className="mb-12">
          <p className="text-[#FF5C35] font-black uppercase tracking-[0.3em] text-[10px] mb-2">Onboarding Process</p>
          <div className="flex justify-between items-end">
            <h1 className="text-4xl font-black text-[#5C2D1F] tracking-tight">
              {currentStep === 1 ? 'Create Your Partner Profile' : 
               currentStep === 2 ? 'Upload KYC Documents' :
               currentStep === 3 ? 'Business Verification' :
               currentStep === 4 ? 'Identity Check' : 'Final Review'}
            </h1>
            <div className="text-2xl font-black text-[#5C2D1F]/30">
              <span className="text-[#5C2D1F]">{currentStep}</span> / 5
            </div>
          </div>
          {/* Progress Bar */}
          <div className="mt-6 h-2 w-full bg-[#5C2D1F]/5 rounded-full overflow-hidden">
            <motion.div 
              initial={{ width: 0 }}
              animate={{ width: `${(currentStep / 5) * 100}%` }}
              className="h-full bg-gradient-to-r from-[#FF5C35] to-[#FF8E6E] rounded-full"
            />
          </div>
        </div>

        {/* Content Card */}
        <div className="bg-white rounded-[2.5rem] shadow-2xl shadow-[#FF5C35]/5 border border-[#5C2D1F]/5 p-8 sm:p-12 relative overflow-hidden">
          {error && (
            <div className="mb-8 p-4 bg-red-50 border border-red-100 rounded-2xl flex items-center gap-3 text-red-600 font-bold text-sm">
              <AlertCircle size={20} /> {error}
            </div>
          )}
          {successMessage && (
            <div className="mb-8 p-4 bg-emerald-50 border border-emerald-100 rounded-2xl flex items-center gap-3 text-emerald-600 font-bold text-sm">
              <CheckCircle2 size={20} /> {successMessage}
            </div>
          )}

          <AnimatePresence mode="wait">
            {currentStep === 1 && (
              <motion.div 
                key="step1"
                initial={{ opacity: 0, x: 20 }}
                animate={{ opacity: 1, x: 0 }}
                exit={{ opacity: 0, x: -20 }}
                className="grid grid-cols-1 md:grid-cols-2 gap-8"
              >
                <InputField 
                  icon={<User size={20} />} 
                  label="Full Name" 
                  placeholder="e.g. Rajesh Sharma" 
                  name="name"
                  value={formData.name}
                  onChange={handleInputChange}
                  onBlur={() => handleBlur('name')}
                  error={errors.name}
                />
                <InputField
                  icon={<Building2 size={20} />}
                  label="Business Name"
                  placeholder="e.g. Royal Caterers"
                  name="business_name"
                  value={formData.business_name}
                  onChange={handleInputChange}
                  onBlur={() => handleBlur('business_name')}
                  error={errors.business_name}
                />
                <SelectField
                  icon={<Briefcase size={20} />}
                  label="Business Category"
                  name="category"
                  value={formData.category}
                  onChange={handleInputChange}
                  onBlur={() => handleBlur('category')}
                  error={errors.category}
                  placeholder="Select a category"
                  options={CATEGORIES}
                />
                <SelectField
                  icon={<ShieldCheck size={20} />}
                  label="Business Type"
                  name="business_type"
                  value={formData.business_type}
                  onChange={handleInputChange}
                  onBlur={() => handleBlur('business_type')}
                  error={errors.business_type}
                  placeholder="Select business type"
                  options={BUSINESS_TYPES}
                />
                <InputField
                  icon={<Phone size={20} />}
                  label="Phone Number" 
                  placeholder="+91 98765 43210" 
                  name="phone"
                  value={formData.phone}
                  onChange={handleInputChange}
                  onBlur={() => handleBlur('phone')}
                  error={errors.phone}
                />
                <InputField 
                  icon={<Mail size={20} />} 
                  label="Email Address (from signup)" 
                  placeholder="rajesh@example.com" 
                  name="email"
                  type="email"
                  value={formData.email}
                  onChange={handleInputChange}
                  disabled
                />
                <div className="md:col-span-2 space-y-6 bg-[#F8F7F5]/50 p-6 rounded-[2rem] border border-[#5C2D1F]/5 text-left">
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                    {/* State Selector */}
                    <div className="space-y-3 relative">
                      <label className="text-[10px] font-black uppercase tracking-[0.2em] text-[#5C2D1F]/40 ml-4 flex items-center gap-2">
                        <MapPin size={20} /> Operational State
                      </label>
                      <select 
                        value={selectedState}
                        onChange={(e) => handleStateChange(e.target.value)}
                        className="w-full bg-[#F8F7F5] border-2 border-transparent focus:border-[#FF5C35]/20 focus:bg-white rounded-[1.5rem] px-6 py-5 text-[#5C2D1F] font-bold outline-none transition-all cursor-pointer"
                      >
                        <option value="">Select State</option>
                        {Object.keys(STATE_CITY_MAP).map(st => (
                          <option key={st} value={st}>{st}</option>
                        ))}
                      </select>
                    </div>

                    {/* Quick Metro Suggestions */}
                    <div className="space-y-3">
                      <label className="text-[10px] font-black uppercase tracking-[0.2em] text-[#5C2D1F]/40 ml-4">
                        Quick Metro Suggestions
                      </label>
                      <div className="flex flex-wrap gap-2 pt-2">
                        {METRO_SUGGESTIONS.map(s => {
                          const isSelected = selectedCities.includes(s.city) && selectedState === s.state;
                          return (
                            <button
                              type="button"
                              key={s.city}
                              onClick={() => {
                                if (selectedState !== s.state) {
                                  setSelectedState(s.state);
                                  setSelectedCities([s.city]);
                                  setFormData(prev => ({ ...prev, city: s.city }));
                                } else {
                                  handleCityToggle(s.city);
                                }
                              }}
                              className={`px-4 py-2.5 rounded-xl text-[10px] font-black uppercase tracking-wider transition-all border ${
                                isSelected 
                                  ? 'bg-[#FF5C35] border-[#FF5C35] text-white shadow-lg shadow-[#FF5C35]/20' 
                                  : 'bg-white border-[#5C2D1F]/10 text-[#5C2D1F]/50 hover:border-[#FF5C35]/30 hover:text-[#FF5C35]'
                              }`}
                            >
                              {s.city}
                            </button>
                          );
                        })}
                      </div>
                    </div>
                  </div>

                  {/* Multiple City Selector Pills */}
                  {selectedState && (
                    <div className="space-y-3 pt-2">
                      <label className="text-[10px] font-black uppercase tracking-[0.2em] text-[#5C2D1F]/40 ml-4">
                        Select Operational Cities (Multiple Selection)
                      </label>
                      <div className="flex flex-wrap gap-3">
                        {STATE_CITY_MAP[selectedState].map(cityName => {
                          const isSelected = selectedCities.includes(cityName);
                          return (
                            <button
                              type="button"
                              key={cityName}
                              onClick={() => handleCityToggle(cityName)}
                              className={`px-5 py-3 rounded-full text-xs font-bold transition-all border-2 flex items-center gap-2 ${
                                isSelected 
                                  ? 'border-[#FF5C35] bg-[#FF5C35]/10 text-[#FF5C35] shadow-lg shadow-[#FF5C35]/5 scale-105' 
                                  : 'border-[#5C2D1F]/10 bg-white text-[#5C2D1F]/70 hover:border-[#FF5C35]/30'
                              }`}
                            >
                              {cityName}
                              {isSelected && <CheckCircle2 size={14} />}
                            </button>
                          );
                        })}
                      </div>
                    </div>
                  )}
                  {errors.city && (
                    <p className="text-[10px] font-black uppercase tracking-[0.2em] text-red-500 ml-4 pt-2">
                      {errors.city}
                    </p>
                  )}
                </div>
                <InputField 
                  icon={<Briefcase size={20} />} 
                  label="Years of Experience" 
                  placeholder="e.g. 5" 
                  name="experience"
                  type="number"
                  value={formData.experience}
                  onChange={handleInputChange}
                  onBlur={() => handleBlur('experience')}
                  error={errors.experience}
                />
                <div className="md:col-span-2 space-y-3">
                  <label className="text-[10px] font-black uppercase tracking-[0.2em] text-[#5C2D1F]/40 ml-4 flex items-center gap-2">
                    <FileText size={14} /> Brief Description
                  </label>
                  <textarea 
                    name="description"
                    value={formData.description}
                    onChange={handleInputChange}
                    placeholder="Tell us about your services and expertise..."
                    className="w-full bg-[#F8F7F5] border-2 border-transparent focus:border-[#FF5C35]/20 focus:bg-white rounded-[1.5rem] p-5 text-[#5C2D1F] font-bold outline-none transition-all placeholder:text-[#5C2D1F]/20 h-32 resize-none"
                  />
                </div>
              </motion.div>
            )}

            {currentStep === 2 && (
              <motion.div 
                key="step2"
                initial={{ opacity: 0, x: 20 }}
                animate={{ opacity: 1, x: 0 }}
                exit={{ opacity: 0, x: -20 }}
                className="grid grid-cols-1 md:grid-cols-2 gap-8"
              >
                <div className="md:col-span-2 text-center mb-4">
                  <h3 className="text-xl font-bold text-[#5C2D1F]">Identity Proof</h3>
                  <p className="text-[#5C2D1F]/50">Upload clear images of your government-issued ID cards.</p>
                </div>
                <FileUploadBox 
                  label="Aadhaar Card"
                  id="aadhaar"
                  preview={previews.aadhaar}
                  onChange={(e) => handleFileChange(e, 'aadhaar')}
                  icon={<FileText size={32} />}
                />
                <FileUploadBox 
                  label="PAN Card"
                  id="pan"
                  preview={previews.pan}
                  onChange={(e) => handleFileChange(e, 'pan')}
                  icon={<FileText size={32} />}
                />
              </motion.div>
            )}

            {currentStep === 3 && (
              <motion.div 
                key="step3"
                initial={{ opacity: 0, x: 20 }}
                animate={{ opacity: 1, x: 0 }}
                exit={{ opacity: 0, x: -20 }}
                className="grid grid-cols-1 md:grid-cols-2 gap-8"
              >
                <div className="md:col-span-2 text-center mb-4">
                  <h3 className="text-xl font-bold text-[#5C2D1F]">Business Verification</h3>
                  <p className="text-[#5C2D1F]/50">Prove your business legitimacy and showcase your professional presence.</p>
                </div>
                <FileUploadBox 
                  label="Business Proof"
                  id="businessProof"
                  preview={ previews.businessProof }
                  onChange={(e) => handleFileChange(e, 'businessProof')}
                  icon={<ShieldCheck size={32} />}
                  helper="License or Registration PDF/Image"
                />
                <FileUploadBox 
                  label="Business Photo"
                  id="businessPhoto"
                  preview={ previews.businessPhoto}
                  onChange={(e) => handleFileChange(e, 'businessPhoto')}
                  icon={<ImageIcon size={32} />}
                  helper="Workspace or team photo"
                />
                <div className="md:col-span-2">
                  <FileUploadBox 
                    label="Income Tax Return (ITR)"
                    id="itr"
                    preview={ previews.itr }
                    onChange={(e) => handleFileChange(e, 'itr')}
                    icon={<FileText size={32} />}
                    helper="Current assessment year (PDF/Image)"
                  />
                </div>
              </motion.div>
            )}

            {currentStep === 4 && (
              <motion.div 
                key="step4"
                initial={{ opacity: 0, x: 20 }}
                animate={{ opacity: 1, x: 0 }}
                exit={{ opacity: 0, x: -20 }}
                className="flex flex-col items-center"
              >
                <div className="text-center mb-8">
                  <h3 className="text-xl font-bold text-[#5C2D1F]">Live Verification</h3>
                  <p className="text-[#5C2D1F]/50">Take a live selfie to complete the identity verification process.</p>
                </div>
                
                {selfie ? (
                  <div className="relative group">
                    <img src={selfie} alt="Selfie" className="w-64 h-64 object-cover rounded-[3rem] border-8 border-white shadow-2xl" />
                    <button onClick={() => setSelfie(null)} className="absolute -top-3 -right-3 w-10 h-10 bg-white rounded-full shadow-lg flex items-center justify-center text-red-500 hover:scale-110 transition-transform">
                      <X size={20} />
                    </button>
                    <div className="mt-6 flex items-center justify-center gap-2 text-emerald-500 font-black tracking-wide uppercase text-xs">
                      <CheckCircle2 size={16} /> Verified Capture
                    </div>
                  </div>
                ) : showCamera ? (
                  <div className="relative w-full max-w-md aspect-square bg-[#5C2D1F] rounded-[3rem] overflow-hidden shadow-2xl">
                    <video ref={videoRef} autoPlay playsInline className="w-full h-full object-cover scale-x-[-1]" />
                    <div className="absolute inset-8 border-2 border-dashed border-white/30 rounded-full pointer-events-none" />
                    <button 
                      onClick={takeSelfie}
                      className="absolute bottom-6 left-1/2 -translate-x-1/2 w-20 h-20 bg-white rounded-full flex items-center justify-center shadow-2xl hover:scale-110 active:scale-95 transition-all p-1"
                    >
                      <div className="w-full h-full border-4 border-[#5C2D1F] rounded-full" />
                    </button>
                  </div>
                ) : (
                  <button 
                    onClick={startCamera}
                    className="w-full max-w-sm aspect-square bg-[#F8F7F5] border-4 border-dashed border-[#5C2D1F]/10 rounded-[3rem] flex flex-col items-center justify-center gap-4 hover:border-[#FF5C35]/30 hover:bg-[#FF5C35]/5 group transition-all"
                  >
                    <div className="w-24 h-24 bg-white shadow-xl rounded-full flex items-center justify-center text-[#FF5C35] group-hover:scale-110 transition-transform">
                      <Camera size={44} />
                    </div>
                    <span className="text-xl font-black text-[#5C2D1F]">Open Camera</span>
                    <p className="text-[10px] text-[#5C2D1F]/30 font-black uppercase tracking-[0.2em]">Live check required</p>
                  </button>
                )}
                <canvas ref={canvasRef} style={{ display: 'none' }} />
              </motion.div>
            )}

            {currentStep === 5 && (
              <motion.div 
                key="step5"
                initial={{ opacity: 0, x: 20 }}
                animate={{ opacity: 1, x: 0 }}
                exit={{ opacity: 0, x: -20 }}
                className="text-center py-8"
              >
                <div className="w-32 h-32 bg-emerald-50 text-emerald-500 rounded-full flex items-center justify-center mx-auto mb-8 animate-bounce">
                  <CheckCircle2 size={64} />
                </div>
                <h2 className="text-3xl font-black text-[#5C2D1F] tracking-tight mb-4">All Set!</h2>
                <p className="text-[#5C2D1F]/60 font-medium max-w-md mx-auto mb-10">
                  Great job! Your profile is ready for review. Once verified, you'll be visible to thousands of customers looking for services like yours.
                </p>
                <div className="bg-[#FFF5F1] p-6 rounded-3xl border border-[#FF5C35]/10 inline-block text-left mb-6">
                  <h4 className="text-[#FF5C35] font-black uppercase tracking-widest text-[10px] mb-4">Quick Summary</h4>
                  <div className="space-y-2">
                    <SummaryItem label="Business" value={formData.business_name} />
                    <SummaryItem label="Category" value={formData.category} />
                    <SummaryItem label="Type" value={formData.business_type} />
                    <SummaryItem label="Experience" value={`${formData.experience} Years`} />
                    <SummaryItem label="Location" value={formData.city} />
                  </div>
                </div>
              </motion.div>
            )}
          </AnimatePresence>

          {/* Navigation */}
          <div className="mt-16 flex items-center justify-between border-t border-[#5C2D1F]/5 pt-8">
            <button 
              disabled={currentStep === 1 || loading}
              onClick={() => setCurrentStep(prev => prev - 1)}
              className="flex items-center gap-2 text-[10px] font-black uppercase tracking-widest text-[#5C2D1F]/30 hover:text-[#FF5C35] transition-colors disabled:opacity-0"
            >
              <ArrowLeft size={16} /> Back
            </button>
            
            {currentStep < 5 ? (
              <div className="flex flex-wrap justify-end gap-3">
                <button
                  onClick={() => handleSubmit('skip')}
                  disabled={loading || !canSkip()}
                  title={!canSkip()
                    ? 'Fill business name, category, type, phone, and location to skip. Email is from signup.'
                    : 'Skip remaining steps. You can add documents later in Profile.'}
                  className="bg-white text-[#5C2D1F]/60 border border-[#5C2D1F]/15 px-6 py-5 rounded-[1.25rem] font-black uppercase text-[10px] tracking-[0.3em] hover:text-[#FF5C35] hover:border-[#FF5C35]/30 disabled:opacity-40 flex items-center gap-2 transition-all"
                >
                  Skip remaining
                </button>
                <button
                  onClick={() => handleSubmit('draft')}
                  disabled={loading || (currentStep === 1 && !canContinue())}
                  className="bg-[#FFF5F1] text-[#FF5C35] border border-[#FF5C35]/20 px-6 sm:px-8 py-5 rounded-[1.25rem] font-black uppercase text-[10px] tracking-[0.3em] hover:bg-[#FF5C35]/10 disabled:opacity-50 flex items-center gap-2 transition-all"
                >
                  {loading ? <Loader2 size={18} className="animate-spin" /> : 'Save as Draft'}
                </button>
                <button
                  onClick={() => setCurrentStep(prev => prev + 1)}
                  disabled={!canContinue()}
                  className="bg-[#5C2D1F] text-white px-6 sm:px-10 py-5 rounded-[1.25rem] font-black uppercase text-[10px] tracking-[0.3em] shadow-2xl hover:bg-[#FF5C35] hover:-translate-y-1 active:translate-y-0 transition-all disabled:opacity-20 disabled:translate-y-0 flex items-center gap-2"
                >
                  Continue <ChevronRight size={18} />
                </button>
              </div>
            ) : (
              <button
                onClick={() => handleSubmit('final')}
                disabled={loading}
                className="bg-[#FF5C35] text-white px-12 py-5 rounded-[1.25rem] font-black uppercase text-[10px] tracking-[0.3em] shadow-2xl shadow-[#FF5C35]/30 hover:-translate-y-1 active:translate-y-0 active:scale-95 transition-all flex items-center gap-3"
              >
                {loading ? <Loader2 size={18} className="animate-spin" /> : 'Submit Profile'}
                {!loading && <ShieldCheck size={18} />}
              </button>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};

const InputField = ({ icon, label, placeholder, name, type = 'text', value, onChange, onBlur, error, disabled }) => (
  <div className="space-y-3">
    <label className="text-[10px] font-black uppercase tracking-[0.2em] text-[#5C2D1F]/40 ml-4 flex items-center gap-2">
      {icon} {label}
    </label>
    <input 
      type={type}
      name={name}
      value={value}
      onChange={onChange}
      onBlur={onBlur}
      disabled={disabled}
      placeholder={placeholder}
      className={`w-full bg-[#F8F7F5] border-2 focus:bg-white rounded-[1.5rem] px-6 py-5 text-[#5C2D1F] font-bold outline-none transition-all placeholder:text-[#5C2D1F]/20 ${
        error ? 'border-red-500/50 bg-red-50/5' : 'border-transparent focus:border-[#FF5C35]/20'
      } ${disabled ? 'opacity-50 cursor-not-allowed' : ''}`}
    />
    {error && (
      <p className="text-[10px] font-black uppercase tracking-[0.2em] text-red-500 ml-4">
        {error}
      </p>
    )}
  </div>
);

const SelectField = ({ icon, label, placeholder, name, value, onChange, onBlur, error, options }) => (
  <div className="space-y-3">
    <label className="text-[10px] font-black uppercase tracking-[0.2em] text-[#5C2D1F]/40 ml-4 flex items-center gap-2">
      {icon} {label}
    </label>
    <select
      name={name}
      value={value}
      onChange={onChange}
      onBlur={onBlur}
      className={`w-full bg-[#F8F7F5] border-2 focus:bg-white rounded-[1.5rem] px-6 py-5 text-[#5C2D1F] font-bold outline-none transition-all cursor-pointer ${
        error ? 'border-red-500/50 bg-red-50/5' : 'border-transparent focus:border-[#FF5C35]/20'
      }`}
    >
      <option value="">{placeholder}</option>
      {options.map(opt => (
        <option key={opt} value={opt}>{opt}</option>
      ))}
    </select>
    {error && (
      <p className="text-[10px] font-black uppercase tracking-[0.2em] text-red-500 ml-4">
        {error}
      </p>
    )}
  </div>
);

const FileUploadBox = ({ label, id, preview, onChange, icon, helper }) => (
  <div className="space-y-4">
    <label className="text-[10px] font-black uppercase tracking-[0.2em] text-[#5C2D1F]/40 ml-4">{label}</label>
    <div className={`relative h-56 rounded-[2.5rem] border-4 border-dashed transition-all duration-300 group overflow-hidden ${
      preview ? 'border-emerald-500/20 bg-emerald-50/5' : 'border-[#5C2D1F]/5 bg-[#F8F7F5] hover:border-[#FF5C35]/20 hover:bg-[#FF5C35]/5'
    }`}>
      <input 
        type="file" 
        className="absolute inset-0 opacity-0 cursor-pointer z-10" 
        onChange={onChange}
        accept={id === 'businessProof' || id === 'itr' ? ".pdf,image/*" : "image/*"}
      />
      {preview ? (
        <div className="w-full h-full p-3">
          <div className="relative w-full h-full">
            {(id === 'businessProof' || id === 'itr') && preview.startsWith('data:application/pdf') ? (
              <div className="w-full h-full flex flex-col items-center justify-center bg-white rounded-[1.8rem] border border-emerald-100 text-emerald-600">
                <FileText size={48} />
                <span className="text-xs font-black uppercase tracking-widest mt-2">Document Attached</span>
              </div>
            ) : (
              <img src={preview} alt="Preview" className="w-full h-full object-cover rounded-[1.8rem]" />
            )}
            <div className="absolute -top-1 -right-1 bg-emerald-500 text-white rounded-full p-1 shadow-lg">
              <CheckCircle2 size={16} />
            </div>
          </div>
        </div>
      ) : (
        <div className="w-full h-full flex flex-col items-center justify-center text-center p-6">
          <div className="w-16 h-16 bg-white shadow-xl rounded-2xl flex items-center justify-center text-[#5C2D1F]/20 group-hover:text-[#FF5C35] mb-4 transition-all group-hover:scale-110">
            {icon}
          </div>
          <span className="text-sm font-black text-[#5C2D1F] mb-1">Click or Drag</span>
          <p className="text-[9px] text-[#5C2D1F]/30 font-black uppercase tracking-widest">{helper || 'Supported: JPG, PNG'}</p>
        </div>
      )}
    </div>
  </div>
);

const SummaryItem = ({ label, value }) => (
  <div className="flex items-center gap-3">
    <div className="w-2 h-2 rounded-full bg-[#FF5C35]" />
    <span className="text-[11px] font-bold text-[#5C2D1F]/40 uppercase tracking-widest">{label}:</span>
    <span className="text-[11px] font-black text-[#5C2D1F] uppercase tracking-widest">{value || 'N/A'}</span>
  </div>
);

export default OnboardingPage;
