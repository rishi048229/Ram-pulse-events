import React, { useState, useEffect, useRef } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import {
  Mail,
  Phone,
  User,
  Check,
  AlertCircle,
  Loader2,
  ArrowLeft,
  RefreshCw,
  Lock,
} from 'lucide-react';
import { useNavigate, useLocation, Link } from 'react-router-dom';
import { API_BASE } from '../../utils/api';
import { useVendor } from '../VendorContext';

const formatApiError = (err, fallback) => {
  if (!err) return fallback;
  if (typeof err === 'string') return err;
  if (typeof err.message === 'string') return err.message;
  return fallback;
};

const AuthPage = () => {
  const navigate = useNavigate();
  const location = useLocation();
  const { login, isLoggedIn, vendor } = useVendor();

  const queryParams = new URLSearchParams(location.search);
  const initialTab = queryParams.get('tab') === 'register' ? false : true;

  const [isLogin, setIsLogin] = useState(initialTab);
  // Proof from the server that the signup email passed OTP verification.
  const emailProof = useRef('');
  const [loginMethod, setLoginMethod] = useState('password');
  const [showOtpInput, setShowOtpInput] = useState(false);
  const [otp, setOtp] = useState(['', '', '', '', '', '']);
  const otpRefs = useRef([]);
  const [loading, setLoading] = useState(false);
  const [resendLoading, setResendLoading] = useState(false);
  const [toast, setToast] = useState(null);
  const [registerStep, setRegisterStep] = useState(1);
  const [devOtp, setDevOtp] = useState('');

  useEffect(() => {
    if (!isLoggedIn) return;
    navigate(vendor?.onboarding_completed ? '/portal/dashboard' : '/portal/onboarding', { replace: true });
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const [formData, setFormData] = useState(() => {
    try {
      const draft = sessionStorage.getItem('vendorJoinDraft');
      if (draft) {
        const d = JSON.parse(draft);
        return {
          name: d.name || '',
          email: d.email || '',
          phone: d.phone || '',
          password: '',
          confirmPassword: '',
        };
      }
    } catch { /* ignore */ }
    return { name: '', email: '', phone: '', password: '', confirmPassword: '' };
  });

  useEffect(() => {
    const fromJoin = queryParams.get('from') === 'join';
    if (fromJoin) {
      setIsLogin(false);
      setRegisterStep(1);
    }
  }, [location.search]);

  const [errors, setErrors] = useState({});
  const [touched, setTouched] = useState({});

  const handleTabSwitch = (val) => {
    setIsLogin(val);
    setLoginMethod('password');
    setShowOtpInput(false);
    setOtp(['', '', '', '', '', '']);
    setErrors({});
    setTouched({});
    setRegisterStep(1);
    setFormData({
      name: '',
      email: '',
      phone: '',
      password: '',
      confirmPassword: '',
    });
  };

  const showToast = (message, type = 'success') => {
    setToast({ message: formatApiError(message, 'Something went wrong'), type });
    setTimeout(() => setToast(null), 4000);
  };

  const handleBlur = (e) => {
    const { name, value } = e.target;
    setTouched({ ...touched, [name]: true });
    validateField(name, value);
  };

  const handleChange = (e) => {
    const { name, value } = e.target;
    let cleanedValue = value;

    if (name === 'phone') {
      cleanedValue = value.replace(/\D/g, '').slice(0, 10);
    } else if (name === 'name') {
      cleanedValue = value.replace(/[^a-zA-Z\s]/g, '');
    } else if (name === 'email') {
      cleanedValue = value.replace(/\s/g, '');
    }

    setFormData((prev) => ({ ...prev, [name]: cleanedValue }));
    if (touched[name]) {
      validateField(name, cleanedValue);
    }
  };

  const validateField = (name, value) => {
    let error = '';
    if (name === 'email') {
      if (!value) error = 'Email is required';
      else if (!/\S+@\S+\.\S+/.test(value)) error = 'Enter a valid email';
    }
    if (name === 'phone' && !isLogin) {
      if (!value) error = 'Phone is required';
      else if (!/^\d{10}$/.test(value)) error = 'Must be exactly 10 digits';
    }
    if (name === 'password') {
      if (!value) error = 'Password is required';
      else if (!isLogin && value.length < 8) error = 'At least 8 characters';
      else if (!isLogin && !/[A-Z]/.test(value)) error = 'Add one uppercase letter';
      else if (!isLogin && !/[a-z]/.test(value)) error = 'Add one lowercase letter';
      else if (!isLogin && !/\d/.test(value)) error = 'Add one number';
      else if (!isLogin && !/[@$!%*?&#^()_+=\[\]{}|\\:;'"<>,.?/~`-]/.test(value)) error = 'Add one special character';
    }
    if (name === 'confirmPassword' && !isLogin) {
      if (!value) error = 'Please confirm your password';
      else if (value !== formData.password) error = 'Passwords do not match';
    }
    if (!isLogin && name === 'name') {
      if (!value) error = 'Name is required';
      else if (value.trim().length < 3) error = 'Name must be at least 3 characters';
      else if (!/^[a-zA-Z\s]+$/.test(value)) error = 'Only letters and spaces';
    }
    setErrors((prev) => ({ ...prev, [name]: error }));
    return !error;
  };

  const completeLogin = (data, goOnboardingIfNeeded = true) => {
    localStorage.setItem('token', data.token);
    const onboardingDraft = sessionStorage.getItem('vendorJoinDraft');
    if (onboardingDraft) {
      sessionStorage.setItem('vendorOnboardingDraft', onboardingDraft);
    }
    sessionStorage.removeItem('vendorJoinDraft');
    const vendorData = {
      ...data.user,
      ...(data.vendor || {}),
      userId: data.user?.id,
      vendorProfileId: data.vendor?.id,
      created_at: data.user?.created_at || data.vendor?.created_at,
    };
    localStorage.setItem('user', JSON.stringify(vendorData));
    login(vendorData);
    setTimeout(() => {
      if (!goOnboardingIfNeeded || vendorData.onboarding_completed) {
        navigate('/portal/dashboard');
      } else {
        navigate('/portal/onboarding');
      }
    }, 600);
  };

  const sendLoginOtp = async (isResend = false) => {
    const emailValid = validateField('email', formData.email);
    setTouched((prev) => ({ ...prev, email: true }));
    if (!emailValid) return;

    if (isResend) setResendLoading(true);
    else setLoading(true);

    try {
      const response = await fetch(`${API_BASE}/auth/send-otp`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ email: formData.email }),
      });
      const data = await response.json();
      if (response.ok) {
        showToast(
          data.devOtp ? 'Email could not send. Use the code shown below.' : (isResend ? 'New code sent to your email' : 'We sent a 6-digit code to your email'),
          data.devOtp ? 'error' : 'success'
        );
        setDevOtp(data.devOtp || '');
        setShowOtpInput(true);
        setTimeout(() => otpRefs.current[0]?.focus(), 100);
      } else {
        showToast(formatApiError(data.error, 'Could not send code. Try again.'), 'error');
      }
    } catch {
      showToast('Cannot reach the server. Make sure it is running.', 'error');
    } finally {
      if (isResend) setResendLoading(false);
      else setLoading(false);
    }
  };

  const handleSendOtp = async (isResend = false) => {
    const fieldsToValidate = ['name', 'email', 'phone'];
    let isValid = true;
    fieldsToValidate.forEach((field) => {
      if (!validateField(field, formData[field])) isValid = false;
    });

    if (!isValid) {
      showToast('Please fill name, email and phone', 'error');
      return;
    }

    if (isResend) setResendLoading(true);
    else setLoading(true);

    try {
      const response = await fetch(`${API_BASE}/auth/send-otp`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          email: formData.email,
          phone: formData.phone,
          name: formData.name,
          isRegister: true,
        }),
      });

      const data = await response.json();
      if (response.ok) {
        showToast(
          data.devOtp ? 'Email could not send. Use the code shown below.' : (isResend ? 'New code sent to your email' : 'We sent a 6-digit code to your email'),
          data.devOtp ? 'error' : 'success'
        );
        setDevOtp(data.devOtp || '');
        setShowOtpInput(true);
        setRegisterStep(2);
        setTimeout(() => otpRefs.current[0]?.focus(), 100);
      } else {
        showToast(formatApiError(data.error, 'Could not send code. Try again.'), 'error');
      }
    } catch {
      showToast('Cannot reach the server. Make sure it is running.', 'error');
    } finally {
      if (isResend) setResendLoading(false);
      else setLoading(false);
    }
  };

  const handleOtpChange = (index, value) => {
    const digits = value.replace(/\D/g, '');
    if (digits.length > 1) {
      const next = ['', '', '', '', '', ''];
      digits.slice(0, 6).split('').forEach((d, i) => {
        next[i] = d;
      });
      setOtp(next);
      otpRefs.current[Math.min(digits.length, 5)]?.focus();
      return;
    }

    const newOtp = [...otp];
    newOtp[index] = digits.slice(-1);
    setOtp(newOtp);
    if (digits && index < 5) {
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

    if (isLogin && loginMethod === 'password') {
      const emailValid = validateField('email', formData.email);
      const passwordValid = validateField('password', formData.password);
      setTouched((prev) => ({ ...prev, email: true, password: true }));

      if (!emailValid || !passwordValid) {
        showToast('Please check email and password', 'error');
        return;
      }

      setLoading(true);
      try {
        const response = await fetch(`${API_BASE}/auth/login`, {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ email: formData.email, password: formData.password }),
        });
        const data = await response.json();
        if (response.ok) {
          showToast('Welcome back!', 'success');
          completeLogin(data);
        } else {
          showToast(formatApiError(data.error, 'Invalid email or password'), 'error');
        }
      } catch {
        showToast('Cannot reach the server. Make sure it is running.', 'error');
      } finally {
        setLoading(false);
      }
      return;
    }

    if (isLogin && loginMethod === 'otp') {
      if (!showOtpInput) {
        await sendLoginOtp(false);
        return;
      }

      const otpString = otp.join('');
      if (otpString.length < 6) {
        showToast('Enter the 6-digit code from your email', 'error');
        return;
      }

      setLoading(true);
      try {
        const response = await fetch(`${API_BASE}/auth/verify-otp`, {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ email: formData.email, otp: otpString }),
        });
        const data = await response.json();
        if (response.ok) {
          showToast('Welcome back!', 'success');
          completeLogin(data);
        } else {
          showToast(formatApiError(data.error, 'That code is not correct'), 'error');
        }
      } catch {
        showToast('Cannot reach the server. Make sure it is running.', 'error');
      } finally {
        setLoading(false);
      }
      return;
    }

    if (!isLogin) {
      if (registerStep === 1) {
        const nameValid = validateField('name', formData.name);
        const emailValid = validateField('email', formData.email);
        const phoneValid = validateField('phone', formData.phone);
        setTouched((prev) => ({ ...prev, name: true, email: true, phone: true }));
        if (nameValid && emailValid && phoneValid) {
          await handleSendOtp();
        } else {
          showToast('Please fill name, email and phone', 'error');
        }
        return;
      }

      if (registerStep === 2) {
        const otpString = otp.join('');
        if (otpString.length < 6) {
          showToast('Enter the 6-digit code from your email', 'error');
          return;
        }

        setLoading(true);
        try {
          const response = await fetch(`${API_BASE}/auth/verify-otp`, {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ email: formData.email, otp: otpString, isRegister: true }),
          });
          const data = await response.json();
          if (response.ok) {
            emailProof.current = data.verificationToken || '';
            showToast('Email verified. Now create a password.', 'success');
            setShowOtpInput(false);
            setRegisterStep(3);
          } else {
            showToast(formatApiError(data.error, 'That code is not correct'), 'error');
          }
        } catch {
          showToast('Cannot reach the server. Make sure it is running.', 'error');
        } finally {
          setLoading(false);
        }
        return;
      }

      if (registerStep === 3) {
        const passwordValid = validateField('password', formData.password);
        const confirmValid = validateField('confirmPassword', formData.confirmPassword);
        setTouched((prev) => ({ ...prev, password: true, confirmPassword: true }));

        if (!passwordValid || !confirmValid) {
          showToast('Please check the password rules', 'error');
          return;
        }

        setLoading(true);
        try {
          const response = await fetch(`${API_BASE}/auth/register`, {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({
              name: formData.name,
              email: formData.email,
              phone: formData.phone,
              password: formData.password,
              role: 'vendor',
              verification_token: emailProof.current,
            }),
          });
          const data = await response.json();
          if (response.ok) {
            showToast('Account created!', 'success');
            completeLogin(data, true);
          } else {
            showToast(formatApiError(data.error, 'Could not create account'), 'error');
          }
        } catch {
          showToast('Cannot reach the server. Make sure it is running.', 'error');
        } finally {
          setLoading(false);
        }
      }
    }
  };

  const getPasswordStrength = (pass) => {
    if (!pass) return { score: 0, label: 'None', color: 'bg-gray-200' };
    let score = 0;
    if (pass.length >= 8) score++;
    if (/[A-Z]/.test(pass)) score++;
    if (/[a-z]/.test(pass)) score++;
    if (/\d/.test(pass)) score++;
    if (/[@$!%*?&#^()_+=\[\]{}|\\:;'"<>,.?/~`-]/.test(pass)) score++;
    if (score <= 2) return { score, label: 'Weak', color: 'bg-red-500' };
    if (score <= 4) return { score, label: 'Okay', color: 'bg-yellow-500' };
    return { score, label: 'Strong', color: 'bg-emerald-500' };
  };

  const strength = getPasswordStrength(formData.password);

  const submitLabel = () => {
    if (loading) return 'Please wait…';
    if (showOtpInput) return 'Verify code';
    if (isLogin) return loginMethod === 'password' ? 'Sign in' : 'Send login code';
    if (registerStep === 1) return 'Send verification code';
    if (registerStep === 3) return 'Create account';
    return 'Continue';
  };

  return (
    <div className="min-h-screen bg-[#FFF8F4] flex items-center justify-center px-4 py-10">
      <AnimatePresence>
        {toast && (
          <motion.div
            initial={{ y: -16, opacity: 0 }}
            animate={{ y: 0, opacity: 1 }}
            exit={{ y: -16, opacity: 0 }}
            className={`fixed top-6 left-1/2 -translate-x-1/2 z-[100] max-w-[90vw] px-5 py-3 rounded-2xl shadow-lg flex items-center gap-3 text-sm font-semibold ${
              toast.type === 'success' ? 'bg-emerald-600 text-white' : 'bg-red-600 text-white'
            }`}
          >
            {toast.type === 'success' ? <Check size={18} /> : <AlertCircle size={18} />}
            <span>{String(toast.message || '')}</span>
          </motion.div>
        )}
      </AnimatePresence>

      <div className="w-full max-w-md">
        <div className="text-center mb-8">
          <Link to="/" className="text-3xl font-black text-[#5C2D1F] tracking-tight">
            Infiesta
          </Link>
          <p className="text-[#5C2D1F]/60 mt-2 text-sm">
            {isLogin ? 'Sign in to your vendor account' : 'Create your vendor account'}
          </p>
        </div>

        <div className="bg-white rounded-[2rem] border border-[#F3E0D6] shadow-[0_20px_50px_-24px_rgba(92,45,31,0.35)] p-6 sm:p-8">
          {!showOtpInput && (
            <div className="grid grid-cols-2 gap-1 bg-[#FFF5F1] p-1 rounded-2xl mb-6">
              <button
                type="button"
                onClick={() => handleTabSwitch(true)}
                className={`py-2.5 rounded-xl text-sm font-bold transition-colors ${
                  isLogin ? 'bg-white text-[#FF5C35] shadow-sm' : 'text-[#5C2D1F]/50'
                }`}
              >
                Sign in
              </button>
              <button
                type="button"
                onClick={() => handleTabSwitch(false)}
                className={`py-2.5 rounded-xl text-sm font-bold transition-colors ${
                  !isLogin ? 'bg-white text-[#FF5C35] shadow-sm' : 'text-[#5C2D1F]/50'
                }`}
              >
                Register
              </button>
            </div>
          )}

          <form onSubmit={handleSubmit} className="space-y-4">
            {!showOtpInput && isLogin && (
              <>
                <div className="grid grid-cols-2 gap-1 bg-[#FFF5F1] p-1 rounded-xl">
                  <button
                    type="button"
                    onClick={() => setLoginMethod('password')}
                    className={`py-2 rounded-lg text-xs font-bold ${
                      loginMethod === 'password' ? 'bg-white text-[#5C2D1F] shadow-sm' : 'text-[#5C2D1F]/45'
                    }`}
                  >
                    Password
                  </button>
                  <button
                    type="button"
                    onClick={() => {
                      setLoginMethod('otp');
                      setErrors({});
                    }}
                    className={`py-2 rounded-lg text-xs font-bold ${
                      loginMethod === 'otp' ? 'bg-white text-[#5C2D1F] shadow-sm' : 'text-[#5C2D1F]/45'
                    }`}
                  >
                    Email code
                  </button>
                </div>
                <InputField
                  label="Email"
                  type="email"
                  name="email"
                  icon={<Mail size={18} />}
                  value={formData.email}
                  onChange={handleChange}
                  onBlur={handleBlur}
                  error={errors.email}
                  placeholder="you@example.com"
                />
                {loginMethod === 'password' ? (
                  <InputField
                    label="Password"
                    type="password"
                    name="password"
                    icon={<Lock size={18} />}
                    value={formData.password}
                    onChange={handleChange}
                    onBlur={handleBlur}
                    error={errors.password}
                    placeholder="Your password"
                  />
                ) : (
                  <p className="text-sm text-[#5C2D1F]/55 leading-relaxed">
                    We will email you a 6-digit code. No password needed.
                  </p>
                )}
              </>
            )}

            {!showOtpInput && !isLogin && registerStep === 1 && (
              <>
                <p className="text-xs font-semibold text-[#FF5C35]">Step 1 of 3 — Your details</p>
                <InputField
                  label="Full name"
                  type="text"
                  name="name"
                  icon={<User size={18} />}
                  value={formData.name}
                  onChange={handleChange}
                  onBlur={handleBlur}
                  error={errors.name}
                  placeholder="Your name"
                />
                <InputField
                  label="Email"
                  type="email"
                  name="email"
                  icon={<Mail size={18} />}
                  value={formData.email}
                  onChange={handleChange}
                  onBlur={handleBlur}
                  error={errors.email}
                  placeholder="you@example.com"
                />
                <InputField
                  label="Phone"
                  type="tel"
                  name="phone"
                  icon={<Phone size={18} />}
                  value={formData.phone}
                  onChange={handleChange}
                  onBlur={handleBlur}
                  error={errors.phone}
                  placeholder="10-digit mobile number"
                />
              </>
            )}

            {!showOtpInput && !isLogin && registerStep === 3 && (
              <>
                <div className="flex items-center justify-between">
                  <p className="text-xs font-semibold text-[#FF5C35]">Step 3 of 3 — Password</p>
                  <button
                    type="button"
                    onClick={() => setRegisterStep(1)}
                    className="text-xs font-bold text-[#5C2D1F]/50 hover:text-[#FF5C35] flex items-center gap-1"
                  >
                    <ArrowLeft size={14} /> Back
                  </button>
                </div>
                <InputField
                  label="Password"
                  type="password"
                  name="password"
                  icon={<Lock size={18} />}
                  value={formData.password}
                  onChange={handleChange}
                  onBlur={handleBlur}
                  error={errors.password}
                  placeholder="Create a strong password"
                />
                {formData.password && (
                  <div>
                    <div className="flex justify-between text-xs font-semibold text-[#5C2D1F]/50 mb-1">
                      <span>Strength: {strength.label}</span>
                    </div>
                    <div className="h-1.5 w-full bg-[#FFF5F1] rounded-full overflow-hidden">
                      <div className={`h-full ${strength.color}`} style={{ width: `${(strength.score / 5) * 100}%` }} />
                    </div>
                  </div>
                )}
                <InputField
                  label="Confirm password"
                  type="password"
                  name="confirmPassword"
                  icon={<Lock size={18} />}
                  value={formData.confirmPassword}
                  onChange={handleChange}
                  onBlur={handleBlur}
                  error={errors.confirmPassword}
                  placeholder="Type it again"
                />
              </>
            )}

            {showOtpInput && (
              <div className="space-y-5">
                <div>
                  <p className="text-xs font-semibold text-[#FF5C35] mb-1">
                    {isLogin ? 'Check your email' : 'Step 2 of 3 — Verify email'}
                  </p>
                  <h3 className="text-xl font-black text-[#5C2D1F]">Enter the 6-digit code</h3>
                  <p className="text-sm text-[#5C2D1F]/55 mt-2">
                    Sent to <span className="font-bold text-[#5C2D1F]">{formData.email}</span>
                  </p>
                </div>
                {devOtp ? (
                  <div className="rounded-xl bg-amber-50 border border-amber-200 px-4 py-3 text-sm text-amber-900">
                    Email is not configured yet. Your login code is{' '}
                    <span className="font-black tracking-[0.3em]">{devOtp}</span>
                  </div>
                ) : null}

                <div className="flex justify-between gap-2">
                  {otp.map((digit, i) => (
                    <input
                      key={i}
                      ref={(el) => {
                        otpRefs.current[i] = el;
                      }}
                      type="text"
                      inputMode="numeric"
                      autoComplete={i === 0 ? 'one-time-code' : 'off'}
                      maxLength={i === 0 ? 6 : 1}
                      value={digit}
                      onChange={(e) => handleOtpChange(i, e.target.value)}
                      onKeyDown={(e) => handleKeyDown(i, e)}
                      className="w-11 h-14 sm:w-12 bg-[#FFF8F4] border-2 border-[#F3E0D6] rounded-xl text-center text-xl font-black text-[#5C2D1F] outline-none focus:border-[#FF5C35]"
                    />
                  ))}
                </div>

                <div className="flex flex-col items-center gap-2">
                  <button
                    type="button"
                    onClick={() => (isLogin ? sendLoginOtp(true) : handleSendOtp(true))}
                    disabled={resendLoading}
                    className="text-sm font-bold text-[#FF5C35] flex items-center gap-2 disabled:opacity-50"
                  >
                    {resendLoading ? <Loader2 size={14} className="animate-spin" /> : <RefreshCw size={14} />}
                    Resend code
                  </button>
                  <button
                    type="button"
                    onClick={() => {
                      setShowOtpInput(false);
                      setOtp(['', '', '', '', '', '']);
                      if (!isLogin) setRegisterStep(1);
                    }}
                    className="text-sm font-semibold text-[#5C2D1F]/45 flex items-center gap-1 hover:text-[#5C2D1F]"
                  >
                    <ArrowLeft size={14} />
                    {isLogin ? 'Back to sign in' : 'Back to details'}
                  </button>
                </div>
              </div>
            )}

            <button
              type="submit"
              disabled={loading}
              className="w-full py-3.5 mt-2 bg-[#FF5C35] text-white rounded-2xl font-bold text-sm shadow-lg shadow-[#FF5C35]/25 hover:brightness-110 disabled:opacity-50 flex items-center justify-center gap-2"
            >
              {loading && <Loader2 size={16} className="animate-spin" />}
              {submitLabel()}
            </button>
          </form>
        </div>

        <p className="text-center text-sm text-[#5C2D1F]/45 mt-6">
          <Link to="/" className="font-semibold hover:text-[#FF5C35]">
            Back to home
          </Link>
        </p>
      </div>
    </div>
  );
};

const InputField = ({ label, type, name, icon, value, onChange, onBlur, error, placeholder }) => (
  <div className="space-y-1.5">
    <label htmlFor={name} className="block text-sm font-semibold text-[#5C2D1F]">
      {label}
    </label>
    <div className="relative">
      <div className="absolute left-3.5 top-1/2 -translate-y-1/2 text-[#5C2D1F]/35">{icon}</div>
      <input
        id={name}
        type={type}
        name={name}
        value={value}
        onChange={onChange}
        onBlur={onBlur}
        placeholder={placeholder}
        className={`w-full bg-[#FFF8F4] border-2 pl-11 pr-4 py-3 rounded-xl text-sm font-medium text-[#5C2D1F] placeholder:text-[#5C2D1F]/30 outline-none ${
          error ? 'border-red-400' : 'border-[#F3E0D6] focus:border-[#FF5C35]'
        }`}
      />
    </div>
    {error ? <p className="text-xs font-semibold text-red-500">{error}</p> : null}
  </div>
);

export default AuthPage;
