import React, { useState, useEffect, useRef } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { 
  Mail, 
  Phone, 
  User, 
  Building2, 
  ChevronRight, 
  Check, 
  AlertCircle,
  Loader2,
  ArrowLeft,
  RefreshCw
} from 'lucide-react';
import { useNavigate, useLocation } from 'react-router-dom';
import { useVendor } from '../VendorContext';
import bgVideo from '../../assets/Event_Management_Marketplace_Animation.mp4';

const AuthPage = () => {
  const navigate = useNavigate();
  const location = useLocation();
  const { login, isLoggedIn } = useVendor();
  
  const queryParams = new URLSearchParams(location.search);
  const initialTab = queryParams.get('tab') === 'register' ? false : true;

  const [isLogin, setIsLogin] = useState(initialTab);
  const [showOtpInput, setShowOtpInput] = useState(false);
  const [otp, setOtp] = useState(['', '', '', '', '', '']);
  const otpRefs = useRef([]);
  const [loading, setLoading] = useState(false);
  const [resendLoading, setResendLoading] = useState(false);
  const [toast, setToast] = useState(null);

  // Auto-login redirect
  useEffect(() => {
    if (isLoggedIn) {
      navigate('/portal/dashboard');
    }
  }, [isLoggedIn, navigate]);

  // Form States
  const [formData, setFormData] = useState({
    email: '',
    name: '',
    businessName: '',
    phone: '',
  });

  const [errors, setErrors] = useState({});
  const [touched, setTouched] = useState({});

  const handleTabSwitch = (val) => {
    setIsLogin(val);
    setShowOtpInput(false);
    setOtp(['', '', '', '', '', '']);
    setErrors({});
    setTouched({});
  };

  const showToast = (message, type = 'success') => {
    setToast({ message, type });
    setTimeout(() => setToast(null), 4000);
  };

  const handleBlur = (e) => {
    const { name, value } = e.target;
    setTouched({ ...touched, [name]: true });
    validateField(name, value);
  };

  const handleChange = (e) => {
    const { name, value } = e.target;
    setFormData({ ...formData, [name]: value });
    if (touched[name]) {
      validateField(name, value);
    }
  };

  const validateField = (name, value) => {
    let error = '';
    if (name === 'email') {
      if (!value) error = 'Email is required';
      else if (!/\S+@\S+\.\S+/.test(value)) error = 'Invalid email format';
    }
    if (name === 'phone' && !isLogin) {
      if (!value) error = 'Phone is required';
      else if (!/^\d{10}$/.test(value)) error = 'Must be 10 digits';
    }
    if (!isLogin && (name === 'name' || name === 'businessName')) {
      if (!value) error = `${name === 'name' ? 'Name' : 'Business Name'} is required`;
    }
    setErrors(prev => ({ ...prev, [name]: error }));
    return !error;
  };

  const handleSendOtp = async (isResend = false) => {
    const fieldsToValidate = isLogin ? ['email'] : ['name', 'businessName', 'email', 'phone'];
    let isValid = true;
    fieldsToValidate.forEach(field => {
      if (!validateField(field, formData[field])) isValid = false;
    });

    if (!isValid) {
      showToast('Please check all fields', 'error');
      return;
    }

    if (isResend) setResendLoading(true);
    else setLoading(true);

    try {
      const response = await fetch('http://localhost:5000/api/auth/send-otp', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ email: formData.email }),
      });

      const data = await response.json();
      if (response.ok) {
        showToast(isResend ? 'Verification code resent!' : 'OTP sent to your email!', 'success');
        setShowOtpInput(true);
        // Autofocus first OTP field
        setTimeout(() => otpRefs.current[0]?.focus(), 100);
      } else {
        const errorMessage = typeof data.error === 'object' ? data.error.message : data.error;
        showToast(errorMessage || 'Failed to send OTP', 'error');
      }
    } catch (err) {
      showToast('Server connection error', 'error');
    } finally {
      if (isResend) setResendLoading(false);
      else setLoading(false);
    }
  };

  const handleOtpChange = (index, value) => {
    if (isNaN(value)) return;
    const newOtp = [...otp];
    newOtp[index] = value.slice(-1);
    setOtp(newOtp);

    // Move to next field
    if (value && index < 5) {
      otpRefs.current[index + 1]?.focus();
    }
  };

  const handleKeyDown = (index, e) => {
    if (e.key === 'Backspace' && !otp[index] && index > 0) {
      otpRefs.current[index - 1]?.focus();
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!showOtpInput) {
      handleSendOtp();
      return;
    }

    const otpString = otp.join('');
    if (otpString.length < 6) {
      showToast('Please enter the full 6-digit code', 'error');
      return;
    }

    setLoading(true);
    try {
      const payload = {
        email: formData.email,
        otp: otpString,
        ...(isLogin ? {} : {
          name: formData.name,
          phone: formData.phone,
          businessName: formData.businessName,
          role: 'vendor'
        })
      };

      const response = await fetch('http://localhost:5000/api/auth/verify-otp', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(payload),
      });

      const data = await response.json();
      if (response.ok) {
        showToast(data.message || 'Verification successful!', 'success');
        localStorage.setItem('token', data.token);
        
        // Merge user and vendor data for the context to handle everything in one object
        const vendorData = {
          ...data.user,
          ...(data.vendor || {})
        };
        
        localStorage.setItem('user', JSON.stringify(vendorData));
        login(vendorData);
        
        // Final redirection logic will be handled by Layout or Context check
        setTimeout(() => navigate('/portal/dashboard'), 1000);
      } else {
        const errorMessage = typeof data.error === 'object' ? data.error.message : data.error;
        showToast(errorMessage || 'Invalid verification code', 'error');
      }
    } catch (err) {
      showToast('Server connection error', 'error');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="relative min-h-screen w-full flex items-center justify-center overflow-hidden font-sans">
      <video autoPlay loop muted playsInline className="absolute top-0 left-0 w-full h-full object-cover z-0">
        <source src={bgVideo} type="video/mp4" />
      </video>
      <div className="absolute top-0 left-0 w-full h-full bg-black/40 z-10 backdrop-blur-[2px]"></div>
      <div className="absolute top-0 left-0 w-full h-full bg-gradient-to-br from-indigo-900/40 via-transparent to-blue-900/40 z-10"></div>

      <AnimatePresence>
        {toast && (
          <motion.div initial={{ y: -100, opacity: 0 }} animate={{ y: 0, opacity: 1 }} exit={{ y: -100, opacity: 0 }}
            className={`fixed top-8 left-1/2 -translate-x-1/2 z-[100] px-6 py-3 rounded-2xl shadow-2xl flex items-center gap-3 border backdrop-blur-md ${
              toast.type === 'success' ? 'bg-emerald-500/20 border-emerald-500/50 text-white' : 'bg-red-500/20 border-red-500/50 text-white'
            }`}>
            {toast.type === 'success' ? <Check size={20} /> : <AlertCircle size={20} />}
            <span className="font-bold text-sm tracking-wide">{toast.message}</span>
          </motion.div>
        )}
      </AnimatePresence>

      <motion.div initial={{ rotateY: 90, opacity: 0, scale: 0.85 }} animate={{ rotateY: 0, opacity: 1, scale: 1 }}
        transition={{ duration: 0.6, ease: [0.34, 1.56, 0.64, 1] }} className="relative z-20 w-full max-w-[480px] mx-4">
        <div className="bg-white/10 backdrop-blur-xl border border-white/20 rounded-[2.5rem] shadow-[0_32px_64px_-16px_rgba(0,0,0,0.5)] overflow-hidden">
          
          <div className="px-8 pt-10 pb-6">
            <div className="text-center mb-8">
              <h2 className="text-4xl font-black text-white tracking-tighter mb-2">Infiesta</h2>
              <p className="text-white/50 text-xs font-bold uppercase tracking-[0.3em]">Infinite Celebrations</p>
            </div>

            {!showOtpInput && (
              <div className="flex bg-white/5 rounded-2xl p-1.5 relative border border-white/10">
                <motion.div className="absolute h-[calc(100%-12px)] top-1.5 bg-white shadow-xl rounded-xl z-0"
                  initial={false} animate={{ x: isLogin ? 0 : '100%', width: '50%' }}
                  transition={{ type: "spring", stiffness: 300, damping: 30 }} />
                <button onClick={() => handleTabSwitch(true)} className={`flex-1 py-3 text-xs font-black uppercase tracking-widest relative z-10 transition-colors duration-300 ${isLogin ? 'text-indigo-900' : 'text-white/60 hover:text-white'}`}>Login</button>
                <button onClick={() => handleTabSwitch(false)} className={`flex-1 py-3 text-xs font-black uppercase tracking-widest relative z-10 transition-colors duration-300 ${!isLogin ? 'text-indigo-900' : 'text-white/60 hover:text-white'}`}>Register</button>
              </div>
            )}
          </div>

          <div className="px-8 pb-10">
            <form onSubmit={handleSubmit} className="space-y-6">
              <AnimatePresence mode="wait">
                {!showOtpInput ? (
                  isLogin ? (
                    <motion.div key="login" initial={{ x: 20, opacity: 0 }} animate={{ x: 0, opacity: 1 }} exit={{ x: -20, opacity: 0 }} className="space-y-5">
                      <InputField label="Gmail Address" type="email" name="email" icon={<Mail size={18} />} value={formData.email} onChange={handleChange} onBlur={handleBlur} error={errors.email} placeholder="e.g. hello@gmail.com" />
                    </motion.div>
                  ) : (
                    <motion.div key="register" initial={{ x: -20, opacity: 0 }} animate={{ x: 0, opacity: 1 }} exit={{ x: 20, opacity: 0 }} className="space-y-4">
                      <div className="grid grid-cols-2 gap-4">
                        <InputField label="Full Name" type="text" name="name" icon={<User size={18} />} value={formData.name} onChange={handleChange} onBlur={handleBlur} error={errors.name} placeholder="Your Name" />
                        <InputField label="Company" type="text" name="businessName" icon={<Building2 size={18} />} value={formData.businessName} onChange={handleChange} onBlur={handleBlur} error={errors.businessName} placeholder="Business Ltd" />
                      </div>
                      <InputField label="Phone (+91)" type="tel" name="phone" icon={<Phone size={18} />} value={formData.phone} onChange={handleChange} onBlur={handleBlur} error={errors.phone} placeholder="10 Digits" />
                      <InputField label="Email Address" type="email" name="email" icon={<Mail size={18} />} value={formData.email} onChange={handleChange} onBlur={handleBlur} error={errors.email} placeholder="Work Email" />
                    </motion.div>
                  )
                ) : (
                  <motion.div key="otp" initial={{ scale: 0.9, opacity: 0 }} animate={{ scale: 1, opacity: 1 }} exit={{ scale: 0.9, opacity: 0 }} className="space-y-8 py-4">
                    <div className="text-center">
                      <h3 className="text-xl font-black text-white mb-2">Verify your Email</h3>
                      <p className="text-white/60 text-sm font-medium">We sent a 6-digit code to <br/><span className="text-white font-bold">{formData.email}</span></p>
                    </div>
                    
                    <div className="flex justify-between gap-2">
                      {otp.map((digit, i) => (
                        <input key={i} ref={el => otpRefs.current[i] = el} type="text" maxLength="1" value={digit}
                          onChange={e => handleOtpChange(i, e.target.value)} onKeyDown={e => handleKeyDown(i, e)}
                          className="w-12 h-14 bg-white/5 border-2 border-white/10 rounded-xl text-center text-xl font-black text-white outline-none focus:border-white/40 focus:bg-white/10 transition-all" />
                      ))}
                    </div>

                    <div className="flex flex-col gap-3 items-center">
                      <button type="button" onClick={() => handleSendOtp(true)} disabled={resendLoading} className="text-xs font-black uppercase tracking-widest text-white/40 hover:text-white transition-colors flex items-center gap-2">
                        {resendLoading ? <Loader2 size={14} className="animate-spin" /> : <RefreshCw size={14} />}
                        Resend Code
                      </button>
                      <button type="button" onClick={() => setShowOtpInput(false)} className="text-xs font-black uppercase tracking-widest text-white/40 hover:text-white transition-colors flex items-center gap-2">
                        <ArrowLeft size={14} />
                        Change Email
                      </button>
                    </div>
                  </motion.div>
                )}
              </AnimatePresence>

              <button type="submit" disabled={loading} className="w-full relative group overflow-hidden py-4 bg-white text-indigo-900 rounded-2xl font-black uppercase text-xs tracking-[0.2em] shadow-2xl hover:scale-[1.02] active:scale-[0.98] transition-all disabled:opacity-50">
                <span className="relative z-10 flex items-center justify-center gap-2">
                  {loading ? <Loader2 size={16} className="animate-spin" /> : (
                    <>
                      {showOtpInput ? 'Verify & Continue' : (isLogin ? 'Send Secure OTP' : 'Create & Verify')}
                      <ChevronRight size={16} className="group-hover:translate-x-1 transition-transform" />
                    </>
                  )}
                </span>
                <div className="absolute top-0 left-0 w-full h-full bg-gradient-to-r from-transparent via-white/50 to-transparent -translate-x-full group-hover:translate-x-full transition-transform duration-700"></div>
              </button>
            </form>
          </div>
        </div>
      </motion.div>
    </div>
  );
};

