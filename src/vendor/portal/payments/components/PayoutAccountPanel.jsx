import React from 'react';
import { motion } from 'framer-motion';
import { IconBuildingBank, IconCheck } from '@tabler/icons-react';
import { useNavigate } from 'react-router-dom';

export const PayoutAccountPanel = ({ account }) => {
  const navigate = useNavigate();

  const handleAddAccount = () => {
    // In actual implementation, we might navigate to the route or open a modal.
    // Given the prompt, route is /portal/payments/bank-account
    navigate('/portal/payments/bank-account');
  };

  if (!account) {
    return (
      <div className="bg-[#712B13] p-6 rounded-xl shadow-sm text-center relative overflow-hidden h-[240px] flex flex-col items-center justify-center">
        <div className="w-16 h-16 bg-white/10 rounded-full flex items-center justify-center mb-4">
          <IconBuildingBank size={32} className="text-white" />
        </div>
        <p className="text-white font-medium text-sm mb-6">No payout account configured</p>
        <button 
          onClick={handleAddAccount}
          className="px-6 py-2.5 bg-[#D85A30] text-white text-sm font-bold rounded-lg hover:bg-white hover:text-[#712B13] transition-colors"
        >
          Add bank account
        </button>
      </div>
    );
  }

  return (
    <div className="bg-white p-6 rounded-xl shadow-sm border border-[#E5E0D8] h-[240px] flex flex-col justify-between">
      <div>
        <div className="flex justify-between items-start mb-4">
          <h3 className="text-sm font-bold text-gray-500 uppercase tracking-wider">Payout Account</h3>
          <span className="px-2 py-0.5 bg-emerald-50 text-emerald-600 text-[10px] font-bold uppercase tracking-wider rounded-full border border-emerald-100">
            Primary account
          </span>
        </div>
        
        <div className="flex items-center gap-4">
          <div className="w-12 h-12 bg-gray-50 rounded-xl flex items-center justify-center border border-gray-100">
            <IconBuildingBank size={24} className="text-[#712B13]" />
          </div>
          <div>
            <div className="flex items-center gap-2">
              <h4 className="font-bold text-[#712B13]">{account.bankName}</h4>
              {account.isVerified && (
                <motion.div
                  initial={{ scale: 1 }}
                  animate={{ scale: [1, 1.2, 1] }}
                  transition={{ duration: 0.4, ease: "easeInOut" }}
                  className="w-4 h-4 bg-emerald-500 rounded-full flex items-center justify-center"
                >
                  <IconCheck size={10} className="text-white" />
                </motion.div>
              )}
            </div>
            <p className="text-sm text-gray-600 font-medium">•••• •••• {account.accountNumber.slice(-4)}</p>
            <p className="text-xs text-gray-400 mt-0.5">IFSC: {account.ifsc}</p>
          </div>
        </div>
      </div>

      <div className="flex items-center gap-4 border-t border-gray-100 pt-4">
        <button 
          onClick={handleAddAccount}
          className="text-sm font-bold text-[#D85A30] hover:text-[#712B13] transition-colors"
        >
          Edit
        </button>
        <button 
          onClick={handleAddAccount}
          className="text-sm font-bold text-gray-500 hover:text-gray-800 transition-colors"
        >
          Add new account
        </button>
      </div>
    </div>
  );
};
