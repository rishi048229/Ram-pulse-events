import React from 'react';
import { motion } from 'framer-motion';
import { IconCurrencyRupee, IconClock, IconShield, IconWallet } from '@tabler/icons-react';

export const SummaryCards = ({ stats }) => {
  const cards = [
    {
      title: 'Cumulative revenue',
      value: `₹${stats.cumulativeRevenue.toLocaleString('en-IN')}`,
      icon: IconCurrencyRupee,
      trend: '+12% vs last month',
      trendColor: 'text-emerald-400',
      bgColor: 'bg-[#712B13]',
      textColor: 'text-white',
      iconBg: 'bg-white/10',
      iconColor: 'text-white',
      trendBg: 'bg-emerald-400/10'
    },
    {
      title: 'Pending settlement',
      value: `₹${stats.pendingSettlement.toLocaleString('en-IN')}`,
      icon: IconClock,
      trend: 'Release in 2-3 days',
      trendColor: 'text-amber-500',
      bgColor: 'bg-white',
      textColor: 'text-[#712B13]',
      iconBg: 'bg-amber-50',
      iconColor: 'text-amber-600',
      trendBg: 'bg-amber-50'
    },
    {
      title: 'Escrow & platform fees',
      value: `₹${stats.escrowFees.toLocaleString('en-IN')}`,
      icon: IconShield,
      trend: 'Year to date',
      trendColor: 'text-gray-500',
      bgColor: 'bg-white',
      textColor: 'text-[#712B13]',
      iconBg: 'bg-gray-50',
      iconColor: 'text-gray-600',
      trendBg: 'bg-gray-50'
    },
    {
      title: 'Available to withdraw',
      value: `₹${stats.availableWithdraw.toLocaleString('en-IN')}`,
      icon: IconWallet,
      trend: 'Ready now',
      trendColor: 'text-emerald-600',
      bgColor: 'bg-white',
      textColor: 'text-[#712B13]',
      iconBg: 'bg-emerald-50',
      iconColor: 'text-emerald-600',
      trendBg: 'bg-emerald-50'
    }
  ];

  return (
    <div className="grid grid-cols-1 md:grid-cols-4 gap-4 mb-6">
      {cards.map((card, idx) => (
        <motion.div
          key={card.title}
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: idx * 0.08, duration: 0.4 }}
          whileHover={{ y: -2, borderColor: '#D85A30' }}
          className={`relative p-5 rounded-[12px] h-[110px] flex flex-col justify-between shadow-sm border border-[#E5E0D8] group overflow-hidden ${card.bgColor} transition-colors duration-150`}
        >
          <div className="flex justify-between items-start">
            <div className={`w-8 h-8 rounded-full flex items-center justify-center ${card.iconBg}`}>
              <card.icon
                className={`w-4 h-4 ${card.iconColor} transform transition-all duration-200 group-hover:scale-115 group-hover:rotate-[8deg]`}
              />
            </div>
            {card.trend && (
              <span className={`text-[10px] font-medium px-2 py-0.5 rounded-full ${card.trendColor} ${card.trendBg}`}>
                {card.trend}
              </span>
            )}
          </div>
          <div>
            <div className={`text-2xl font-medium ${card.textColor}`}>
              {card.value}
            </div>
            <div className={`text-[11px] uppercase tracking-wider font-medium ${card.textColor === 'text-white' ? 'text-white/60' : 'text-gray-500'}`}>
              {card.title}
            </div>
          </div>
        </motion.div>
      ))}
    </div>
  );
};
