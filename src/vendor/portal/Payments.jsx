import React, { useState, useEffect, useCallback } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { 
  ArrowDownRight, 
  CreditCard, Landmark, Clock, Download,
  PieChart, ShieldCheck,
  IndianRupee,
  ArrowUpRight, Receipt, Loader2,
  CheckCircle, AlertCircle, X, Save,
  ChevronLeft, ChevronRight, Filter
} from 'lucide-react';
import api from '../../utils/api';
import { formatINR } from '../../utils/formatCurrency';

export default function Payments() {
  const [stats, setStats] = useState(null);
  const [payments, setPayments] = useState([]);
  const [pagination, setPagination] = useState({ page: 1, totalPages: 1, total: 0 });
  const [financials, setFinancials] = useState(null);
  const [loading, setLoading] = useState(true);
  const [statusFilter, setStatusFilter] = useState('');
  const [toast, setToast] = useState(null);

  // Withdraw modal
  const [showWithdraw, setShowWithdraw] = useState(false);
  const [withdrawAmount, setWithdrawAmount] = useState('');
  const [withdrawing, setWithdrawing] = useState(false);

  // Financials form
  const [showFinancials, setShowFinancials] = useState(false);
  const [financialsForm, setFinancialsForm] = useState({});
  const [savingFinancials, setSavingFinancials] = useState(false);

  const showToast = useCallback((message, type = 'success') => {
    setToast({ message, type });
    setTimeout(() => setToast(null), 3000);
  }, []);

  const fetchData = useCallback(async (page = 1) => {
    setLoading(true);
    try {
      const [statsRes, paymentsRes, financialsRes] = await Promise.all([
        api.get('/payments/stats'),
        api.get('/payments', { params: { page, limit: 8, status: statusFilter || undefined } }),
        api.get('/payments/financials'),
      ]);
      setStats(statsRes.data);
      setPayments(paymentsRes.data.payments);
      setPagination({ page: paymentsRes.data.page, totalPages: paymentsRes.data.totalPages, total: paymentsRes.data.total });
      setFinancials(financialsRes.data.financials);
      if (financialsRes.data.financials) {
        setFinancialsForm(financialsRes.data.financials);
      }
    } catch (err) {
      console.error('Payments fetch error:', err);
    } finally {
      setLoading(false);
    }
  }, [statusFilter]);

  useEffect(() => { fetchData(); }, [fetchData]);

  const handleWithdraw = async () => {
    const amount = parseInt(withdrawAmount);
    if (!amount || amount <= 0) {
      showToast('Enter a valid amount.', 'error');
      return;
    }
    setWithdrawing(true);
    try {
      await api.post('/payments/withdraw', { amount });
      showToast('Withdrawal request submitted!');
      setShowWithdraw(false);
      setWithdrawAmount('');
      fetchData(pagination.page);
    } catch (err) {
      showToast(err.response?.data?.error || 'Withdrawal failed.', 'error');
    } finally {
      setWithdrawing(false);
    }
  };

  const handleExportCSV = async () => {
    try {
      const response = await api.get('/payments/export', { responseType: 'blob' });
      const url = window.URL.createObjectURL(response.data);
      const a = document.createElement('a');
      a.href = url;
      a.download = 'payments_export.csv';
      a.click();
      window.URL.revokeObjectURL(url);
      showToast('CSV exported!');
    } catch (err) {
      showToast('Export failed.', 'error');
    }
  };

  const handleSaveFinancials = async () => {
    setSavingFinancials(true);
    try {
      const { account_holder_name, account_number, ifsc_code, bank_name, upi_id } = financialsForm;
      const { data } = await api.patch('/payments/financials', {
        account_holder_name, account_number, ifsc_code, bank_name, upi_id,
      });
      setFinancials(data.financials);
      showToast('Payout details saved!');
      setShowFinancials(false);
    } catch (err) {
      showToast(err.response?.data?.error || 'Save failed.', 'error');
    } finally {
      setSavingFinancials(false);
    }
  };

  const getStatusBadge = (status) => {
    const map = {
      SETTLED: { label: 'Settled', cls: 'bg-emerald-50 text-emerald-600' },
      PENDING: { label: 'Pending', cls: 'bg-amber-50 text-amber-600' },
      FAILED: { label: 'Failed', cls: 'bg-red-50 text-red-600' },
    };
    const s = map[status] || { label: status, cls: 'bg-gray-50 text-gray-600' };
    return <span className={`text-[10px] font-black px-3 py-1 rounded-full uppercase tracking-wider ${s.cls}`}>{s.label}</span>;
  };

  if (loading) {
    return (
      <div className="flex items-center justify-center h-64">
        <Loader2 className="animate-spin text-brand-orange" size={28} />
      </div>
    );
  }

  return (
    <div className="space-y-6 pb-8 relative">
      {/* Toast */}
      <AnimatePresence>
        {toast && (
          <motion.div
            initial={{ opacity: 0, y: -20 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: -20 }}
            className={`fixed top-4 right-4 z-50 flex items-center gap-2 px-4 py-2.5 rounded-lg shadow-lg text-sm font-medium ${
              toast.type === 'error' ? 'bg-red-500 text-white' : 'bg-emerald-500 text-white'
            }`}
          >
            {toast.type === 'error' ? <AlertCircle size={16} /> : <CheckCircle size={16} />}
            {toast.message}
          </motion.div>
        )}
      </AnimatePresence>

      <header className="flex flex-col md:flex-row justify-between items-start md:items-end gap-4 mb-6">
        <div>
           <h1 className="text-xl font-bold text-brand-brown tracking-tight mb-1">Earnings</h1>
           <p className="text-sm text-gray-400">Monetization tracking and payout intelligence.</p>
        </div>
        <div className="flex gap-3">
           <button
             onClick={() => setShowWithdraw(true)}
             className="flex items-center gap-2 px-6 py-3 bg-brand-brown text-white text-xs font-bold uppercase tracking-wider rounded-xl hover:bg-brand-orange transition-all shadow-lg active:scale-95"
           >
             <Landmark size={16} /> Withdraw
           </button>
           <button
             onClick={handleExportCSV}
             className="p-3 bg-white border-2 border-brand-cream/50 rounded-xl hover:bg-brand-orange/5 transition-all text-brand-brown/40 hover:text-brand-orange"
           >
              <Download size={18} />
           </button>
        </div>
      </header>

      {/* Stats Cards */}
      {stats && (
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
           <motion.div 
             initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }}
             className="bg-brand-brown text-white p-8 rounded-2xl shadow-xl relative overflow-hidden group"
           >
              <div className="absolute top-0 right-0 w-32 h-32 bg-brand-orange/30 rounded-full blur-[60px] -translate-y-1/2 translate-x-1/2" />
              <div className="relative z-10">
                 <div className="flex justify-between items-center mb-8">
                    <div className="p-3 bg-white/10 rounded-xl border border-white/10">
                      <IndianRupee size={22} className="text-brand-yellow" />
                    </div>
                    {stats.momGrowth !== 0 && (
                      <span className={`text-[10px] font-black flex items-center gap-1 px-3 py-1 rounded-full ${stats.momGrowth > 0 ? 'bg-emerald-400/10 text-emerald-400' : 'bg-red-400/10 text-red-400'}`}>
                         {stats.momGrowth > 0 ? <ArrowUpRight size={12} /> : <ArrowDownRight size={12} />}
                         {Math.abs(stats.momGrowth)}%
                      </span>
                    )}
                 </div>
                 <div className="text-4xl font-black mb-2 tracking-tight italic">{formatINR(stats.cumulativeRevenue)}</div>
                 <p className="text-[10px] font-black text-white/30 uppercase tracking-widest">Cumulative Revenue</p>
              </div>
           </motion.div>

           <motion.div 
             initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.1 }}
             className="bg-white p-8 rounded-2xl border border-gray-100 shadow-sm hover:border-brand-orange/20 transition-all"
           >
              <div className="flex justify-between items-center mb-8">
                 <div className="p-3 bg-brand-orange/5 rounded-xl text-brand-orange">
                   <Clock size={22} />
                 </div>
              </div>
              <div className="text-3xl font-black text-brand-brown mb-2 tracking-tight italic">{formatINR(stats.pendingSettlement)}</div>
              <p className="text-[10px] font-black text-brand-brown/30 uppercase tracking-widest">Pending Settlement</p>
           </motion.div>

           <motion.div 
             initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.2 }}
             className="bg-[#FAF9F6] p-8 rounded-2xl border border-gray-100 shadow-sm relative overflow-hidden"
           >
              <div className="flex justify-between items-center mb-8">
                 <div className="p-3 bg-brand-yellow/10 rounded-xl text-brand-yellow">
                   <Receipt size={22} />
                 </div>
              </div>
              <div className="text-3xl font-black text-brand-brown mb-2 tracking-tight italic">{formatINR(stats.escrowAndFees)}</div>
              <p className="text-[10px] font-black text-brand-brown/30 uppercase tracking-widest">Escrow & Fees (YTD)</p>
              <div className="absolute bottom-[-20%] right-[-10%] opacity-[0.03]">
                 <ShieldCheck size={140} />
              </div>
           </motion.div>
        </div>
      )}

      <div className="grid grid-cols-1 xl:grid-cols-[1.8fr_1fr] gap-8">
         {/* Transaction Ledger */}
         <div className="bg-white p-6 rounded-2xl border border-gray-100 shadow-sm">
            <div className="flex justify-between items-center mb-6">
               <div>
                  <h3 className="text-xl font-black text-brand-brown italic tracking-tight">Financial Ledger</h3>
                  <p className="text-[10px] font-black text-brand-brown/30 uppercase tracking-widest mt-1">Transaction history</p>
               </div>
               <div className="flex items-center gap-2">
                 <Filter size={14} className="text-gray-400" />
                 <select
                   value={statusFilter}
                   onChange={e => setStatusFilter(e.target.value)}
                   className="text-xs bg-gray-50 border border-gray-200 rounded-lg px-3 py-2 outline-none focus:border-brand-orange"
                 >
                   <option value="">All Status</option>
                   <option value="SETTLED">Settled</option>
                   <option value="PENDING">Pending</option>
                   <option value="FAILED">Failed</option>
                 </select>
               </div>
            </div>
            
            {payments.length === 0 ? (
              <div className="py-16 text-center text-gray-300 text-sm">
                No transactions yet.
              </div>
            ) : (
              <div className="space-y-3">
                 {payments.map((txn, idx) => (
                   <motion.div 
                     key={txn.id}
                     initial={{ opacity: 0, x: -10 }}
                     animate={{ opacity: 1, x: 0 }}
                     transition={{ delay: idx * 0.03 }}
                     className="p-4 bg-[#FAF9F6] border border-brand-cream/20 rounded-xl flex flex-col md:flex-row justify-between items-start md:items-center gap-4 hover:border-brand-orange/30 transition-all"
                   >
                      <div className="flex items-center gap-4">
                         <div className={`w-10 h-10 rounded-xl flex items-center justify-center ${
                           txn.status === 'SETTLED' ? 'bg-emerald-50 text-emerald-500' : txn.status === 'FAILED' ? 'bg-red-50 text-red-500' : 'bg-brand-orange/5 text-brand-orange'
                         }`}>
                            {txn.status === 'SETTLED' ? <ArrowDownRight size={20} /> : <Clock size={20} />}
                         </div>
                         <div>
                            <p className="text-sm font-bold text-brand-brown">{txn.event_type || 'Withdrawal'}</p>
                            <p className="text-[10px] text-brand-brown/30">{new Date(txn.created_at).toLocaleDateString('en-IN')} • {txn.transaction_id || txn.id.slice(0, 8)}</p>
                         </div>
                      </div>
                      
                      <div className="flex items-center gap-6 w-full md:w-auto">
                         <div className="md:text-right flex-1 md:flex-none">
                            <p className={`text-lg font-black ${txn.status === 'SETTLED' ? 'text-brand-brown italic' : 'text-brand-orange'}`}>{formatINR(txn.amount)}</p>
                         </div>
                         {getStatusBadge(txn.status)}
                      </div>
                   </motion.div>
                 ))}
              </div>
            )}
            
            {/* Pagination */}
            {pagination.totalPages > 1 && (
              <div className="flex items-center justify-between mt-6 pt-4 border-t border-gray-100">
                <span className="text-xs text-gray-400">Page {pagination.page} of {pagination.totalPages} ({pagination.total} records)</span>
                <div className="flex gap-2">
                  <button
                    onClick={() => fetchData(pagination.page - 1)}
                    disabled={pagination.page <= 1}
                    className="p-2 bg-gray-50 rounded-lg hover:bg-brand-orange/10 transition-all disabled:opacity-30"
                  >
                    <ChevronLeft size={16} />
                  </button>
                  <button
                    onClick={() => fetchData(pagination.page + 1)}
                    disabled={pagination.page >= pagination.totalPages}
                    className="p-2 bg-gray-50 rounded-lg hover:bg-brand-orange/10 transition-all disabled:opacity-30"
                  >
                    <ChevronRight size={16} />
                  </button>
                </div>
              </div>
            )}
         </div>

         {/* Payout Configuration */}
         <div className="space-y-6">
            <div className="bg-brand-brown text-white p-8 rounded-2xl shadow-xl relative overflow-hidden">
               <h4 className="text-lg font-black italic mb-6 flex items-center gap-3">
                  <Landmark className="text-brand-orange" size={20} /> Payout Account
               </h4>
               
               {financials && (financials.account_number || financials.upi_id) ? (
                 <div className="bg-white/5 p-5 rounded-xl border border-white/10 mb-4">
                    <div className="flex items-center gap-4 mb-4">
                       <div className="w-12 h-12 bg-white rounded-xl flex items-center justify-center shadow-lg">
                          <CreditCard size={22} className="text-brand-brown" />
                       </div>
                       <div>
                          <p className="text-sm font-bold">{financials.bank_name || 'Bank Account'}</p>
                          <p className="text-[10px] text-white/40">{financials.account_number || financials.upi_id}</p>
                       </div>
                    </div>
                    <div className="flex justify-between items-center">
                       <span className="text-[9px] font-black uppercase tracking-wider text-emerald-400 bg-emerald-400/10 px-3 py-1 rounded-full">Primary</span>
                       <button onClick={() => setShowFinancials(true)} className="text-[10px] font-bold text-brand-orange underline underline-offset-4">Configure</button>
                    </div>
                 </div>
               ) : (
                 <div className="text-center py-6">
                   <p className="text-sm text-white/50 mb-4">No payout account configured</p>
                   <button
                     onClick={() => setShowFinancials(true)}
                     className="px-6 py-3 bg-brand-orange text-white rounded-xl text-xs font-bold hover:bg-white hover:text-brand-brown transition-all"
                   >
                     Add Bank Account
                   </button>
                 </div>
               )}
            </div>

            <div className="bg-white p-8 rounded-2xl border border-gray-100 shadow-sm relative overflow-hidden">
               <h4 className="text-lg font-black text-brand-brown italic mb-6">Revenue Split</h4>
               <div className="flex items-center gap-8">
                  <div className="w-28 h-28 relative">
                     <svg viewBox="0 0 36 36" className="w-full h-full transform -rotate-90">
                        <circle cx="18" cy="18" r="15.9" className="text-brand-brown/5" stroke="currentColor" strokeWidth="4" fill="none" />
                        <motion.circle 
                          initial={{ strokeDasharray: "0, 100" }}
                          animate={{ strokeDasharray: "97.5, 100" }}
                          transition={{ duration: 1.5, ease: 'easeOut' }}
                          cx="18" cy="18" r="15.9" className="text-brand-orange" stroke="currentColor" strokeWidth="4" fill="none" strokeLinecap="round" />
                        <motion.circle 
                          initial={{ strokeDasharray: "0, 100" }}
                          animate={{ strokeDasharray: "2.5, 100" }}
                          transition={{ duration: 1.5, ease: 'easeOut', delay: 0.2 }}
                          cx="18" cy="18" r="15.9" className="text-brand-yellow" stroke="currentColor" strokeWidth="4" fill="none" strokeDashoffset="-97.5" strokeLinecap="round" />
                     </svg>
                     <div className="absolute inset-0 flex items-center justify-center">
                        <PieChart size={20} className="text-brand-brown opacity-20" />
                     </div>
                  </div>
                  <div className="flex-1 space-y-4">
                     <div className="flex items-center justify-between">
                        <span className="text-[10px] font-black uppercase tracking-widest text-brand-brown/40 flex items-center gap-2">
                           <div className="w-2.5 h-2.5 rounded-full bg-brand-orange" /> Your Earnings
                        </span>
                        <span className="text-sm font-black text-brand-brown">97.5%</span>
                     </div>
                     <div className="flex items-center justify-between">
                        <span className="text-[10px] font-black uppercase tracking-widest text-brand-brown/40 flex items-center gap-2">
                           <div className="w-2.5 h-2.5 rounded-full bg-brand-yellow" /> Platform Fee
                        </span>
                        <span className="text-sm font-black text-brand-brown">2.5%</span>
                     </div>
                  </div>
               </div>
            </div>
         </div>
      </div>

      {/* Withdraw Modal */}
      <AnimatePresence>
        {showWithdraw && (
          <motion.div
            initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}
            className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-4"
            onClick={() => setShowWithdraw(false)}
          >
            <motion.div
              initial={{ scale: 0.9, opacity: 0 }} animate={{ scale: 1, opacity: 1 }} exit={{ scale: 0.9, opacity: 0 }}
              className="bg-white rounded-2xl p-6 max-w-sm w-full shadow-xl"
              onClick={e => e.stopPropagation()}
            >
              <div className="flex justify-between items-center mb-4">
                <h3 className="text-lg font-bold text-brand-brown">Withdraw Funds</h3>
                <button onClick={() => setShowWithdraw(false)} className="text-gray-400 hover:text-brand-brown"><X size={20} /></button>
              </div>
              <p className="text-xs text-gray-400 mb-4">
                Available: <span className="font-bold text-brand-brown">{formatINR(stats?.pendingSettlement || 0)}</span>
              </p>
              <div className="relative mb-4">
                <span className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400 font-bold">₹</span>
                <input
                  type="number"
                  value={withdrawAmount}
                  onChange={e => setWithdrawAmount(e.target.value)}
                  placeholder="Amount in paise"
                  className="w-full bg-gray-50 border border-gray-200 rounded-xl pl-8 pr-3 py-3 text-lg font-bold focus:border-brand-orange outline-none"
                />
              </div>
              <button
                onClick={handleWithdraw}
                disabled={withdrawing}
                className="w-full py-3 bg-brand-orange text-white rounded-xl font-bold text-sm hover:bg-brand-brown transition-all disabled:opacity-50 flex items-center justify-center gap-2"
              >
                {withdrawing ? <Loader2 size={16} className="animate-spin" /> : <Landmark size={16} />}
                Request Withdrawal
              </button>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Financials Form Modal */}
      <AnimatePresence>
        {showFinancials && (
          <motion.div
            initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}
            className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-4"
            onClick={() => setShowFinancials(false)}
          >
            <motion.div
              initial={{ scale: 0.9, opacity: 0 }} animate={{ scale: 1, opacity: 1 }} exit={{ scale: 0.9, opacity: 0 }}
              className="bg-white rounded-2xl p-6 max-w-md w-full shadow-xl space-y-4"
              onClick={e => e.stopPropagation()}
            >
              <div className="flex justify-between items-center">
                <h3 className="text-lg font-bold text-brand-brown">Payout Details</h3>
                <button onClick={() => setShowFinancials(false)} className="text-gray-400 hover:text-brand-brown"><X size={20} /></button>
              </div>
              
              {[
                { key: 'account_holder_name', label: 'Account Holder Name', type: 'text' },
                { key: 'account_number', label: 'Account Number', type: 'text' },
                { key: 'ifsc_code', label: 'IFSC Code', type: 'text' },
                { key: 'bank_name', label: 'Bank Name', type: 'text' },
                { key: 'upi_id', label: 'UPI ID', type: 'text' },
              ].map(f => (
                <div key={f.key} className="space-y-1">
                  <label className="text-xs font-medium text-gray-500">{f.label}</label>
                  <input
                    type={f.type}
                    value={financialsForm[f.key] || ''}
                    onChange={e => setFinancialsForm(prev => ({ ...prev, [f.key]: e.target.value }))}
                    className="w-full bg-gray-50 border border-gray-200 rounded-lg px-3 py-2.5 text-sm focus:border-brand-orange outline-none"
                  />
                </div>
              ))}

              <button
                onClick={handleSaveFinancials}
                disabled={savingFinancials}
                className="w-full py-3 bg-brand-brown text-white rounded-xl font-bold text-sm hover:bg-brand-orange transition-all disabled:opacity-50 flex items-center justify-center gap-2"
              >
                {savingFinancials ? <Loader2 size={16} className="animate-spin" /> : <Save size={16} />}
                Save Payout Details
              </button>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
