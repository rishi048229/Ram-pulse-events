import React, { useEffect, useState } from 'react';
import { SummaryCards } from './components/SummaryCards';
import { FinancialLedger } from './components/FinancialLedger';
import { PayoutAccountPanel } from './components/PayoutAccountPanel';
import { RevenueSplitChart } from './components/RevenueSplitChart';
import api from '../../../utils/api';

export const PaymentsPage = () => {
  const [stats, setStats] = useState({
    cumulativeRevenue: 0,
    pendingSettlement: 0,
    escrowFees: 0,
    availableWithdraw: 0,
  });
  const [account, setAccount] = useState(null);

  useEffect(() => {
    const load = async () => {
      try {
        const [statsRes, financialsRes] = await Promise.all([
          api.get('/payments/stats'),
          api.get('/payments/financials'),
        ]);
        const s = statsRes.data;
        setStats({
          cumulativeRevenue: s.cumulativeRevenue || 0,
          pendingSettlement: s.pendingSettlement || 0,
          escrowFees: s.escrowAndFees || 0,
          availableWithdraw: s.pendingSettlement || 0,
        });
        const f = financialsRes.data.financials;
        if (f?.account_number || f?.upi_id) {
          setAccount({
            bankName: f.bank_name || 'Bank account',
            accountNumber: f.account_number || '',
            ifsc: f.ifsc_code || '',
            isVerified: f.is_verified === true,
          });
        }
      } catch (err) {
        console.error('Failed to load payments data:', err);
      }
    };
    load();
  }, []);

  return (
    <div className="w-full">
      <div className="mb-6">
        <h1 className="text-2xl font-bold text-[#712B13]">Earnings</h1>
        <p className="text-sm text-gray-500">Monetization tracking and payout intelligence.</p>
      </div>

      <SummaryCards stats={stats} />

      <div className="flex flex-col lg:flex-row gap-6">
        <div className="flex-1 min-w-0">
          <FinancialLedger />
        </div>

        <div className="w-full lg:w-[320px] flex-shrink-0 flex flex-col gap-6">
          <PayoutAccountPanel account={account} />
          <RevenueSplitChart stats={stats} />
        </div>
      </div>
    </div>
  );
};
