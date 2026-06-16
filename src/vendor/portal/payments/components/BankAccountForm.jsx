import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { motion, AnimatePresence } from 'framer-motion';
import { IconLock, IconCheck } from '@tabler/icons-react';
import { IFSCVerifier } from './IFSCVerifier';

export const BankAccountForm = () => {
  const navigate = useNavigate();
  const [formData, setFormData] = useState({
    holderName: 'Ram Managements',
    bankName: '',
    accountNumber: '',
    confirmAccountNumber: '',
    ifsc: '',
    accountType: 'Current'
  });
  
  const [errors, setErrors] = useState({});
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [success, setSuccess] = useState(false);

  const validateField = (name, value) => {
    switch (name) {
      case 'accountNumber':
        if (!/^\d{9,18}$/.test(value)) return 'Account number must be 9-18 digits';
        break;
      case 'confirmAccountNumber':
        if (value !== formData.accountNumber) return 'Account numbers do not match';
        break;
      case 'ifsc':
        if (!/^[A-Z]{4}0[A-Z0-9]{6}$/.test(value)) return 'Invalid IFSC format';
        break;
      default:
        return '';
    }
    return '';
  };

  const handleChange = (e) => {
    const { name, value } = e.target;
    const finalValue = name === 'ifsc' ? value.toUpperCase() : value;
    
    setFormData(prev => ({ ...prev, [name]: finalValue }));
    
    const error = validateField(name, finalValue);
    setErrors(prev => ({ ...prev, [name]: error }));
  };

  const handleBlur = (e) => {
    const { name, value } = e.target;
    const error = validateField(name, value);
    setErrors(prev => ({ ...prev, [name]: error }));
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    
    const newErrors = {};
    Object.keys(formData).forEach(key => {
      const error = validateField(key, formData[key]);
      if (error) newErrors[key] = error;
    });

    if (!formData.bankName) newErrors.bankName = 'Bank Name is required';

    if (Object.keys(newErrors).length > 0) {
      setErrors(newErrors);
      return;
    }

    setIsSubmitting(true);
    
    // Simulate API call
    setTimeout(() => {
      setIsSubmitting(false);
      setSuccess(true);
      
      setTimeout(() => {
        navigate('/portal/payments');
      }, 2500);
    }, 1500);
  };

  if (success) {
    return (
      <motion.div 
        initial={{ opacity: 0, scale: 0.95 }}
        animate={{ opacity: 1, scale: 1 }}
        className="py-12 flex flex-col items-center text-center"
      >
        <motion.div
          initial={{ pathLength: 0 }}
          animate={{ pathLength: 1 }}
          transition={{ duration: 0.4, ease: "easeOut" }}
          className="w-16 h-16 bg-emerald-100 rounded-full flex items-center justify-center mb-4"
        >
          <svg className="w-8 h-8 text-emerald-500" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth="3">
            <motion.path 
              initial={{ pathLength: 0 }}
              animate={{ pathLength: 1 }}
              transition={{ duration: 0.4, delay: 0.1 }}
              strokeLinecap="round" strokeLinejoin="round" d="M5 13l4 4L19 7" 
            />
          </svg>
        </motion.div>
        <h3 className="text-xl font-bold text-gray-900 mb-2">Bank account added successfully!</h3>
        <p className="text-gray-500">Verification transfer initiated. Redirecting...</p>
      </motion.div>
    );
  }

  return (
    <form onSubmit={handleSubmit} className="space-y-5">
      <div>
        <label className="block text-sm font-bold text-gray-700 mb-1">Account holder name</label>
        <input 
          type="text" 
          name="holderName"
          value={formData.holderName}
          onChange={handleChange}
          className="w-full px-4 py-2.5 bg-white border border-gray-200 rounded-lg focus:border-[#D85A30] outline-none"
        />
      </div>

      <div>
        <label className="block text-sm font-bold text-gray-700 mb-1">Bank name</label>
        <select
          name="bankName"
          value={formData.bankName}
          onChange={handleChange}
          className="w-full px-4 py-2.5 bg-white border border-gray-200 rounded-lg focus:border-[#D85A30] outline-none"
        >
          <option value="">Select Bank</option>
          <option value="SBI">SBI</option>
          <option value="HDFC">HDFC</option>
          <option value="ICICI">ICICI</option>
          <option value="Axis">Axis</option>
          <option value="Kotak">Kotak</option>
          <option value="Yes Bank">Yes Bank</option>
          <option value="Other">Other</option>
        </select>
        {errors.bankName && <p className="text-xs text-red-500 mt-1">{errors.bankName}</p>}
      </div>

      <div>
        <label className="block text-sm font-bold text-gray-700 mb-1">Account number</label>
        <input 
          type="password"
          name="accountNumber"
          value={formData.accountNumber}
          onChange={handleChange}
          onBlur={handleBlur}
          placeholder="9-18 digits"
          className={`w-full px-4 py-2.5 bg-white border rounded-lg outline-none ${errors.accountNumber ? 'border-red-300 focus:border-red-500' : 'border-gray-200 focus:border-[#D85A30]'}`}
        />
        {errors.accountNumber && <p className="text-xs text-red-500 mt-1">{errors.accountNumber}</p>}
      </div>

      <div>
        <label className="block text-sm font-bold text-gray-700 mb-1">Confirm account number</label>
        <input 
          type="text"
          name="confirmAccountNumber"
          value={formData.confirmAccountNumber}
          onChange={handleChange}
          onBlur={handleBlur}
          className={`w-full px-4 py-2.5 bg-white border rounded-lg outline-none ${errors.confirmAccountNumber ? 'border-red-300 focus:border-red-500' : 'border-gray-200 focus:border-[#D85A30]'}`}
        />
        {errors.confirmAccountNumber && <p className="text-xs text-red-500 mt-1">{errors.confirmAccountNumber}</p>}
      </div>

      <div>
        <label className="block text-sm font-bold text-gray-700 mb-1">IFSC code</label>
        <input 
          type="text"
          name="ifsc"
          value={formData.ifsc}
          onChange={handleChange}
          onBlur={handleBlur}
          placeholder="e.g. HDFC0001234"
          className={`w-full px-4 py-2.5 bg-white border rounded-lg outline-none uppercase ${errors.ifsc ? 'border-red-300 focus:border-red-500' : 'border-gray-200 focus:border-[#D85A30]'}`}
        />
        {errors.ifsc && <p className="text-xs text-red-500 mt-1">{errors.ifsc}</p>}
        {!errors.ifsc && formData.ifsc && (
          <IFSCVerifier 
            ifsc={formData.ifsc} 
            onVerified={(bank) => setFormData(prev => ({ ...prev, bankName: bank }))} 
          />
        )}
      </div>

      <div>
        <label className="block text-sm font-bold text-gray-700 mb-2">Account type</label>
        <div className="flex gap-6">
          <label className="flex items-center gap-2 cursor-pointer">
            <input 
              type="radio" 
              name="accountType" 
              value="Savings" 
              checked={formData.accountType === 'Savings'}
              onChange={handleChange}
              className="text-[#D85A30] w-4 h-4"
            />
            <span className="text-sm font-medium text-gray-700">Savings</span>
          </label>
          <label className="flex items-center gap-2 cursor-pointer">
            <input 
              type="radio" 
              name="accountType" 
              value="Current" 
              checked={formData.accountType === 'Current'}
              onChange={handleChange}
              className="text-[#D85A30] w-4 h-4"
            />
            <span className="text-sm font-medium text-gray-700">Current</span>
          </label>
        </div>
      </div>

      <div className="bg-blue-50 text-blue-800 text-xs px-4 py-3 rounded-md font-medium">
        A ₹1 verification transfer will be sent to confirm your account.
      </div>

      <button
        type="submit"
        disabled={isSubmitting}
        className="w-full py-3 bg-[#D85A30] text-white font-bold rounded-xl shadow-sm hover:bg-[#c24f28] transition-colors disabled:opacity-70 flex justify-center items-center h-12"
      >
        {isSubmitting ? (
          <div className="w-5 h-5 border-2 border-white/30 border-t-white rounded-full animate-spin" />
        ) : (
          'Save bank account'
        )}
      </button>

      <div className="flex items-center justify-center gap-2 text-xs text-gray-400 mt-4">
        <IconLock size={14} />
        Your banking details are encrypted with AES-256 and never stored in plaintext.
      </div>
    </form>
  );
};
