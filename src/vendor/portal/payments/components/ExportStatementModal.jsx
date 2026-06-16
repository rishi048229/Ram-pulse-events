import React from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { IconFileTypePdf, IconX } from '@tabler/icons-react';
import { useStatementExport } from '../hooks/useStatementExport';
import { mockTransactions } from '../data/mockTransactions';

export const ExportStatementModal = ({ isOpen, onClose }) => {
  const [period, setPeriod] = React.useState('This month');
  const [format, setFormat] = React.useState('Summary only');
  const [includeFeeBreakdown, setIncludeFeeBreakdown] = React.useState(true);
  const [includeGST, setIncludeGST] = React.useState(false);
  
  const { exportStatement, isExporting, exportProgress } = useStatementExport();

  if (!isOpen) return null;

  const handleDownload = () => {
    exportStatement({
      transactions: mockTransactions,
      vendorName: 'Ram Managements',
      period: period,
      includeFeeBreakdown
    });
  };

  return (
    <AnimatePresence>
      <motion.div
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        exit={{ opacity: 0 }}
        className="fixed inset-0 bg-black/40 backdrop-blur-[2px] z-50 flex items-center justify-center p-4"
        onClick={onClose}
      >
        <motion.div
          initial={{ scale: 0.95, opacity: 0, y: 10 }}
          animate={{ scale: 1, opacity: 1, y: 0 }}
          exit={{ scale: 0.95, opacity: 0, y: 10 }}
          onClick={e => e.stopPropagation()}
          className="bg-white rounded-2xl shadow-xl w-full max-w-md overflow-hidden relative"
        >
          {isExporting && (
            <div className="absolute top-0 left-0 right-0 h-1 bg-gray-100 overflow-hidden">
              <motion.div 
                className="h-full bg-[#D85A30]" 
                initial={{ width: 0 }}
                animate={{ width: `${exportProgress}%` }}
                transition={{ ease: "easeOut" }}
              />
            </div>
          )}

          <div className="p-6 border-b border-gray-100 flex justify-between items-center">
            <h2 className="text-lg font-bold text-[#712B13] flex items-center gap-2">
              <IconFileTypePdf size={20} className="text-[#D85A30]" />
              Download payment statement
            </h2>
            <button onClick={onClose} className="text-gray-400 hover:text-gray-800">
              <IconX size={20} />
            </button>
          </div>

          <div className="p-6 space-y-5">
            <div>
              <label className="text-sm font-bold text-gray-700 mb-2 block">Date range</label>
              <select 
                value={period}
                onChange={e => setPeriod(e.target.value)}
                className="w-full px-3 py-2.5 bg-white border border-gray-200 rounded-lg text-sm focus:border-[#D85A30] outline-none"
              >
                <option value="This month">This month</option>
                <option value="Last 3 months">Last 3 months</option>
                <option value="Last 6 months">Last 6 months</option>
                <option value="This FY">This FY</option>
                <option value="Custom range">Custom range</option>
              </select>
            </div>

            <div>
              <label className="text-sm font-bold text-gray-700 mb-2 block">Format options</label>
              <div className="flex gap-4">
                <label className="flex items-center gap-2 text-sm text-gray-600">
                  <input type="radio" checked={format === 'Summary only'} onChange={() => setFormat('Summary only')} className="text-[#D85A30]" />
                  Summary only
                </label>
                <label className="flex items-center gap-2 text-sm text-gray-600">
                  <input type="radio" checked={format === 'Detailed'} onChange={() => setFormat('Detailed')} className="text-[#D85A30]" />
                  Detailed (itemised)
                </label>
              </div>
            </div>

            <div className="space-y-3 pt-2">
              <label className="flex items-center gap-2 text-sm text-gray-600 cursor-pointer">
                <input 
                  type="checkbox" 
                  checked={includeFeeBreakdown}
                  onChange={e => setIncludeFeeBreakdown(e.target.checked)}
                  className="rounded text-[#D85A30] w-4 h-4" 
                />
                Include platform fee breakdown
              </label>
              <label className="flex items-center gap-2 text-sm text-gray-600 cursor-pointer">
                <input 
                  type="checkbox" 
                  checked={includeGST}
                  onChange={e => setIncludeGST(e.target.checked)}
                  className="rounded text-[#D85A30] w-4 h-4" 
                />
                Include GST invoice
              </label>
            </div>
          </div>

          <div className="p-6 bg-gray-50 flex justify-end gap-3 border-t border-gray-100">
            <button 
              onClick={onClose}
              disabled={isExporting}
              className="px-4 py-2 text-sm font-bold text-gray-600 hover:text-gray-900 transition-colors"
            >
              Cancel
            </button>
            <button 
              onClick={handleDownload}
              disabled={isExporting}
              className="px-6 py-2 bg-[#D85A30] text-white text-sm font-bold rounded-lg shadow-sm hover:bg-[#c24f28] transition-colors flex items-center gap-2"
            >
              {isExporting ? 'Generating...' : 'Download PDF'}
            </button>
          </div>
        </motion.div>
      </motion.div>
    </AnimatePresence>
  );
};
