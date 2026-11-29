import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { motion } from 'framer-motion';
import { IconLock } from '@tabler/icons-react';
import { IFSCVerifier } from './IFSCVerifier';
import { useVendor } from '../../../VendorContext';
import api from '../../../../utils/api';

export const BankAccountForm = () => {
  const navigate = useNavigate();
  const { vendor } = useVendor();
  const [formData, setFormData] = useState({
    holderName: '',
    bankName: '',
    accountNumber: '',
    confirmAccountNumber: '',
    ifsc: '',
    accountType: 'Current',
  });

  const [errors, setErrors] = useState({});
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [success, setSuccess] = useState(false);
  const [loadError, setLoadError] = useState('');

  useEffect(() => {
    const load = async () => {
      try {
        const { data } = await api.get('/payments/financials');
        const f = data.financials || {};
        setFormData((prev) => ({
          ...prev,
          holderName: f.account_holder_name || vendor?.business_name || vendor?.name || '',
          bankName: f.bank_name || '',
          ifsc: f.ifsc_code || '',
        }));
      } catch (err) {
        setLoadError('Could not load existing account details.');
        setFormData((prev) => ({
          ...prev,
          holderName: vendor?.business_name || vendor?.name || '',
        }));
      }
    };
    load();
  }, [vendor]);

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
    setFormData((prev) => ({ ...prev, [name]: finalValue }));
    const error = validateField(name, finalValue);
    setErrors((prev) => ({ ...prev, [name]: error }));
  };

  const handleBlur = (e) => {
    const { name, value } = e.target;
    const error = validateField(name, value);
    setErrors((prev) => ({ ...prev, [name]: error }));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();

    const newErrors = {};
    Object.keys(formData).forEach((key) => {
      if (key === 'accountType') return;
      const error = validateField(key, formData[key]);
      if (error) newErrors[key] = error;
    });
    if (!formData.holderName.trim()) newErrors.holderName = 'Account holder name is required';
    if (!formData.bankName) newErrors.bankName = 'Bank name is required';

    if (Object.keys(newErrors).length > 0) {
      setErrors(newErrors);
      return;
    }

    setIsSubmitting(true);
    try {
      await api.patch('/payments/financials', {
        account_holder_name: formData.holderName.trim(),
        account_number: formData.accountNumber,
        ifsc_code: formData.ifsc,
        bank_name: formData.bankName,
      });
      setSuccess(true);
      setTimeout(() => navigate('/portal/payments'), 2500);
    } catch (err) {
      setErrors({ submit: err.response?.data?.error || 'Failed to save bank account.' });
    } finally {
      setIsSubmitting(false);
    }
  };

  if (success) {
    return (
      <motion.div
        initial={{ opacity: 0, scale: 0.95 }}
        animate={{ opacity: 1, scale: 1 }}
        className="py-12 flex flex-col items-center text-center"
      >
        <div className="w-16 h-16 bg-emerald-100 rounded-full flex items-center justify-center mb-4">
          <svg className="w-8 h-8 text-emerald-500" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth="3">
            <path strokeLinecap="round" strokeLinejoin="round" d="M5 13l4 4L19 7" />
          </svg>
        </div>
        <h3 className="text-xl font-bold text-gray-900 mb-2">Bank account saved successfully!</h3>
        <p className="text-gray-500">Redirecting to payments...</p>
      </motion.div>
    );
  }

  return (
    <form onSubmit={handleSubmit} className="space-y-5">
      {loadError && (
        <p className="text-xs text-amber-600 bg-amber-50 px-3 py-2 rounded-lg">{loadError}</p>
      )}
      {errors.submit && (
        <p className="text-xs text-red-600 bg-red-50 px-3 py-2 rounded-lg">{errors.submit}</p>
      )}

      <div>
        <label className="block text-sm font-bold text-gray-700 mb-1">Account holder name</label>
        <input
          type="text"
          name="holderName"
          value={formData.holderName}
          onChange={handleChange}
          className="w-full px-4 py-2.5 bg-white border border-gray-200 rounded-lg focus:border-[#D85A30] outline-none"
        />
        {errors.holderName && <p className="text-xs text-red-500 mt-1">{errors.holderName}</p>}
      </div>

      <div>
        <label className="block text-sm font-bold text-gray-700 mb-1">Bank name</label>
        <input
          type="text"
          name="bankName"
          value={formData.bankName}
          onChange={handleChange}
          placeholder="Auto-filled from IFSC or enter manually"
          className="w-full px-4 py-2.5 bg-white border border-gray-200 rounded-lg focus:border-[#D85A30] outline-none"
        />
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
          className={`w-full px-4 py-2.5 bg-white border rounded-lg outline-none ${errors.accountNumber ? 'border-red-300' : 'border-gray-200 focus:border-[#D85A30]'}`}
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
          className={`w-full px-4 py-2.5 bg-white border rounded-lg outline-none ${errors.confirmAccountNumber ? 'border-red-300' : 'border-gray-200 focus:border-[#D85A30]'}`}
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
          className={`w-full px-4 py-2.5 bg-white border rounded-lg outline-none uppercase ${errors.ifsc ? 'border-red-300' : 'border-gray-200 focus:border-[#D85A30]'}`}
        />
        {errors.ifsc && <p className="text-xs text-red-500 mt-1">{errors.ifsc}</p>}
        {!errors.ifsc && formData.ifsc && (
          <IFSCVerifier
            ifsc={formData.ifsc}
            onVerified={(bank) => setFormData((prev) => ({ ...prev, bankName: bank || prev.bankName }))}
          />
        )}
      </div>

      <div>
        <label className="block text-sm font-bold text-gray-700 mb-2">Account type</label>
        <div className="flex gap-6">
          {['Savings', 'Current'].map((type) => (
            <label key={type} className="flex items-center gap-2 cursor-pointer">
              <input
                type="radio"
                name="accountType"
                value={type}
                checked={formData.accountType === type}
                onChange={handleChange}
                className="text-[#D85A30] w-4 h-4"
              />
              <span className="text-sm font-medium text-gray-700">{type}</span>
            </label>
          ))}
        </div>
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
        Your banking details are encrypted and stored securely.
      </div>
    </form>
  );
};
