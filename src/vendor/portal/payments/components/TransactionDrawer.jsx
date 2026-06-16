import React from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { IconX, IconReceipt } from '@tabler/icons-react';

export const TransactionDrawer = ({ isOpen, onClose, transaction }) => {
  return (
    <AnimatePresence>
      {isOpen && transaction && (
        <>
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={onClose}
            className="fixed inset-0 bg-black/20 backdrop-blur-sm z-40 transition-opacity"
          />
          <motion.div
            initial={{ x: '100%' }}
            animate={{ x: 0 }}
            exit={{ x: '100%' }}
            transition={{ type: 'tween', ease: 'easeOut', duration: 0.25 }}
            className="fixed top-0 right-0 bottom-0 w-full max-w-md bg-white shadow-2xl z-50 flex flex-col"
          >
            <div className="flex justify-between items-center p-6 border-b border-gray-100">
              <h2 className="text-lg font-bold text-[#712B13]">Transaction details</h2>
              <button onClick={onClose} className="p-2 text-gray-400 hover:text-gray-800 rounded-full hover:bg-gray-100 transition-colors">
                <IconX size={20} />
              </button>
            </div>

            <div className="flex-1 overflow-y-auto p-6">
              <div className="flex items-center gap-4 mb-8">
                <div className="w-14 h-14 bg-orange-100 text-[#D85A30] rounded-full flex items-center justify-center text-xl font-bold">
                  {transaction.customer.split(' ').map(n => n[0]).join('')}
                </div>
                <div>
                  <h3 className="text-xl font-bold text-[#712B13]">{transaction.customer}</h3>
                  <span className="text-xs px-2 py-1 bg-gray-100 text-gray-600 rounded-md font-medium mt-1 inline-block">
                    {transaction.event} Event
                  </span>
                </div>
              </div>

              <h4 className="text-sm font-bold text-gray-400 uppercase tracking-wider mb-4">Financial Breakdown</h4>
              <div className="bg-[#FAF9F6] border border-[#E5E0D8] rounded-xl p-5 space-y-4 mb-8">
                <div className="flex justify-between text-sm">
                  <span className="text-gray-600">Booking amount</span>
                  <span className="font-medium">₹{transaction.gross.toLocaleString('en-IN')}</span>
                </div>
                <div className="flex justify-between text-sm">
                  <span className="text-gray-600">Advance received</span>
                  <span className="font-medium">₹{(transaction.gross * 0.2).toLocaleString('en-IN')}</span>
                </div>
                <div className="flex justify-between text-sm">
                  <span className="text-gray-600">Balance collected</span>
                  <span className="font-medium">₹{(transaction.gross * 0.8).toLocaleString('en-IN')}</span>
                </div>
                <div className="border-t border-dashed border-gray-300 pt-4" />
                <div className="flex justify-between text-sm">
                  <span className="text-gray-600">Platform fee (2.5%)</span>
                  <span className="font-medium text-red-500">- ₹{transaction.fee.toLocaleString('en-IN')}</span>
                </div>
                <div className="flex justify-between text-sm">
                  <span className="text-gray-600">GST on fee (18%)</span>
                  <span className="font-medium text-red-500">- ₹{(transaction.fee * 0.18).toLocaleString('en-IN')}</span>
                </div>
                <div className="border-t border-solid border-gray-200 pt-4" />
                <div className="flex justify-between items-center">
                  <span className="font-bold text-[#712B13]">Net payout</span>
                  <span className="text-xl font-bold text-[#D85A30]">₹{(transaction.net - (transaction.fee * 0.18)).toLocaleString('en-IN')}</span>
                </div>
              </div>

              <h4 className="text-sm font-bold text-gray-400 uppercase tracking-wider mb-4">Booking Info</h4>
              <div className="space-y-3 mb-8">
                <div className="flex justify-between text-sm">
                  <span className="text-gray-500">Booking ID</span>
                  <span className="font-medium text-gray-900">{transaction.id}</span>
                </div>
                <div className="flex justify-between text-sm">
                  <span className="text-gray-500">Event Date</span>
                  <span className="font-medium text-gray-900">{transaction.date}</span>
                </div>
                <div className="flex justify-between text-sm">
                  <span className="text-gray-500">Venue</span>
                  <span className="font-medium text-gray-900">Grand Taj Banquet</span>
                </div>
                <div className="flex justify-between text-sm">
                  <span className="text-gray-500">Guests</span>
                  <span className="font-medium text-gray-900">250-300</span>
                </div>
              </div>

              <h4 className="text-sm font-bold text-gray-400 uppercase tracking-wider mb-4">Status Timeline</h4>
              <div className="relative border-l-2 border-gray-200 ml-3 space-y-6">
                <div className="relative pl-6">
                  <div className="absolute w-3 h-3 bg-emerald-500 rounded-full -left-[7px] top-1.5 ring-4 ring-white" />
                  <p className="text-sm font-bold text-gray-900">Booking Created</p>
                  <p className="text-xs text-gray-500 mt-1">Oct 12, 2024, 10:30 AM</p>
                </div>
                <div className="relative pl-6">
                  <div className="absolute w-3 h-3 bg-emerald-500 rounded-full -left-[7px] top-1.5 ring-4 ring-white" />
                  <p className="text-sm font-bold text-gray-900">Payment Received</p>
                  <p className="text-xs text-gray-500 mt-1">Oct 14, 2024, 02:15 PM</p>
                </div>
                <div className="relative pl-6">
                  <div className={`absolute w-3 h-3 rounded-full -left-[7px] top-1.5 ring-4 ring-white ${transaction.status === 'Completed' ? 'bg-emerald-500' : transaction.status === 'Pending' ? 'bg-amber-400' : 'bg-gray-300'}`} />
                  <p className="text-sm font-bold text-gray-900">{transaction.status === 'Completed' ? 'Settled to Bank' : 'Awaiting Settlement'}</p>
                  {transaction.status === 'Completed' && <p className="text-xs text-gray-500 mt-1">{transaction.date}</p>}
                </div>
              </div>
            </div>

            <div className="p-6 border-t border-gray-100 bg-gray-50">
              <button className="w-full py-3 bg-white border border-[#E5E0D8] rounded-xl flex items-center justify-center gap-2 font-medium text-[#712B13] hover:bg-gray-50 transition-colors">
                <IconReceipt size={18} />
                Download receipt
              </button>
            </div>
          </motion.div>
        </>
      )}
    </AnimatePresence>
  );
};
