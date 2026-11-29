import { useState, useMemo, useEffect } from 'react';
import api from '../../../../utils/api';

const STATUS_MAP = {
  SETTLED: 'Completed',
  PENDING: 'Pending',
  FAILED: 'Refunded',
};

export function useTransactions() {
  const [statusFilter, setStatusFilter] = useState('All');
  const [searchQuery, setSearchQuery] = useState('');
  const [dateRange, setDateRange] = useState({ from: '', to: '' });
  const [page, setPage] = useState(1);
  const [transactions, setTransactions] = useState([]);
  const [totalPages, setTotalPages] = useState(1);
  const [totalRecords, setTotalRecords] = useState(0);
  const rowsPerPage = 10;

  useEffect(() => {
    const fetchPayments = async () => {
      try {
        const params = {
          page,
          limit: rowsPerPage,
        };
        if (statusFilter !== 'All') {
          params.status = statusFilter.toUpperCase();
        }
        if (dateRange.from) params.startDate = dateRange.from;
        if (dateRange.to) params.endDate = dateRange.to;

        const { data } = await api.get('/payments', { params });
        const feePercent = 2.5;
        const mapped = (data.payments || []).map((p) => {
          const gross = (p.amount || 0) / 100;
          const fee = Math.round(gross * (feePercent / 100));
          return {
            id: p.transaction_id || p.id?.slice(0, 8) || 'TXN',
            customer: p.client_name || 'Customer',
            event: p.event_type || 'Event',
            date: p.created_at ? String(p.created_at).slice(0, 10) : '',
            gross,
            fee,
            net: gross - fee,
            status: STATUS_MAP[p.status] || p.status || 'Pending',
          };
        });
        setTransactions(mapped);
        setTotalPages(data.totalPages || 1);
        setTotalRecords(data.total || mapped.length);
      } catch (err) {
        console.error('Failed to fetch payments:', err);
        setTransactions([]);
      }
    };

    fetchPayments();
  }, [page, statusFilter, dateRange.from, dateRange.to]);

  const filteredTransactions = useMemo(() => {
    if (!searchQuery) return transactions;
    const query = searchQuery.toLowerCase();
    return transactions.filter(
      (txn) =>
        txn.id.toLowerCase().includes(query) ||
        txn.customer.toLowerCase().includes(query)
    );
  }, [transactions, searchQuery]);

  return {
    transactions: filteredTransactions,
    statusFilter,
    setStatusFilter,
    searchQuery,
    setSearchQuery,
    dateRange,
    setDateRange,
    page,
    setPage,
    totalPages,
    totalRecords: totalRecords || filteredTransactions.length,
  };
}
