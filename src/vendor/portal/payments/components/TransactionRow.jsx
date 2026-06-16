import React from 'react';

export const TransactionRow = ({ transaction, onClick }) => {
  const getStatusColor = (status) => {
    switch (status) {
      case 'Completed': return 'bg-emerald-50 text-emerald-600 border-emerald-200';
      case 'Pending': return 'bg-amber-50 text-amber-600 border-amber-200';
      case 'Refunded': return 'bg-red-50 text-red-600 border-red-200';
      case 'On hold': return 'bg-gray-100 text-gray-600 border-gray-200';
      default: return 'bg-gray-50 text-gray-600 border-gray-200';
    }
  };

  return (
    <tr 
      className="border-b border-[#E5E0D8] hover:bg-[#FAECE7] transition-colors duration-100 group cursor-pointer"
      onClick={() => onClick(transaction)}
    >
      <td className="px-4 py-4 text-sm text-gray-600">{transaction.date}</td>
      <td className="px-4 py-4 text-sm font-medium text-gray-900">{transaction.id}</td>
      <td className="px-4 py-4">
        <div className="flex items-center gap-2">
          <div className="w-6 h-6 rounded-full bg-gray-200 flex items-center justify-center text-[10px] font-bold text-gray-600">
            {transaction.customer.charAt(0)}
          </div>
          <span className="text-sm font-medium text-[#712B13]">{transaction.customer}</span>
        </div>
      </td>
      <td className="px-4 py-4 text-sm text-gray-600">{transaction.event}</td>
      <td className="px-4 py-4 text-sm text-gray-600">₹{transaction.gross.toLocaleString('en-IN')}</td>
      <td className="px-4 py-4 text-sm text-gray-500">₹{transaction.fee.toLocaleString('en-IN')}</td>
      <td className="px-4 py-4 text-sm font-bold text-[#D85A30]">₹{transaction.net.toLocaleString('en-IN')}</td>
      <td className="px-4 py-4">
        <span className={`px-2.5 py-1 text-xs font-medium rounded-full border ${getStatusColor(transaction.status)}`}>
          {transaction.status}
        </span>
      </td>
      <td className="px-4 py-4 text-right">
        <span className="text-sm text-[#D85A30] font-medium opacity-0 group-hover:opacity-100 transition-opacity">
          View details
        </span>
      </td>
    </tr>
  );
};
