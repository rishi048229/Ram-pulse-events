import React from 'react';
import { SummaryCards } from './components/SummaryCards';
import { FinancialLedger } from './components/FinancialLedger';
import { PayoutAccountPanel } from './components/PayoutAccountPanel';
import { RevenueSplitChart } from './components/RevenueSplitChart';

export const PaymentsPage = () => {
  const stats = {
    cumulativeRevenue: 1245000,
    pendingSettlement: 45000,
    escrowFees: 31125,
    availableWithdraw: 145000
  };

  // Using a null account to show the "No account added" state as requested for the initial state.
  // Change to `{ bankName: 'HDFC Bank', accountNumber: '123456784229', ifsc: 'HDFC0001234', isVerified: true }` to see the added state.
  const account = null;

  return (
    <div className="w-full">
      <div className="mb-6">
        <h1 className="text-2xl font-bold text-[#712B13]">Earnings</h1>
        <p className="text-sm text-gray-500">Monetization tracking and payout intelligence.</p>
      </div>

      <SummaryCards stats={stats} />

      <div className="flex flex-col lg:flex-row gap-6">
        {/* Left / Main Column */}
        <div className="flex-1 min-w-0">
          <FinancialLedger />
        </div>

        {/* Right Sidebar */}
        <div className="w-full lg:w-[320px] flex-shrink-0 flex flex-col gap-6">
          <PayoutAccountPanel account={account} />
          <RevenueSplitChart />
        </div>
      </div>
    </div>
  );
};
