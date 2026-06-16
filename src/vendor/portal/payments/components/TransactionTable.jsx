import React from 'react';
import { TransactionRow } from './TransactionRow';
import { IconReceiptOff, IconChevronLeft, IconChevronRight } from '@tabler/icons-react';

export const TransactionTable = ({ transactions, onRowClick, page, totalPages, setPage }) => {
  return (
    <div className="w-full">
      <div className="overflow-x-auto">
        <table className="w-full min-w-[800px] border-collapse text-left">
          <thead>
            <tr className="bg-[#F9F5F2] text-[#6B5E56] text-[11px] uppercase tracking-wider border-b border-[#E5E0D8]">
              <th className="px-4 py-3 font-bold">Date</th>
              <th className="px-4 py-3 font-bold">Booking ID</th>
              <th className="px-4 py-3 font-bold">Customer Name</th>
              <th className="px-4 py-3 font-bold">Event Type</th>
              <th className="px-4 py-3 font-bold">Gross Amount</th>
              <th className="px-4 py-3 font-bold">Platform Fee</th>
              <th className="px-4 py-3 font-bold">Net Payout</th>
              <th className="px-4 py-3 font-bold">Status</th>
              <th className="px-4 py-3 font-bold text-right">Action</th>
            </tr>
          </thead>
          <tbody>
            {transactions.length > 0 ? (
              transactions.map(txn => (
                <TransactionRow key={txn.id} transaction={txn} onClick={onRowClick} />
              ))
            ) : (
              <tr>
                <td colSpan={9} className="py-16 text-center">
                  <div className="flex flex-col items-center text-gray-400">
                    <IconReceiptOff size={48} className="mb-3 opacity-50" />
                    <p className="text-gray-600 font-medium text-sm">No transactions found</p>
                    <p className="text-xs">Try adjusting your filters</p>
                  </div>
                </td>
              </tr>
            )}
          </tbody>
        </table>
      </div>

      {totalPages > 1 && (
        <div className="flex items-center justify-between p-4 border-t border-[#E5E0D8]">
          <span className="text-sm text-gray-500">Page {page} of {totalPages}</span>
          <div className="flex items-center gap-2">
            <button 
              onClick={() => setPage(Math.max(1, page - 1))}
              disabled={page === 1}
              className="p-2 border border-[#E5E0D8] rounded-md hover:bg-gray-50 disabled:opacity-50 disabled:cursor-not-allowed"
            >
              <IconChevronLeft size={16} />
            </button>
            <button 
              onClick={() => setPage(Math.min(totalPages, page + 1))}
              disabled={page === totalPages}
              className="p-2 border border-[#E5E0D8] rounded-md hover:bg-gray-50 disabled:opacity-50 disabled:cursor-not-allowed"
            >
              <IconChevronRight size={16} />
            </button>
          </div>
        </div>
      )}
    </div>
  );
};
