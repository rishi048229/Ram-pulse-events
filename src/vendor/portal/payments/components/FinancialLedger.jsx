import React, { useState } from 'react';
import { LedgerFilters } from './LedgerFilters';
import { TransactionTable } from './TransactionTable';
import { TransactionDrawer } from './TransactionDrawer';
import { ExportStatementModal } from './ExportStatementModal';
import { useTransactions } from '../hooks/useTransactions';
import { IconFileTypePdf } from '@tabler/icons-react';

export const FinancialLedger = () => {
  const [selectedTransaction, setSelectedTransaction] = useState(null);
  const [isExportModalOpen, setIsExportModalOpen] = useState(false);
  const {
    transactions, statusFilter, setStatusFilter, searchQuery, setSearchQuery,
    dateRange, setDateRange, page, setPage, totalPages
  } = useTransactions();

  return (
    <div className="bg-white rounded-xl border border-[#E5E0D8] shadow-sm mt-6">
      <div className="p-5 flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <h2 className="text-xl font-bold text-[#712B13]">Financial ledger</h2>
          <p className="text-sm text-gray-500 mt-1">Transaction history</p>
        </div>
        <button 
          onClick={() => setIsExportModalOpen(true)}
          className="flex items-center gap-2 px-4 py-2 bg-[#D85A30] text-white text-sm font-bold rounded-lg shadow-sm hover:bg-[#c24f28] transition-colors whitespace-nowrap"
        >
          <IconFileTypePdf size={18} />
          Export PDF
        </button>
      </div>

      <div className="px-5">
        <LedgerFilters 
          statusFilter={statusFilter} setStatusFilter={setStatusFilter}
          searchQuery={searchQuery} setSearchQuery={setSearchQuery}
          dateRange={dateRange} setDateRange={setDateRange}
        />
      </div>

      <TransactionTable 
        transactions={transactions} 
        onRowClick={setSelectedTransaction}
        page={page}
        totalPages={totalPages}
        setPage={setPage}
      />

      <TransactionDrawer 
        isOpen={!!selectedTransaction}
        transaction={selectedTransaction}
        onClose={() => setSelectedTransaction(null)}
      />

      <ExportStatementModal 
        isOpen={isExportModalOpen}
        onClose={() => setIsExportModalOpen(false)}
      />
    </div>
  );
};
