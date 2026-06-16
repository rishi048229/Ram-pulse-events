import React from 'react';

export const LedgerFilters = ({
  statusFilter, setStatusFilter, searchQuery, setSearchQuery, dateRange, setDateRange
}) => {
  return (
    <div className="flex flex-wrap items-center gap-4 py-4 border-y border-[#E5E0D8] mb-4">
      <div className="flex items-center gap-2">
        <input 
          type="date" 
          value={dateRange.from}
          onChange={e => setDateRange({ ...dateRange, from: e.target.value })}
          className="px-3 py-2 bg-white border border-[#E5E0D8] rounded-md text-sm text-gray-600 focus:outline-none focus:border-[#D85A30]"
        />
        <span className="text-gray-400 text-sm">to</span>
        <input 
          type="date" 
          value={dateRange.to}
          onChange={e => setDateRange({ ...dateRange, to: e.target.value })}
          className="px-3 py-2 bg-white border border-[#E5E0D8] rounded-md text-sm text-gray-600 focus:outline-none focus:border-[#D85A30]"
        />
      </div>

      <select 
        value={statusFilter}
        onChange={e => setStatusFilter(e.target.value)}
        className="px-3 py-2 bg-white border border-[#E5E0D8] rounded-md text-sm text-gray-600 focus:outline-none focus:border-[#D85A30]"
      >
        <option value="All">All Status</option>
        <option value="Completed">Completed</option>
        <option value="Pending">Pending</option>
        <option value="Refunded">Refunded</option>
        <option value="On hold">On hold</option>
      </select>

      <input 
        type="text" 
        placeholder="Search by ID or Name"
        value={searchQuery}
        onChange={e => setSearchQuery(e.target.value)}
        className="flex-1 min-w-[200px] px-3 py-2 bg-white border border-[#E5E0D8] rounded-md text-sm text-gray-600 focus:outline-none focus:border-[#D85A30]"
      />
    </div>
  );
};
