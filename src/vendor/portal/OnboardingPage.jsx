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

const OnboardingPage = () => {
  const navigate = useNavigate();
  const { vendor, updateVendorProfile } = useVendor();
  const [currentStep, setCurrentStep] = useState(1);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);
  
  // Form State
  const [formData, setFormData] = useState({
    name: vendor?.name || '',
    business_name: vendor?.business_name || '',
    phone: vendor?.phone || '',
    email: vendor?.email || '',
    city: vendor?.city || '',
    experience: vendor?.experience || '',
    description: vendor?.description || ''
  });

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
    setFormData(prev => ({ ...prev, [name]: value }));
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

  const handleSubmit = async () => {
    setLoading(true);
    setError(null);

    const data = new FormData();
    // Appending text fields
    Object.keys(formData).forEach(key => data.append(key, formData[key]));
    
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
        updateVendorProfile({ onboarding_completed: true, ...vendorUpdate });
        navigate('/portal/dashboard');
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
      return formData.name && formData.business_name && formData.phone && formData.city && formData.experience;
    }
    // Make file uploads and selfie optional to avoid blocking users
    return true;
  };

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
                />
                <InputField 
                  icon={<Building2 size={20} />} 
                  label="Business Name" 
                  placeholder="e.g. Royal Caterers" 
                  name="business_name"
                  value={formData.business_name}
                  onChange={handleInputChange}
                />
                <InputField 
                  icon={<Phone size={20} />} 
                  label="Phone Number" 
                  placeholder="+91 98765 43210" 
                  name="phone"
                  value={formData.phone}
                  onChange={handleInputChange}
                />
                <InputField 
                  icon={<Mail size={20} />} 
                  label="Email Address" 
                  placeholder="rajesh@example.com" 
                  name="email"
                  type="email"
                  value={formData.email}
                  onChange={handleInputChange}
                  disabled
                />
                <InputField 
                  icon={<MapPin size={20} />} 
                  label="City" 
                  placeholder="Pune, Maharashtra" 
                  name="city"
                  value={formData.city}
                  onChange={handleInputChange}
                />
                <InputField 
                  icon={<Briefcase size={20} />} 
                  label="Years of Experience" 
                  placeholder="e.g. 5" 
                  name="experience"
                  type="number"
                  value={formData.experience}
                  onChange={handleInputChange}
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
              <div className="flex gap-4">
                <button 
                  onClick={handleSubmit}
                  disabled={loading || (currentStep === 1 && !canContinue())}
                  className="bg-[#FFF5F1] text-[#FF5C35] border border-[#FF5C35]/20 px-6 sm:px-8 py-5 rounded-[1.25rem] font-black uppercase text-[10px] tracking-[0.3em] hover:bg-[#FF5C35]/10 disabled:opacity-50 flex items-center gap-2 transition-all"
                >
                  {loading ? <Loader2 size={18} className="animate-spin" /> : 'Save & Finish'}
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
                onClick={handleSubmit}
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

const InputField = ({ icon, label, placeholder, name, type = 'text', value, onChange, disabled }) => (
  <div className="space-y-3">
    <label className="text-[10px] font-black uppercase tracking-[0.2em] text-[#5C2D1F]/40 ml-4 flex items-center gap-2">
      {icon} {label}
    </label>
    <input 
      type={type}
      name={name}
      value={value}
      onChange={onChange}
      disabled={disabled}
      placeholder={placeholder}
      className={`w-full bg-[#F8F7F5] border-2 border-transparent focus:border-[#FF5C35]/20 focus:bg-white rounded-[1.5rem] px-6 py-5 text-[#5C2D1F] font-bold outline-none transition-all placeholder:text-[#5C2D1F]/20 ${disabled ? 'opacity-50 cursor-not-allowed' : ''}`}
    />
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