const InputField = ({ label, type, name, icon, value, onChange, onBlur, error, placeholder }) => {
  const [focused, setFocused] = useState(false);
  const active = focused || (value && value.length > 0);

  return (
    <div className="space-y-1 group">
      <div className="relative">
        <motion.label initial={false} animate={{ y: active ? -24 : 0, scale: active ? 0.8 : 1, x: active ? -8 : 0, color: active ? 'rgba(255,255,255,0.6)' : 'rgba(255,255,255,0.3)' }}
          className="absolute left-10 top-1/2 -translate-y-1/2 pointer-events-none text-xs font-black uppercase tracking-widest z-10">{label}</motion.label>
        <div className={`absolute left-4 top-1/2 -translate-y-1/2 transition-colors duration-300 ${focused ? 'text-white' : 'text-white/30'}`}>{icon}</div>
        <input type={type} name={name} value={value} onChange={onChange} onBlur={(e) => { setFocused(false); onBlur(e); }} onFocus={() => setFocused(true)} placeholder={focused ? placeholder : ''}
          className={`w-full bg-white/5 border-2 transition-all duration-300 px-10 py-4 pt-5 rounded-2xl text-sm font-bold text-white placeholder:text-white/10 outline-none ${error ? 'border-red-500/50 bg-red-500/5 shadow-[0_0_15px_rgba(239,44,44,0.1)]' : focused ? 'border-white/40 bg-white/10 shadow-[0_0_20px_rgba(255,255,255,0.05)]' : 'border-white/10'}`} />
        <div className="absolute right-4 top-1/2 -translate-y-1/2">
           {error && <AlertCircle size={16} className="text-red-500" />}
           {!error && value && value.length > 3 && !focused && <Check size={16} className="text-emerald-500/60" />}
        </div>
      </div>
      <AnimatePresence>{error && <motion.p initial={{ opacity: 0, y: -5 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: -5 }} className="text-[10px] font-black uppercase tracking-widest text-red-500 ml-4">{error}</motion.p>}</AnimatePresence>
    </div>
  );
};

export default AuthPage;
