import React from 'react';
import { PieChart, Pie, Cell, Tooltip, ResponsiveContainer } from 'recharts';

export const RevenueSplitChart = ({ stats }) => {
  const cumulative = stats?.cumulativeRevenue || 0;
  const fees = stats?.escrowFees || 0;
  const earnings = Math.max(cumulative - fees, 0);
  const feePercent = cumulative > 0 ? Math.round((fees / cumulative) * 1000) / 10 : 2.5;
  const earnPercent = 100 - feePercent;

  const data = [
    { name: 'Your earnings', value: earnPercent, color: '#D85A30', amount: earnings },
    { name: 'Platform fee', value: feePercent, color: '#E5E0D8', amount: fees },
  ];

  const CustomTooltip = ({ active, payload }) => {
    if (active && payload && payload.length) {
      const item = payload[0].payload;
      return (
        <div className="bg-gray-900 text-white text-xs px-3 py-2 rounded-md shadow-xl">
          <p className="font-medium">{item.name}</p>
          <p className="font-bold mt-0.5">₹{item.amount.toLocaleString('en-IN')}</p>
        </div>
      );
    }
    return null;
  };

  return (
    <div className="bg-white p-6 rounded-xl shadow-sm border border-[#E5E0D8] flex flex-col h-[280px]">
      <h3 className="text-sm font-bold text-gray-500 uppercase tracking-wider mb-2">Revenue Split</h3>

      <div className="flex-1 min-h-0 relative">
        <ResponsiveContainer width="100%" height="100%">
          <PieChart>
            <Pie
              data={data}
              cx="50%"
              cy="50%"
              innerRadius={55}
              outerRadius={75}
              paddingAngle={2}
              dataKey="value"
              stroke="none"
            >
              {data.map((entry, index) => (
                <Cell key={`cell-${index}`} fill={entry.color} />
              ))}
            </Pie>
            <Tooltip content={<CustomTooltip />} />
          </PieChart>
        </ResponsiveContainer>
        <div className="absolute inset-0 flex items-center justify-center pointer-events-none">
          <span className="text-xl font-bold text-[#712B13]">{earnPercent}%</span>
        </div>
      </div>

      <div className="mt-4 space-y-3">
        {data.map((item) => (
          <div key={item.name} className="flex items-center justify-between">
            <div className="flex items-center gap-2">
              <div className="w-3 h-3 rounded-full" style={{ backgroundColor: item.color }} />
              <span className="text-sm text-gray-600 font-medium">{item.name}</span>
            </div>
            <span className="text-sm font-bold text-gray-900">{item.value}%</span>
          </div>
        ))}
      </div>
    </div>
  );
};
