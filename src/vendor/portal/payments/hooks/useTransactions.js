import { useState, useMemo } from 'react';
import { mockTransactions } from '../data/mockTransactions';

export function useTransactions() {
  const [statusFilter, setStatusFilter] = useState('All');
  const [searchQuery, setSearchQuery] = useState('');
  const [dateRange, setDateRange] = useState({ from: '', to: '' });
  const [page, setPage] = useState(1);
  const rowsPerPage = 10;

  const filteredTransactions = useMemo(() => {
    return mockTransactions.filter((txn) => {
      // Filter by status
      if (statusFilter !== 'All' && txn.status !== statusFilter) {
        return false;
      }
      
      // Filter by search query
      if (searchQuery) {
        const query = searchQuery.toLowerCase();
        if (!txn.id.toLowerCase().includes(query) && !txn.customer.toLowerCase().includes(query)) {
          return false;
        }
      }

      // Filter by date range
      if (dateRange.from) {
        if (new Date(txn.date) < new Date(dateRange.from)) return false;
      }
      if (dateRange.to) {
        if (new Date(txn.date) > new Date(dateRange.to)) return false;
      }

      return true;
    });
  }, [statusFilter, searchQuery, dateRange]);

  const totalPages = Math.ceil(filteredTransactions.length / rowsPerPage);
  const paginatedTransactions = filteredTransactions.slice((page - 1) * rowsPerPage, page * rowsPerPage);

  return {
    transactions: paginatedTransactions,
    statusFilter,
    setStatusFilter,
    searchQuery,
    setSearchQuery,
    dateRange,
    setDateRange,
    page,
    setPage,
    totalPages,
    totalRecords: filteredTransactions.length
  };
}
