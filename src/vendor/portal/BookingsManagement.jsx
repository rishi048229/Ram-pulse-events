import React, { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import {
  IconList,
  IconCalendarMonth,
  IconLayoutKanban,
  IconPlus,
  IconBellRinging,
  IconCircleCheck,
  IconTrophy,
  IconTrendingUp,
  IconSearch,
  IconAdjustmentsHorizontal,
  IconMapPin,
  IconUsers,
  IconCalendar,
  IconMessageCircle,
  IconChevronRight,
  IconChevronLeft,
  IconCurrencyRupee,
  IconX,
  IconCheck,
  IconCircleCheckFilled,
  IconCircleX,
  IconInfoCircle,
  IconCalendarEvent
} from '@tabler/icons-react';
import { useVendor } from '../VendorContext';

// Helper to parse date strings without timezone shifts
const parseDateString = (dateStr) => {
  if (!dateStr) return new Date();
  const [year, month, day] = dateStr.split('-').map(Number);
  return new Date(year, month - 1, day);
};

export default function BookingsManagement() {
  const { bookings, updateBookingStatus, setBookings } = useVendor();

  // State Management
  const [view, setView] = useState('list'); // 'list' | 'calendar' | 'kanban'
  const [filter, setFilter] = useState('all'); // 'all' | 'pending' | 'confirmed' | 'completed' | 'cancelled'
  const [searchQuery, setSearchQuery] = useState('');
  const [fromDate, setFromDate] = useState('');
  const [toDate, setToDate] = useState('');
  const [sortBy, setSortBy] = useState('newest'); // 'newest' | 'event_date' | 'budget_high_to_low' | 'status'

  // Advanced Filters (Drawer) State
  const [isFilterDrawerOpen, setIsFilterDrawerOpen] = useState(false);
  const [advancedFilters, setAdvancedFilters] = useState({
    eventTypes: [],
    minGuests: '',
    maxGuests: '',
    minBudget: '',
    maxBudget: '',
  });

  // Modal / Drawer State for New Manual Booking
  const [isNewBookingOpen, setIsNewBookingOpen] = useState(false);
  const [newBookingData, setNewBookingData] = useState({
    customerName: '',
    eventType: 'Wedding',
    date: '',
    location: '',
    guestCount: '',
    budget: '',
    message: '',
    status: 'confirmed'
  });
  const [newBookingErrors, setNewBookingErrors] = useState({});

  // Calendar State
  const [currentDate, setCurrentDate] = useState(new Date(2026, 4, 1)); // May 2026 (matches mock bookings month)
  const [selectedCalendarBooking, setSelectedCalendarBooking] = useState(null);

  // Toast State
  const [toast, setToast] = useState(null);

  const showToast = (message, type = 'success') => {
    setToast({ message, type });
    setTimeout(() => setToast(null), 3000);
  };

  // Status Style Map
  const getStatusStyles = (status) => {
    switch (status) {
      case 'confirmed': return 'bg-[#185FA5]/10 text-[#185FA5] border-[#185FA5]/20';
      case 'pending': return 'bg-[#D85A30]/10 text-[#D85A30] border-[#D85A30]/20';
      case 'completed': return 'bg-[#3B6D11]/10 text-[#3B6D11] border-[#3B6D11]/20';
      case 'cancelled': return 'bg-red-50 text-red-600 border-red-100';
      default: return 'bg-gray-50 text-gray-600 border-gray-100';
    }
  };

  // Handle Manual Booking Submit
  const handleCreateBooking = (e) => {
    e.preventDefault();
    const errors = {};
    if (!newBookingData.customerName.trim()) errors.customerName = 'Customer Name is required';
    if (!newBookingData.date) errors.date = 'Event Date is required';
    if (!newBookingData.location.trim()) errors.location = 'Location is required';
    if (!newBookingData.guestCount) errors.guestCount = 'Guest Count is required';
    if (!newBookingData.budget) errors.budget = 'Budget is required';

    if (Object.keys(errors).length > 0) {
      setNewBookingErrors(errors);
      showToast('Please correct the validation errors.', 'error');
      return;
    }

    const formattedBudget = newBookingData.budget.startsWith('₹') 
      ? newBookingData.budget 
      : `₹${Number(newBookingData.budget).toLocaleString('en-IN')}`;

    const newBookingObj = {
      id: `b-${Math.floor(100 + Math.random() * 900)}`,
      customerName: newBookingData.customerName,
      eventType: newBookingData.eventType,
      date: newBookingData.date,
      location: newBookingData.location,
      guestCount: parseInt(newBookingData.guestCount, 10),
      budget: formattedBudget,
      message: newBookingData.message,
      status: newBookingData.status,
      createdAt: new Date().toISOString().split('T')[0]
    };

    setBookings(prev => [newBookingObj, ...prev]);
    setIsNewBookingOpen(false);
    // Reset Data
    setNewBookingData({
      customerName: '',
      eventType: 'Wedding',
      date: '',
      location: '',
      guestCount: '',
      budget: '',
      message: '',
      status: 'confirmed'
    });
    setNewBookingErrors({});
    showToast('Offline booking request logged successfully!', 'success');
  };

  // Handle status update
  const handleStatusUpdate = (id, newStatus) => {
    updateBookingStatus(id, newStatus);
    showToast(`Booking marked as ${newStatus}`, 'success');
    if (selectedCalendarBooking && selectedCalendarBooking.id === id) {
      setSelectedCalendarBooking(prev => ({ ...prev, status: newStatus }));
    }
  };

  // Filter & Sort Core Logic
  const filteredBookings = bookings.filter(b => {
    // Top Bar Tabs Filter
    if (filter !== 'all') {
      if (filter === 'pending' && b.status !== 'pending') return false;
      if (filter === 'confirmed' && b.status !== 'confirmed') return false;
      if (filter === 'completed' && b.status !== 'completed') return false;
      if (filter === 'cancelled' && b.status !== 'cancelled') return false;
    }

    // Inline Search (ID, customer name, event type)
    if (searchQuery) {
      const q = searchQuery.toLowerCase();
      const matchName = b.customerName.toLowerCase().includes(q);
      const matchType = b.eventType.toLowerCase().includes(q);
      const matchId = b.id.toLowerCase().includes(q);
      if (!matchName && !matchType && !matchId) return false;
    }

    // Date Range Filters
    if (fromDate) {
      const bDate = parseDateString(b.date);
      const fDate = parseDateString(fromDate);
      if (bDate < fDate) return false;
    }
    if (toDate) {
      const bDate = parseDateString(b.date);
      const tDate = parseDateString(toDate);
      if (bDate > tDate) return false;
    }

    // Advanced Drawer Filters
    if (advancedFilters.eventTypes.length > 0) {
      if (!advancedFilters.eventTypes.includes(b.eventType)) return false;
    }
    if (advancedFilters.minGuests) {
      if (b.guestCount < Number(advancedFilters.minGuests)) return false;
    }
    if (advancedFilters.maxGuests) {
      if (b.guestCount > Number(advancedFilters.maxGuests)) return false;
    }
    if (advancedFilters.minBudget) {
      const budgetVal = parseInt(b.budget.replace(/[^0-9]/g, '') || 0, 10);
      if (budgetVal < Number(advancedFilters.minBudget)) return false;
    }
    if (advancedFilters.maxBudget) {
      const budgetVal = parseInt(b.budget.replace(/[^0-9]/g, '') || 0, 10);
      if (budgetVal > Number(advancedFilters.maxBudget)) return false;
    }

    return true;
  });

  // Sorted list of bookings
  const sortedBookings = [...filteredBookings].sort((a, b) => {
    if (sortBy === 'newest') {
      const dateA = a.createdAt ? new Date(a.createdAt) : new Date(0);
      const dateB = b.createdAt ? new Date(b.createdAt) : new Date(0);
      return dateB - dateA || b.id.localeCompare(a.id);
    }
    if (sortBy === 'event_date') {
      return parseDateString(a.date) - parseDateString(b.date);
    }
    if (sortBy === 'budget_high_to_low') {
      const budgetA = parseInt(a.budget.replace(/[^0-9]/g, '') || 0, 10);
      const budgetB = parseInt(b.budget.replace(/[^0-9]/g, '') || 0, 10);
      return budgetB - budgetA;
    }
    if (sortBy === 'status') {
      return a.status.localeCompare(b.status);
    }
    return 0;
  });

  // Unique event types list for filtering
  const allEventTypes = Array.from(new Set(bookings.map(b => b.eventType)));

  // KPI Calculations
  const kpiData = [
    {
      label: 'New Requests',
      value: bookings.filter(b => b.status === 'pending').length,
      color: '#D85A30',
      bgClass: 'bg-[#D85A30]/10 text-[#D85A30]',
      icon: IconBellRinging,
      delta: '+2 this month',
      deltaColor: 'text-[#3B6D11]'
    },
    {
      label: 'Confirmed',
      value: bookings.filter(b => b.status === 'confirmed').length,
      color: '#185FA5',
      bgClass: 'bg-[#185FA5]/10 text-[#185FA5]',
      icon: IconCircleCheck,
      delta: '+5 this month',
      deltaColor: 'text-[#3B6D11]'
    },
    {
      label: 'Completed',
      value: bookings.filter(b => b.status === 'completed').length,
      color: '#3B6D11',
      bgClass: 'bg-[#3B6D11]/10 text-[#3B6D11]',
      icon: IconTrophy,
      delta: '+8 this month',
      deltaColor: 'text-[#3B6D11]'
    },
    {
      label: 'Total Revenue (YTD)',
      value: '₹2.8L',
      color: '#FFFFFF',
      bgClass: 'bg-white/20 text-white',
      icon: IconTrendingUp,
      delta: '+12.5% vs last month',
      deltaColor: 'text-white/70',
      isDark: true
    }
  ];

  // Calendar Helpers
  const getDaysInMonth = (date) => {
    const year = date.getFullYear();
    const month = date.getMonth();
    const firstDayIndex = new Date(year, month, 1).getDay(); // 0 = Sun, 1 = Mon ...
    const totalDays = new Date(year, month + 1, 0).getDate();
    return { firstDayIndex, totalDays };
  };

  const getCalendarDays = () => {
    const { firstDayIndex, totalDays } = getDaysInMonth(currentDate);
    const offset = firstDayIndex === 0 ? 6 : firstDayIndex - 1; // Mon-Sun index offset
    const days = [];

    // Prev month padding
    const prevMonthDate = new Date(currentDate.getFullYear(), currentDate.getMonth(), 0);
    const prevMonthDays = prevMonthDate.getDate();
    for (let i = offset - 1; i >= 0; i--) {
      days.push({
        day: prevMonthDays - i,
        isCurrentMonth: false,
        date: new Date(currentDate.getFullYear(), currentDate.getMonth() - 1, prevMonthDays - i)
      });
    }

    // Current month days
    for (let i = 1; i <= totalDays; i++) {
      days.push({
        day: i,
        isCurrentMonth: true,
        date: new Date(currentDate.getFullYear(), currentDate.getMonth(), i)
      });
    }

    // Next month padding
    const remaining = 42 - days.length;
    for (let i = 1; i <= remaining; i++) {
      days.push({
        day: i,
        isCurrentMonth: false,
        date: new Date(currentDate.getFullYear(), currentDate.getMonth() + 1, i)
      });
    }

    return days;
  };

  const getBookingsForDate = (date) => {
    return sortedBookings.filter(b => {
      const bDate = parseDateString(b.date);
      return bDate.getFullYear() === date.getFullYear() &&
             bDate.getMonth() === date.getMonth() &&
             bDate.getDate() === date.getDate();
    });
  };

  // Stagger Framer Motion Animations
  const kpiContainerVariants = {
    hidden: { opacity: 0 },
    show: {
      opacity: 1,
      transition: {
        staggerChildren: 0.06
      }
    }
  };

  const kpiCardVariants = {
    hidden: { opacity: 0, y: 10 },
    show: { 
      opacity: 1, 
      y: 0,
      transition: { type: 'tween', ease: 'easeOut', duration: 0.3 }
    }
  };

  return (
    <div className="space-y-6 pb-12 text-[#632713]">
      
      {/* Toast Notification */}
      <AnimatePresence>
        {toast && (
          <motion.div
            initial={{ y: -80, opacity: 0 }}
            animate={{ y: 0, opacity: 1 }}
            exit={{ y: -80, opacity: 0 }}
            className={`fixed top-6 left-1/2 -translate-x-1/2 z-[200] px-5 py-3 rounded-2xl shadow-xl flex items-center gap-3 border text-xs font-semibold backdrop-blur-md ${
              toast.type === 'success' 
                ? 'bg-emerald-50 border-emerald-200 text-emerald-800' 
                : 'bg-red-50 border-red-200 text-red-800'
            }`}
          >
            <div className={`w-1.5 h-1.5 rounded-full ${toast.type === 'success' ? 'bg-emerald-500' : 'bg-red-500'} animate-pulse`} />
            {toast.message}
          </motion.div>
        )}
      </AnimatePresence>

      {/* ZONE 1 (TOP) - Header & KPI summary cards */}
      <header className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4">
        <div>
          <h1 className="text-[18px] font-medium text-[#632713] tracking-tight">Bookings</h1>
          <p className="text-[13px] text-gray-400">Manage your event schedule and service requests.</p>
        </div>
        <div className="flex items-center gap-3 w-full md:w-auto">
          {/* Segmented View Toggle */}
          <div className="flex bg-[#FAF9F6] p-1 rounded-xl border border-brand-cream/50 shadow-sm shrink-0">
            {[
              { id: 'list', label: 'List', icon: IconList },
              { id: 'calendar', label: 'Calendar', icon: IconCalendarMonth },
              { id: 'kanban', label: 'Kanban', icon: IconLayoutKanban }
            ].map(v => {
              const Icon = v.icon;
              const active = view === v.id;
              return (
                <button
                  key={v.id}
                  onClick={() => {
                    setView(v.id);
                    setSelectedCalendarBooking(null);
                  }}
                  className={`px-4 py-2 rounded-lg flex items-center gap-2 text-xs font-semibold transition-all ${
                    active 
                      ? 'bg-white text-[#D85A30] shadow-sm' 
                      : 'text-gray-400 hover:text-[#632713]'
                  }`}
                >
                  <Icon size={16} />
                  <span>{v.label}</span>
                </button>
              );
            })}
          </div>

          {/* New booking request Ghost Button */}
          <button
            onClick={() => setIsNewBookingOpen(true)}
            className="flex items-center gap-1.5 px-4 py-2.5 bg-transparent border border-[#D85A30]/30 hover:border-[#D85A30] text-[#D85A30] text-xs font-semibold rounded-xl transition-all shadow-sm hover:bg-[#D85A30]/5 ml-auto md:ml-0"
          >
            <IconPlus size={16} />
            <span>New booking request</span>
          </button>
        </div>
      </header>

      {/* KPI Cards Grid */}
      <motion.div 
        variants={kpiContainerVariants}
        initial="hidden"
        animate="show"
        className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4"
      >
        {kpiData.map((kpi, idx) => {
          const Icon = kpi.icon;
          return (
            <motion.div
              key={kpi.label}
              variants={kpiCardVariants}
              className={`group relative flex flex-col justify-between rounded-xl p-4 shadow-sm border transition-all duration-150 ease-out cursor-default ${
                kpi.isDark 
                  ? 'bg-[#712B13] border-transparent hover:bg-[#993C1D] hover:-translate-y-0.5 hover:shadow-md' 
                  : 'bg-white border-gray-100 hover:border-[#D85A30]/50 hover:-translate-y-0.5 hover:shadow-md'
              }`}
              style={{ height: '108px' }}
            >
              {/* Icon Circle */}
              <div className={`w-7 h-7 rounded-lg flex items-center justify-center shrink-0 transition-all duration-200 ease-out group-hover:scale-[1.12] group-hover:rotate-[6deg] ${kpi.bgClass}`}>
                <Icon size={16} />
              </div>

              {/* Label & Value */}
              <div className="mt-2">
                <span className={`text-[10px] font-semibold tracking-wider uppercase ${kpi.isDark ? 'text-white/60' : 'text-gray-400'}`}>
                  {kpi.label}
                </span>
                <div className="flex items-baseline justify-between mt-0.5">
                  <span className={`text-2xl font-bold tracking-tight leading-none ${kpi.isDark ? 'text-white' : 'text-[#632713]'}`}>
                    {kpi.value}
                  </span>
                  <span className={`text-[10px] font-medium ${kpi.deltaColor}`}>
                    {kpi.delta}
                  </span>
                </div>
              </div>
            </motion.div>
          );
        })}
      </motion.div>

      {/* ZONE 2 (MIDDLE) - Filter & Search Bar */}
      <div className="flex flex-col lg:flex-row gap-4 items-center justify-between bg-white p-3 rounded-xl border border-gray-100 shadow-sm">
        {/* Left Side: Status filter tabs */}
        <div className="flex gap-1.5 p-1 bg-[#FAF9F6] rounded-xl border border-brand-cream/50 overflow-x-auto w-full lg:w-auto no-scrollbar">
          {[
            { id: 'all', label: 'All' },
            { id: 'pending', label: 'New requests' },
            { id: 'confirmed', label: 'Confirmed' },
            { id: 'completed', label: 'Completed' },
            { id: 'cancelled', label: 'Cancelled' }
          ].map(tab => {
            const active = filter === tab.id;
            return (
              <button
                key={tab.id}
                onClick={() => setFilter(tab.id)}
                className={`px-4 py-2 rounded-lg text-xs font-semibold transition-all whitespace-nowrap ${
                  active 
                    ? 'bg-[#D85A30] text-white shadow-sm' 
                    : 'bg-white text-gray-500 border border-gray-100 hover:text-[#632713] hover:border-gray-200'
                }`}
              >
                {tab.label}
              </button>
            );
          })}
        </div>

        {/* Right Side: Search, date ranges, sorting, filter drawer */}
        <div className="flex flex-wrap lg:flex-nowrap items-center gap-3 w-full lg:w-auto">
          {/* Search bar */}
          <div className="relative flex-1 lg:w-64 min-w-[200px]">
            <IconSearch className="absolute left-3.5 top-1/2 -translate-y-1/2 text-gray-300 pointer-events-none" size={16} />
            <input
              type="text"
              placeholder="Search customer, event, or booking ID..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="w-full bg-[#FAF9F6] border border-gray-200 rounded-xl py-2 pl-10 pr-4 text-xs font-medium text-[#632713] placeholder:text-gray-400 focus:outline-none focus:border-[#D85A30] focus:shadow-[0_0_0_3px_rgba(216,90,48,0.12)] transition-all duration-150"
            />
          </div>

          {/* Date range filter */}
          <div className="flex items-center gap-1.5 text-xs text-gray-400 shrink-0">
            <input
              type="date"
              value={fromDate}
              onChange={(e) => setFromDate(e.target.value)}
              className="bg-[#FAF9F6] border border-gray-200 rounded-xl py-2 px-2 text-xs font-medium text-[#632713] focus:outline-none focus:border-[#D85A30] shrink-0"
            />
            <span>to</span>
            <input
              type="date"
              value={toDate}
              onChange={(e) => setToDate(e.target.value)}
              className="bg-[#FAF9F6] border border-gray-200 rounded-xl py-2 px-2 text-xs font-medium text-[#632713] focus:outline-none focus:border-[#D85A30] shrink-0"
            />
          </div>

          {/* Sort Dropdown */}
          <select
            value={sortBy}
            onChange={(e) => setSortBy(e.target.value)}
            className="bg-[#FAF9F6] border border-gray-200 rounded-xl py-2 px-3 text-xs font-semibold text-[#632713] focus:outline-none focus:border-[#D85A30]"
          >
            <option value="newest">Newest first</option>
            <option value="event_date">Event date</option>
            <option value="budget_high_to_low">Budget (high to low)</option>
            <option value="status">Status</option>
          </select>

          {/* Advanced Filter Drawer Trigger */}
          <button
            onClick={() => setIsFilterDrawerOpen(true)}
            className="p-2 bg-[#FAF9F6] hover:bg-gray-100 text-gray-500 hover:text-[#632713] border border-gray-200 rounded-xl transition-all relative"
            title="Advanced Filters"
          >
            <IconAdjustmentsHorizontal size={18} />
            {advancedFilters.eventTypes.length > 0 || advancedFilters.minGuests || advancedFilters.maxGuests || advancedFilters.minBudget || advancedFilters.maxBudget ? (
              <span className="absolute -top-1 -right-1 w-2.5 h-2.5 bg-[#D85A30] rounded-full border-2 border-white" />
            ) : null}
          </button>
        </div>
      </div>

      {/* ZONE 3 (BOTTOM) - Booking Content Area */}
      <AnimatePresence mode="wait">
        <motion.div
          key={`${view}-${filter}-${sortBy}`}
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          transition={{ duration: 0.15 }}
          className="min-h-[300px]"
        >
          {sortedBookings.length === 0 ? (
            <div className="flex flex-col items-center justify-center py-16 bg-white rounded-2xl border border-gray-100 shadow-sm text-center">
              <div className="w-12 h-12 bg-gray-50 rounded-full flex items-center justify-center text-gray-300 mb-4">
                <IconCalendarEvent size={24} />
              </div>
              <h3 className="text-sm font-bold text-[#632713]">No bookings found</h3>
              <p className="text-xs text-gray-400 max-w-xs mt-1">Try broadening your search terms or filters.</p>
              <button
                onClick={() => {
                  setFilter('all');
                  setSearchQuery('');
                  setFromDate('');
                  setToDate('');
                  setAdvancedFilters({ eventTypes: [], minGuests: '', maxGuests: '', minBudget: '', maxBudget: '' });
                }}
                className="mt-4 px-4 py-2 bg-gray-50 text-xs font-semibold rounded-lg hover:bg-gray-100 border border-gray-200 transition-colors"
              >
                Clear all filters
              </button>
            </div>
          ) : (
            <>
              {/* LIST VIEW */}
              {view === 'list' && (
                <div className="space-y-4">
                  {sortedBookings.map((booking) => {
                    const bDate = parseDateString(booking.date);
                    const shortMonth = bDate.toLocaleString('default', { month: 'short' });
                    const dayNum = bDate.getDate();
                    
                    return (
                      <div
                        key={booking.id}
                        className="bg-white rounded-xl border border-gray-100 hover:border-[#D85A30]/50 shadow-sm hover:shadow-md transition-all duration-200 overflow-hidden flex flex-col md:flex-row items-stretch group"
                        style={{ minHeight: '136px' }}
                      >
                        {/* Status Left Accent Bar */}
                        <div 
                          className={`w-1.5 shrink-0 ${
                            booking.status === 'pending' ? 'bg-[#D85A30]' : 
                            booking.status === 'confirmed' ? 'bg-[#185FA5]' : 
                            booking.status === 'completed' ? 'bg-[#3B6D11]' : 'bg-red-500'
                          }`}
                        />

                        {/* Card Content Row */}
                        <div className="p-4 flex-1 flex flex-col md:flex-row gap-4 justify-between items-start md:items-center">
                          {/* Left Details Block */}
                          <div className="flex items-start gap-4">
                            {/* Date Badge */}
                            <div className="w-12 h-12 bg-[#FAF9F6] border border-brand-cream/50 rounded-xl flex flex-col items-center justify-center shrink-0 shadow-sm text-center">
                              <span className="text-[9px] font-black uppercase text-brand-brown/40 tracking-wider">
                                {shortMonth}
                              </span>
                              <span className="text-lg font-bold text-brand-brown -mt-0.5 leading-none">
                                {dayNum}
                              </span>
                            </div>

                            {/* Core Details */}
                            <div>
                              <div className="flex flex-wrap items-center gap-2 mb-1.5">
                                <h3 className="font-bold text-sm text-[#632713]">{booking.eventType}</h3>
                                <span className="text-[10px] text-gray-400">#{booking.id}</span>
                                <span className={`px-2 py-0.5 rounded-full text-[9px] font-semibold border ${getStatusStyles(booking.status)}`}>
                                  {booking.status === 'pending' ? 'New Request' : booking.status}
                                </span>
                              </div>

                              {/* Metas */}
                              <div className="flex flex-wrap items-center gap-y-1.5 gap-x-4 text-[11px] text-gray-400 font-semibold">
                                <span className="flex items-center gap-1">
                                  <IconCalendar size={13} className="text-[#D85A30]" />
                                  {booking.date}
                                </span>
                                <span className="flex items-center gap-1">
                                  <IconMapPin size={13} className="text-[#D85A30]" />
                                  {booking.location}
                                </span>
                                <span className="flex items-center gap-1">
                                  <IconUsers size={13} className="text-[#D85A30]" />
                                  {booking.guestCount} Guests
                                </span>
                              </div>

                              {/* Message snippet */}
                              {booking.message && (
                                <p className="text-[11px] text-gray-400 italic mt-2 line-clamp-1 border-l-2 border-gray-100 pl-2">
                                  "{booking.message}"
                                </p>
                              )}
                            </div>
                          </div>

                          {/* Customer & Budget Columns */}
                          <div className="w-full md:w-auto flex flex-row md:flex-col lg:flex-row items-center justify-between md:items-start lg:items-center gap-4 lg:gap-8 border-t md:border-t-0 border-gray-50 pt-3 md:pt-0 shrink-0">
                            
                            {/* Customer column */}
                            <div className="flex flex-col">
                              <span className="text-[9px] font-semibold tracking-wider text-gray-300 uppercase">Customer</span>
                              <span className="text-xs font-bold text-[#632713] mt-0.5">{booking.customerName}</span>
                            </div>

                            {/* Budget Column */}
                            <div className="flex flex-col text-right">
                              <span className="text-[9px] font-semibold tracking-wider text-[#D85A30] uppercase">Proposed Budget</span>
                              <span className="text-sm font-extrabold text-[#632713] flex items-center justify-end mt-0.5">
                                {booking.budget}
                              </span>
                            </div>

                            {/* Actions Buttons */}
                            <div className="flex items-center gap-2">
                              
                              {/* Message Customer Icon */}
                              <button 
                                className="p-2 bg-gray-50 hover:bg-[#D85A30]/10 hover:text-[#D85A30] text-gray-400 rounded-lg transition-all"
                                title="Message Customer"
                              >
                                <IconMessageCircle size={16} />
                              </button>

                              {/* Primary & Secondary Action Block */}
                              <div className="flex items-center gap-1.5">
                                {booking.status === 'pending' && (
                                  <>
                                    <button
                                      onClick={() => handleStatusUpdate(booking.id, 'confirmed')}
                                      className="flex items-center gap-1 px-3 py-1.5 bg-[#D85A30] hover:bg-[#c24f28] text-white rounded-lg text-xs font-semibold shadow-sm transition-all"
                                    >
                                      <IconCheck size={14} />
                                      <span>Accept</span>
                                    </button>
                                    <button
                                      onClick={() => handleStatusUpdate(booking.id, 'cancelled')}
                                      className="flex items-center gap-1 px-3 py-1.5 border border-red-200 text-red-500 hover:bg-red-50 rounded-lg text-xs font-semibold transition-all"
                                    >
                                      <IconX size={14} />
                                      <span>Decline</span>
                                    </button>
                                  </>
                                )}

                                {booking.status === 'confirmed' && (
                                  <>
                                    <button
                                      onClick={() => handleStatusUpdate(booking.id, 'completed')}
                                      className="flex items-center gap-1 px-3 py-1.5 bg-[#3B6D11] hover:bg-[#2e550e] text-white rounded-lg text-xs font-semibold shadow-sm transition-all"
                                    >
                                      <IconCheck size={14} />
                                      <span>Complete</span>
                                    </button>
                                    <button
                                      onClick={() => handleStatusUpdate(booking.id, 'cancelled')}
                                      className="flex items-center gap-1 px-3 py-1.5 border border-gray-200 text-gray-500 hover:bg-gray-50 rounded-lg text-xs font-semibold transition-all"
                                    >
                                      <IconX size={14} />
                                      <span>Cancel</span>
                                    </button>
                                  </>
                                )}

                                {(booking.status === 'completed' || booking.status === 'cancelled') && (
                                  <button className="px-4 py-1.5 border border-[#632713]/30 hover:bg-[#632713]/5 text-[#632713] rounded-lg text-xs font-semibold transition-all">
                                    View Details
                                  </button>
                                )}
                              </div>

                            </div>

                          </div>
                        </div>
                      </div>
                    );
                  })}
                </div>
              )}

              {/* CALENDAR VIEW */}
              {view === 'calendar' && (
                <div className="bg-white p-5 rounded-xl border border-gray-100 shadow-sm relative">
                  
                  {/* Calendar Header */}
                  <div className="flex justify-between items-center mb-6">
                    <h3 className="text-lg font-bold italic text-brand-brown">
                      {currentDate.toLocaleString('default', { month: 'long', year: 'numeric' })}
                    </h3>
                    <div className="flex bg-[#FAF9F6] p-1 rounded-xl border border-brand-cream/50 shadow-sm">
                      <button 
                        onClick={() => setCurrentDate(new Date(currentDate.getFullYear(), currentDate.getMonth() - 1, 1))}
                        className="p-2 hover:bg-white rounded-lg transition-all text-gray-500 hover:text-brand-brown"
                      >
                        <IconChevronLeft size={16} />
                      </button>
                      <button 
                        onClick={() => setCurrentDate(new Date(2026, 4, 1))}
                        className="px-4 text-xs font-semibold text-brand-brown hover:bg-white rounded-lg transition-all"
                      >
                        Today
                      </button>
                      <button 
                        onClick={() => setCurrentDate(new Date(currentDate.getFullYear(), currentDate.getMonth() + 1, 1))}
                        className="p-2 hover:bg-white rounded-lg transition-all text-gray-500 hover:text-brand-brown"
                      >
                        <IconChevronRight size={16} />
                      </button>
                    </div>
                  </div>

                  {/* Days Header */}
                  <div className="grid grid-cols-7 gap-px bg-brand-cream/20 border border-brand-cream/20 rounded-xl overflow-hidden mb-2">
                    {['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'].map(day => (
                      <div key={day} className="bg-[#FAF9F6] py-3 text-center text-[10px] font-black uppercase tracking-wider text-brand-brown/40">
                        {day}
                      </div>
                    ))}
                  </div>

                  {/* Calendar Grid */}
                  <div className="grid grid-cols-7 gap-1 bg-gray-50 p-1 rounded-xl">
                    {getCalendarDays().map((cell, idx) => {
                      const dayBookings = getBookingsForDate(cell.date);
                      const isToday = cell.isCurrentMonth && cell.day === 15 && currentDate.getMonth() === 4; // Mocking today on May 15
                      
                      return (
                        <div
                          key={idx}
                          onClick={() => {
                            if (cell.isCurrentMonth && dayBookings.length === 0) {
                              setNewBookingData(prev => ({
                                ...prev,
                                date: cell.date.toISOString().split('T')[0]
                              }));
                              setIsNewBookingOpen(true);
                            }
                          }}
                          className={`bg-white min-h-[100px] p-2 border border-gray-100 rounded-lg flex flex-col justify-between transition-all relative group cursor-pointer ${
                            cell.isCurrentMonth 
                              ? 'hover:bg-[#D85A30]/[0.02]' 
                              : 'opacity-30 pointer-events-none'
                          }`}
                        >
                          <div className="flex justify-between items-center">
                            <span className={`text-xs font-bold ${
                              isToday 
                                ? 'w-6 h-6 bg-[#D85A30] text-white flex items-center justify-center rounded-full shadow-sm' 
                                : 'text-gray-400'
                            }`}>
                              {cell.day}
                            </span>
                          </div>

                          {/* Day Bookings List */}
                          <div className="mt-2 space-y-1">
                            {dayBookings.slice(0, 2).map(b => (
                              <div
                                key={b.id}
                                onClick={(e) => {
                                  e.stopPropagation();
                                  setSelectedCalendarBooking(b);
                                }}
                                className={`px-2 py-1 rounded-md text-[9px] font-bold truncate border flex items-center gap-1 ${
                                  b.status === 'pending' ? 'bg-[#D85A30]/5 text-[#D85A30] border-[#D85A30]/20' :
                                  b.status === 'confirmed' ? 'bg-[#185FA5]/5 text-[#185FA5] border-[#185FA5]/20' :
                                  b.status === 'completed' ? 'bg-[#3B6D11]/5 text-[#3B6D11] border-[#3B6D11]/20' :
                                  'bg-red-50 text-red-600 border-red-100'
                                }`}
                              >
                                <span className={`w-1.5 h-1.5 rounded-full shrink-0 ${
                                  b.status === 'pending' ? 'bg-[#D85A30]' :
                                  b.status === 'confirmed' ? 'bg-[#185FA5]' :
                                  b.status === 'completed' ? 'bg-[#3B6D11]' : 'bg-red-500'
                                }`} />
                                {b.eventType}
                              </div>
                            ))}
                            {dayBookings.length > 2 && (
                              <div className="text-[8px] text-gray-400 font-bold text-center">
                                +{dayBookings.length - 2} more
                              </div>
                            )}
                          </div>
                        </div>
                      );
                    })}
                  </div>

                  {/* Calendar Quick Detail Popover */}
                  <AnimatePresence>
                    {selectedCalendarBooking && (
                      <motion.div
                        initial={{ opacity: 0, scale: 0.95 }}
                        animate={{ opacity: 1, scale: 1 }}
                        exit={{ opacity: 0, scale: 0.95 }}
                        className="absolute bottom-6 right-6 w-80 bg-white border border-gray-100 rounded-xl p-4 shadow-xl z-50 space-y-3"
                      >
                        <div className="flex justify-between items-start">
                          <div>
                            <span className="text-[10px] text-gray-400 font-bold tracking-wider uppercase">
                              #{selectedCalendarBooking.id}
                            </span>
                            <h4 className="font-extrabold text-sm text-[#632713]">
                              {selectedCalendarBooking.eventType}
                            </h4>
                          </div>
                          <button 
                            onClick={() => setSelectedCalendarBooking(null)}
                            className="p-1 hover:bg-gray-50 rounded-lg text-gray-400 hover:text-brand-brown"
                          >
                            <IconX size={16} />
                          </button>
                        </div>

                        <div className="grid grid-cols-2 gap-2.5 text-[11px] text-gray-400 font-semibold border-t border-gray-50 pt-2.5">
                          <span className="flex items-center gap-1">
                            <IconCalendar size={13} className="text-[#D85A30]" />
                            {selectedCalendarBooking.date}
                          </span>
                          <span className="flex items-center gap-1 justify-end">
                            <IconUsers size={13} className="text-[#D85A30]" />
                            {selectedCalendarBooking.guestCount} Guests
                          </span>
                          <span className="flex items-center gap-1 col-span-2">
                            <IconMapPin size={13} className="text-[#D85A30]" />
                            {selectedCalendarBooking.location}
                          </span>
                        </div>

                        <div className="border-t border-gray-50 pt-2.5 flex items-center justify-between">
                          <div className="flex flex-col">
                            <span className="text-[8px] uppercase font-bold text-gray-300">Customer</span>
                            <span className="text-xs font-bold text-brand-brown">{selectedCalendarBooking.customerName}</span>
                          </div>
                          <span className="text-xs font-extrabold text-[#D85A30]">{selectedCalendarBooking.budget}</span>
                        </div>

                        {/* Popover Action Bar */}
                        <div className="border-t border-gray-50 pt-2.5 flex justify-end gap-1.5">
                          {selectedCalendarBooking.status === 'pending' && (
                            <>
                              <button
                                onClick={() => handleStatusUpdate(selectedCalendarBooking.id, 'confirmed')}
                                className="px-3 py-1.5 bg-[#D85A30] text-white rounded-lg text-[10px] font-bold shadow-sm transition-all"
                              >
                                Accept
                              </button>
                              <button
                                onClick={() => handleStatusUpdate(selectedCalendarBooking.id, 'cancelled')}
                                className="px-3 py-1.5 border border-red-200 text-red-500 rounded-lg text-[10px] font-bold transition-all"
                              >
                                Decline
                              </button>
                            </>
                          )}

                          {selectedCalendarBooking.status === 'confirmed' && (
                            <>
                              <button
                                onClick={() => handleStatusUpdate(selectedCalendarBooking.id, 'completed')}
                                className="px-3 py-1.5 bg-[#3B6D11] text-white rounded-lg text-[10px] font-bold shadow-sm transition-all"
                              >
                                Complete
                              </button>
                              <button
                                onClick={() => handleStatusUpdate(selectedCalendarBooking.id, 'cancelled')}
                                className="px-3 py-1.5 border border-gray-200 text-gray-500 rounded-lg text-[10px] font-bold transition-all"
                              >
                                Cancel
                              </button>
                            </>
                          )}
                        </div>
                      </motion.div>
                    )}
                  </AnimatePresence>

                </div>
              )}

              {/* KANBAN VIEW */}
              {view === 'kanban' && (
                <div className="grid grid-cols-1 md:grid-cols-4 gap-4 items-stretch">
                  {[
                    { id: 'pending', label: 'New Requests', colorClass: 'border-[#D85A30]', bgClass: 'bg-[#D85A30]/5', textClass: 'text-[#D85A30]' },
                    { id: 'confirmed', label: 'Confirmed', colorClass: 'border-[#185FA5]', bgClass: 'bg-[#185FA5]/5', textClass: 'text-[#185FA5]' },
                    { id: 'completed', label: 'Completed', colorClass: 'border-[#3B6D11]', bgClass: 'bg-[#3B6D11]/5', textClass: 'text-[#3B6D11]' },
                    { id: 'cancelled', label: 'Cancelled', colorClass: 'border-red-500', bgClass: 'bg-red-50/50', textClass: 'text-red-500' }
                  ].map(col => {
                    const colBookings = sortedBookings.filter(b => b.status === col.id);
                    
                    return (
                      <div 
                        key={col.id} 
                        className={`rounded-xl border border-gray-100 flex flex-col p-3 ${col.bgClass}`}
                        style={{ minHeight: '450px' }}
                      >
                        {/* Column Header */}
                        <div className={`flex items-center justify-between border-b border-gray-100 pb-2.5 mb-3`}>
                          <span className={`text-xs font-bold ${col.textClass}`}>
                            {col.label}
                          </span>
                          <span className={`text-[10px] font-extrabold px-2 py-0.5 rounded-full ${col.textClass} bg-white border border-gray-100`}>
                            {colBookings.length}
                          </span>
                        </div>

                        {/* Column Cards */}
                        <div className="flex-1 space-y-3 overflow-y-auto no-scrollbar">
                          {colBookings.map(b => (
                            <div
                              key={b.id}
                              className="bg-white rounded-lg p-3 border border-gray-100 shadow-sm hover:border-[#D85A30]/30 transition-all flex flex-col justify-between space-y-2 group"
                            >
                              <div className="flex justify-between items-start">
                                <div>
                                  <span className="text-[9px] text-gray-400 font-bold block uppercase">#{b.id}</span>
                                  <h4 className="font-bold text-xs text-brand-brown leading-tight">{b.eventType}</h4>
                                </div>
                              </div>

                              <div className="text-[10px] text-gray-400 font-semibold space-y-1">
                                <span className="flex items-center gap-1">
                                  <IconCalendar size={12} className="text-[#D85A30]" />
                                  {b.date}
                                </span>
                                <span className="flex items-center gap-1">
                                  <IconMapPin size={12} className="text-[#D85A30]" />
                                  {b.location}
                                </span>
                              </div>

                              <div className="border-t border-gray-50 pt-2 flex items-center justify-between">
                                <div className="flex flex-col">
                                  <span className="text-[8px] uppercase text-gray-300">Customer</span>
                                  <span className="text-[10px] font-bold text-brand-brown">{b.customerName}</span>
                                </div>
                                <span className="text-xs font-extrabold text-[#D85A30]">{b.budget}</span>
                              </div>

                              {/* Column Action Row */}
                              <div className="border-t border-gray-50 pt-2 flex items-center justify-between">
                                <button 
                                  className="p-1 hover:bg-[#D85A30]/10 hover:text-[#D85A30] text-gray-300 rounded-md transition-all"
                                  title="Message Customer"
                                >
                                  <IconMessageCircle size={14} />
                                </button>
                                
                                <div className="flex gap-1">
                                  {b.status === 'pending' && (
                                    <>
                                      <button
                                        onClick={() => handleStatusUpdate(b.id, 'confirmed')}
                                        className="p-1.5 bg-[#D85A30] text-white rounded-md hover:brightness-110 transition-all"
                                        title="Accept Request"
                                      >
                                        <IconCheck size={12} />
                                      </button>
                                      <button
                                        onClick={() => handleStatusUpdate(b.id, 'cancelled')}
                                        className="p-1.5 border border-red-200 text-red-500 rounded-md hover:bg-red-50 transition-all"
                                        title="Decline Request"
                                      >
                                        <IconX size={12} />
                                      </button>
                                    </>
                                  )}

                                  {b.status === 'confirmed' && (
                                    <>
                                      <button
                                        onClick={() => handleStatusUpdate(b.id, 'completed')}
                                        className="p-1.5 bg-[#3B6D11] text-white rounded-md hover:brightness-110 transition-all"
                                        title="Mark Completed"
                                      >
                                        <IconCheck size={12} />
                                      </button>
                                      <button
                                        onClick={() => handleStatusUpdate(b.id, 'cancelled')}
                                        className="p-1.5 border border-gray-200 text-gray-500 rounded-md hover:bg-gray-50 transition-all"
                                        title="Cancel Event"
                                      >
                                        <IconX size={12} />
                                      </button>
                                    </>
                                  )}
                                </div>
                              </div>
                            </div>
                          ))}
                        </div>
                      </div>
                    );
                  })}
                </div>
              )}
            </>
          )}
        </motion.div>
      </AnimatePresence>

      {/* SECTION 5 - Slide-out Advanced Filter Drawer */}
      <AnimatePresence>
        {isFilterDrawerOpen && (
          <>
            {/* Overlay */}
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 0.4 }}
              exit={{ opacity: 0 }}
              onClick={() => setIsFilterDrawerOpen(false)}
              className="fixed inset-0 bg-black z-[120]"
            />

            {/* Drawer Container */}
            <motion.div
              initial={{ x: '100%' }}
              animate={{ x: 0 }}
              exit={{ x: '100%' }}
              transition={{ type: 'spring', damping: 25, stiffness: 200 }}
              className="fixed top-0 right-0 h-full w-96 bg-white shadow-2xl z-[130] p-6 flex flex-col justify-between"
            >
              <div>
                <div className="flex justify-between items-center pb-4 border-b border-gray-50">
                  <h3 className="text-base font-bold text-brand-brown">Advanced Filters</h3>
                  <button 
                    onClick={() => setIsFilterDrawerOpen(false)}
                    className="p-1.5 hover:bg-gray-50 rounded-lg text-gray-400 hover:text-brand-brown"
                  >
                    <IconX size={18} />
                  </button>
                </div>

                {/* Filter Sections */}
                <div className="space-y-6 py-6 overflow-y-auto max-h-[calc(100vh-200px)] no-scrollbar">
                  
                  {/* Event Type Filter */}
                  <div className="space-y-2.5">
                    <span className="text-xs font-bold text-brand-brown block uppercase tracking-wider">
                      Event Type
                    </span>
                    <div className="flex flex-wrap gap-2">
                      {allEventTypes.map(type => {
                        const isSelected = advancedFilters.eventTypes.includes(type);
                        return (
                          <button
                            key={type}
                            onClick={() => {
                              setAdvancedFilters(prev => ({
                                ...prev,
                                eventTypes: isSelected 
                                  ? prev.eventTypes.filter(t => t !== type)
                                  : [...prev.eventTypes, type]
                              }));
                            }}
                            className={`px-3 py-1.5 rounded-lg text-xs font-semibold border transition-all ${
                              isSelected 
                                ? 'bg-[#D85A30] text-white border-transparent' 
                                : 'bg-[#FAF9F6] border-gray-200 text-gray-500 hover:border-gray-300'
                            }`}
                          >
                            {type}
                          </button>
                        );
                      })}
                    </div>
                  </div>

                  {/* Guest Count Range */}
                  <div className="space-y-2.5">
                    <span className="text-xs font-bold text-brand-brown block uppercase tracking-wider">
                      Guests Range
                    </span>
                    <div className="grid grid-cols-2 gap-3">
                      <div>
                        <label className="text-[10px] text-gray-400 font-bold block mb-1">Min Guests</label>
                        <input
                          type="number"
                          value={advancedFilters.minGuests}
                          onChange={(e) => setAdvancedFilters(prev => ({ ...prev, minGuests: e.target.value }))}
                          placeholder="e.g. 50"
                          className="w-full bg-[#FAF9F6] border border-gray-200 rounded-xl py-2 px-3 text-xs font-semibold text-[#632713] placeholder:text-gray-300 focus:outline-none focus:border-[#D85A30]"
                        />
                      </div>
                      <div>
                        <label className="text-[10px] text-gray-400 font-bold block mb-1">Max Guests</label>
                        <input
                          type="number"
                          value={advancedFilters.maxGuests}
                          onChange={(e) => setAdvancedFilters(prev => ({ ...prev, maxGuests: e.target.value }))}
                          placeholder="e.g. 1000"
                          className="w-full bg-[#FAF9F6] border border-gray-200 rounded-xl py-2 px-3 text-xs font-semibold text-[#632713] placeholder:text-gray-300 focus:outline-none focus:border-[#D85A30]"
                        />
                      </div>
                    </div>
                  </div>

                  {/* Budget Range */}
                  <div className="space-y-2.5">
                    <span className="text-xs font-bold text-brand-brown block uppercase tracking-wider">
                      Budget Range (₹)
                    </span>
                    <div className="grid grid-cols-2 gap-3">
                      <div>
                        <label className="text-[10px] text-gray-400 font-bold block mb-1">Min Budget</label>
                        <input
                          type="number"
                          value={advancedFilters.minBudget}
                          onChange={(e) => setAdvancedFilters(prev => ({ ...prev, minBudget: e.target.value }))}
                          placeholder="e.g. 50000"
                          className="w-full bg-[#FAF9F6] border border-gray-200 rounded-xl py-2 px-3 text-xs font-semibold text-[#632713] placeholder:text-gray-300 focus:outline-none focus:border-[#D85A30]"
                        />
                      </div>
                      <div>
                        <label className="text-[10px] text-gray-400 font-bold block mb-1">Max Budget</label>
                        <input
                          type="number"
                          value={advancedFilters.maxBudget}
                          onChange={(e) => setAdvancedFilters(prev => ({ ...prev, maxBudget: e.target.value }))}
                          placeholder="e.g. 1000000"
                          className="w-full bg-[#FAF9F6] border border-gray-200 rounded-xl py-2 px-3 text-xs font-semibold text-[#632713] placeholder:text-gray-300 focus:outline-none focus:border-[#D85A30]"
                        />
                      </div>
                    </div>
                  </div>

                </div>
              </div>

              {/* Action Buttons */}
              <div className="border-t border-gray-100 pt-4 flex gap-3">
                <button
                  onClick={() => {
                    setAdvancedFilters({ eventTypes: [], minGuests: '', maxGuests: '', minBudget: '', maxBudget: '' });
                    setIsFilterDrawerOpen(false);
                    showToast('Advanced filters cleared', 'success');
                  }}
                  className="flex-1 py-3 bg-[#FAF9F6] hover:bg-gray-100 text-gray-500 font-bold text-xs uppercase tracking-wider rounded-xl transition-all"
                >
                  Clear All
                </button>
                <button
                  onClick={() => setIsFilterDrawerOpen(false)}
                  className="flex-1 py-3 bg-[#D85A30] hover:bg-[#c24f28] text-white font-bold text-xs uppercase tracking-wider rounded-xl shadow-lg shadow-[#D85A30]/20 transition-all"
                >
                  Apply Filters
                </button>
              </div>

            </motion.div>
          </>
        )}
      </AnimatePresence>

      {/* New Booking Request Drawer/Modal */}
      <AnimatePresence>
        {isNewBookingOpen && (
          <>
            {/* Overlay */}
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 0.4 }}
              exit={{ opacity: 0 }}
              onClick={() => setIsNewBookingOpen(false)}
              className="fixed inset-0 bg-black z-[120]"
            />

            {/* Drawer Container */}
            <motion.div
              initial={{ x: '100%' }}
              animate={{ x: 0 }}
              exit={{ x: '100%' }}
              transition={{ type: 'spring', damping: 25, stiffness: 200 }}
              className="fixed top-0 right-0 h-full w-96 bg-white shadow-2xl z-[130] p-6 flex flex-col justify-between"
            >
              <div className="flex-1 flex flex-col">
                <div className="flex justify-between items-center pb-4 border-b border-gray-50">
                  <h3 className="text-base font-bold text-brand-brown">New booking request</h3>
                  <button 
                    onClick={() => setIsNewBookingOpen(false)}
                    className="p-1.5 hover:bg-gray-50 rounded-lg text-gray-400 hover:text-brand-brown"
                  >
                    <IconX size={18} />
                  </button>
                </div>

                {/* Form Container */}
                <form onSubmit={handleCreateBooking} className="space-y-4 py-4 overflow-y-auto flex-1 no-scrollbar">
                  
                  {/* Customer Name */}
                  <div>
                    <label className="text-[10px] text-gray-400 font-bold block mb-1 uppercase tracking-wider">
                      Customer Name *
                    </label>
                    <input
                      type="text"
                      value={newBookingData.customerName}
                      onChange={(e) => setNewBookingData(prev => ({ ...prev, customerName: e.target.value }))}
                      placeholder="e.g. Ramesh Kumar"
                      className={`w-full bg-[#FAF9F6] border rounded-xl py-2 px-3 text-xs font-semibold text-[#632713] placeholder:text-gray-300 focus:outline-none focus:border-[#D85A30] ${
                        newBookingErrors.customerName ? 'border-red-400' : 'border-gray-200'
                      }`}
                    />
                    {newBookingErrors.customerName && (
                      <span className="text-[9px] text-red-500 font-bold mt-1 block">{newBookingErrors.customerName}</span>
                    )}
                  </div>

                  {/* Event Type */}
                  <div>
                    <label className="text-[10px] text-gray-400 font-bold block mb-1 uppercase tracking-wider">
                      Event Type *
                    </label>
                    <select
                      value={newBookingData.eventType}
                      onChange={(e) => setNewBookingData(prev => ({ ...prev, eventType: e.target.value }))}
                      className="w-full bg-[#FAF9F6] border border-gray-200 rounded-xl py-2 px-3 text-xs font-semibold text-[#632713] focus:outline-none focus:border-[#D85A30]"
                    >
                      <option value="Wedding">Wedding</option>
                      <option value="Corporate Event">Corporate Event</option>
                      <option value="Birthday Party">Birthday Party</option>
                      <option value="Religious Ceremony">Religious Ceremony</option>
                      <option value="Custom">Custom</option>
                    </select>
                  </div>

                  {/* Event Date */}
                  <div>
                    <label className="text-[10px] text-gray-400 font-bold block mb-1 uppercase tracking-wider">
                      Event Date *
                    </label>
                    <input
                      type="date"
                      value={newBookingData.date}
                      onChange={(e) => setNewBookingData(prev => ({ ...prev, date: e.target.value }))}
                      className={`w-full bg-[#FAF9F6] border rounded-xl py-2 px-3 text-xs font-semibold text-[#632713] focus:outline-none focus:border-[#D85A30] ${
                        newBookingErrors.date ? 'border-red-400' : 'border-gray-200'
                      }`}
                    />
                    {newBookingErrors.date && (
                      <span className="text-[9px] text-red-500 font-bold mt-1 block">{newBookingErrors.date}</span>
                    )}
                  </div>

                  {/* Location */}
                  <div>
                    <label className="text-[10px] text-gray-400 font-bold block mb-1 uppercase tracking-wider">
                      Location *
                    </label>
                    <input
                      type="text"
                      value={newBookingData.location}
                      onChange={(e) => setNewBookingData(prev => ({ ...prev, location: e.target.value }))}
                      placeholder="e.g. Hinjewadi, Pune"
                      className={`w-full bg-[#FAF9F6] border rounded-xl py-2 px-3 text-xs font-semibold text-[#632713] placeholder:text-gray-300 focus:outline-none focus:border-[#D85A30] ${
                        newBookingErrors.location ? 'border-red-400' : 'border-gray-200'
                      }`}
                    />
                    {newBookingErrors.location && (
                      <span className="text-[9px] text-red-500 font-bold mt-1 block">{newBookingErrors.location}</span>
                    )}
                  </div>

                  {/* Guest Count */}
                  <div>
                    <label className="text-[10px] text-gray-400 font-bold block mb-1 uppercase tracking-wider">
                      Guest Count *
                    </label>
                    <input
                      type="number"
                      value={newBookingData.guestCount}
                      onChange={(e) => setNewBookingData(prev => ({ ...prev, guestCount: e.target.value }))}
                      placeholder="e.g. 150"
                      className={`w-full bg-[#FAF9F6] border rounded-xl py-2 px-3 text-xs font-semibold text-[#632713] placeholder:text-gray-300 focus:outline-none focus:border-[#D85A30] ${
                        newBookingErrors.guestCount ? 'border-red-400' : 'border-gray-200'
                      }`}
                    />
                    {newBookingErrors.guestCount && (
                      <span className="text-[9px] text-red-500 font-bold mt-1 block">{newBookingErrors.guestCount}</span>
                    )}
                  </div>

                  {/* Budget */}
                  <div>
                    <label className="text-[10px] text-gray-400 font-bold block mb-1 uppercase tracking-wider">
                      Budget (₹) *
                    </label>
                    <input
                      type="number"
                      value={newBookingData.budget}
                      onChange={(e) => setNewBookingData(prev => ({ ...prev, budget: e.target.value }))}
                      placeholder="e.g. 150000"
                      className={`w-full bg-[#FAF9F6] border rounded-xl py-2 px-3 text-xs font-semibold text-[#632713] placeholder:text-gray-300 focus:outline-none focus:border-[#D85A30] ${
                        newBookingErrors.budget ? 'border-red-400' : 'border-gray-200'
                      }`}
                    />
                    {newBookingErrors.budget && (
                      <span className="text-[9px] text-red-500 font-bold mt-1 block">{newBookingErrors.budget}</span>
                    )}
                  </div>

                  {/* Message */}
                  <div>
                    <label className="text-[10px] text-gray-400 font-bold block mb-1 uppercase tracking-wider">
                      Message / Notes
                    </label>
                    <textarea
                      rows={3}
                      value={newBookingData.message}
                      onChange={(e) => setNewBookingData(prev => ({ ...prev, message: e.target.value }))}
                      placeholder="Offline agreement notes..."
                      className="w-full bg-[#FAF9F6] border border-gray-200 rounded-xl py-2 px-3 text-xs font-semibold text-[#632713] placeholder:text-gray-300 focus:outline-none focus:border-[#D85A30]"
                    />
                  </div>

                  {/* Status Selection */}
                  <div>
                    <label className="text-[10px] text-gray-400 font-bold block mb-1 uppercase tracking-wider">
                      Initial Status
                    </label>
                    <select
                      value={newBookingData.status}
                      onChange={(e) => setNewBookingData(prev => ({ ...prev, status: e.target.value }))}
                      className="w-full bg-[#FAF9F6] border border-gray-200 rounded-xl py-2 px-3 text-xs font-semibold text-[#632713] focus:outline-none focus:border-[#D85A30]"
                    >
                      <option value="pending">Pending Request</option>
                      <option value="confirmed">Confirmed</option>
                    </select>
                  </div>

                </form>
              </div>

              {/* Form Footer Action */}
              <div className="border-t border-gray-100 pt-4 flex gap-3">
                <button
                  type="button"
                  onClick={() => setIsNewBookingOpen(false)}
                  className="flex-1 py-3 bg-[#FAF9F6] hover:bg-gray-100 text-gray-500 font-bold text-xs uppercase tracking-wider rounded-xl transition-all"
                >
                  Cancel
                </button>
                <button
                  onClick={handleCreateBooking}
                  className="flex-1 py-3 bg-[#D85A30] hover:bg-[#c24f28] text-white font-bold text-xs uppercase tracking-wider rounded-xl shadow-lg shadow-[#D85A30]/20 transition-all"
                >
                  Create Booking
                </button>
              </div>

            </motion.div>
          </>
        )}
      </AnimatePresence>

    </div>
  );
}
