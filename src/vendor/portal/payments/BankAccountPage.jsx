import React from 'react';
import { useNavigate } from 'react-router-dom';
import { IconArrowLeft } from '@tabler/icons-react';
import { BankAccountForm } from './components/BankAccountForm';

export const BankAccountPage = () => {
  const navigate = useNavigate();

  return (
    <div className="w-full max-w-2xl mx-auto py-8 px-4">
      <button 
        onClick={() => navigate('/portal/payments')}
        className="flex items-center gap-2 text-sm font-bold text-gray-500 hover:text-[#D85A30] transition-colors mb-6"
      >
        <IconArrowLeft size={16} />
        Back to Payments
      </button>

      <div className="bg-white rounded-2xl shadow-sm border border-[#E5E0D8] p-8">
        <div className="mb-6">
          <h1 className="text-2xl font-bold text-[#712B13]">Add Bank Account</h1>
          <p className="text-sm text-gray-500 mt-1">Configure where you want to receive your payouts.</p>
        </div>

        <BankAccountForm />
      </div>
    </div>
  );
};
