import React, { createContext, useContext, useState } from 'react';

const MOCK_VENDOR = {
  id: 'v-001',
  name: 'Rajesh Sharma',
  businessName: 'Royal Caterers & Events',
  email: 'rajesh@royalcaterers.com',
  phone: '+91 98765 43210',
  city: 'Pune',
  experience: 8,
  verified: true,
  avatar: 'https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?w=200&q=80',
  services: ['Caterers', 'Bulk Food Providers'],
  rating: 4.8,
  reviewsCount: 156,
  totalBookings: 342,
  completedEvents: 298,
  pendingPayouts: 45000,
  totalEarnings: 2850000,
  profileViews: 12400,
  memberSince: '2024-03-15',
  bankDetails: {
    accountNumber: '****4521',
    ifsc: 'HDFC0001234',
    upiId: 'rajesh@upi',
  },
  packages: [
    { id: 'pkg-1', name: 'Basic', price: 500, unit: 'per plate', description: 'Standard vegetarian menu with 8 items' },
    { id: 'pkg-2', name: 'Premium', price: 1200, unit: 'per plate', description: 'Premium veg/non-veg menu with 15 items + live counters' },
    { id: 'pkg-3', name: 'Custom', price: 0, unit: 'custom', description: 'Fully customizable menu for your event' },
  ],
};

const MOCK_BOOKINGS = [
  { id: 'b-001', eventType: 'Wedding', date: '2026-05-15', guestCount: 500, location: 'Kothrud, Pune', budget: '₹6,00,000', customerName: 'Priya Deshmukh', status: 'pending', message: 'Looking for a premium wedding catering with live counters.', createdAt: '2026-04-07' },
  { id: 'b-002', eventType: 'Corporate Event', date: '2026-04-28', guestCount: 150, location: 'Hinjewadi, Pune', budget: '₹1,50,000', customerName: 'TechCorp India', status: 'confirmed', message: 'Annual town hall meeting. Need lunch buffet + high tea.', createdAt: '2026-04-02' },
  { id: 'b-003', eventType: 'Birthday Party', date: '2026-04-20', guestCount: 80, location: 'Baner, Pune', budget: '₹45,000', customerName: 'Amit Kulkarni', status: 'confirmed', message: 'Kids birthday party. Need kid-friendly menu.', createdAt: '2026-04-01' },
  { id: 'b-004', eventType: 'Wedding', date: '2026-03-10', guestCount: 350, location: 'Shivajinagar, Pune', budget: '₹4,50,000', customerName: 'Sneha Patil', status: 'completed', message: 'Wedding reception catering', createdAt: '2026-02-15' },
  { id: 'b-005', eventType: 'Religious Ceremony', date: '2026-03-05', guestCount: 200, location: 'Wakad, Pune', budget: '₹1,00,000', customerName: 'Ramesh Joshi', status: 'completed', message: 'Satyanarayan Puja followed by prasad bhojan.', createdAt: '2026-02-20' },
  { id: 'b-006', eventType: 'Corporate Event', date: '2026-04-12', guestCount: 100, location: 'Viman Nagar, Pune', budget: '₹80,000', customerName: 'StartUp Labs', status: 'cancelled', message: 'Product launch lunch', createdAt: '2026-03-25' },
];

const MOCK_MESSAGES = [
  {
    id: 'm-001',
    customerName: 'Priya Deshmukh',
    customerAvatar: 'https://images.unsplash.com/photo-1494790108377-be9c29b29330?w=100&q=80',
    eventType: 'Wedding',
    lastMessage: 'Can you provide a tasting session before we finalize?',
    timestamp: '2026-05-25T17:15:00',
    unread: 2,
    messages: [
      { sender: 'customer', text: 'Hi, I am interested in your premium package for my wedding.', time: '10:00 AM' },
      { sender: 'vendor', text: 'Thank you for reaching out! I would be happy to discuss. When is your wedding date?', time: '10:05 AM' },
      { sender: 'customer', text: 'May 15, 2026. We are expecting around 500 guests.', time: '10:15 AM' },
      { sender: 'customer', text: 'Can you provide a tasting session before we finalize?', time: '10:30 AM' },
    ],
  },
  {
    id: 'm-002',
    customerName: 'TechCorp India',
    customerAvatar: 'https://images.unsplash.com/photo-1560250097-0b93528c311a?w=100&q=80',
    eventType: 'Corporate Event',
    lastMessage: 'The menu looks great. Please confirm the final count.',
    timestamp: '2026-05-24T16:45:00',
    unread: 0,
    messages: [
      { sender: 'customer', text: 'We need catering for 150 people for our annual town hall.', time: '3:00 PM' },
      { sender: 'vendor', text: 'Sure! I have shared our corporate menu options. Please check.', time: '3:30 PM' },
      { sender: 'customer', text: 'The menu looks great. Please confirm the final count.', time: '4:45 PM' },
    ],
  },
  {
    id: 'm-003',
    customerName: 'Amit Kulkarni',
    customerAvatar: 'https://images.unsplash.com/photo-1472099645785-5658abf4ff4e?w=100&q=80',
    eventType: 'Birthday Party',
    lastMessage: 'Can we add a chocolate fountain to the setup?',
    timestamp: '2026-05-25T11:20:00',
    unread: 1,
    messages: [
      { sender: 'customer', text: 'Hi! Need catering for a kids birthday.', time: '11:00 AM' },
      { sender: 'vendor', text: 'We have great kid-friendly menus! How many kids?', time: '11:10 AM' },
      { sender: 'customer', text: 'Can we add a chocolate fountain to the setup?', time: '11:20 AM' },
    ],
  },
  {
    id: 'm-004',
    customerName: 'Sneha Patil',
    customerAvatar: 'https://images.unsplash.com/photo-1544005313-94ddf0286df2?w=100&q=80',
    eventType: 'Wedding',
    lastMessage: 'Thank you for making our reception dinner absolutely perfect!',
    timestamp: '2026-05-11T12:00:00',
    unread: 0,
    messages: [
      { sender: 'customer', text: 'Hi Rajesh, everything is ready for tomorrow?', time: '5:00 PM' },
      { sender: 'vendor', text: 'Yes, Sneha! Our team will arrive at the Shivajinagar venue by 3 PM to set up. All food preparations are on track.', time: '5:15 PM' },
      { sender: 'customer', text: 'Perfect. Looking forward to the great food!', time: '5:30 PM' },
      { sender: 'customer', text: 'Thank you for making our reception dinner absolutely perfect!', time: '12:00 PM' }
    ]
  }
];

const MOCK_MONTHLY_DATA = [
  { month: 'Oct', bookings: 8, revenue: 180000, views: 850 },
  { month: 'Nov', bookings: 12, revenue: 320000, views: 1100 },
  { month: 'Dec', bookings: 18, revenue: 520000, views: 1800 },
  { month: 'Jan', bookings: 15, revenue: 410000, views: 1450 },
  { month: 'Feb', bookings: 22, revenue: 680000, views: 2200 },
  { month: 'Mar', bookings: 28, revenue: 740000, views: 2800 },
];

const VendorContext = createContext(null);

export function VendorProvider({ children }) {
  const [isLoggedIn, setIsLoggedIn] = useState(() => {
    return !!localStorage.getItem('token');
  });
  
  const [vendor, setVendor] = useState(() => {
    const savedUser = localStorage.getItem('user');
    return savedUser ? JSON.parse(savedUser) : null;
  });

  const [bookings, setBookings] = useState(MOCK_BOOKINGS);
  const [messages, setMessages] = useState(MOCK_MESSAGES);
  const [monthlyData] = useState(MOCK_MONTHLY_DATA);

  const login = (userData) => {
    setIsLoggedIn(true);
    const data = userData || MOCK_VENDOR;
    setVendor(data);
    localStorage.setItem('user', JSON.stringify(data));
  };

  const logout = () => {
    setIsLoggedIn(false);
    setVendor(null);
    localStorage.removeItem('token');
    localStorage.removeItem('user');
  };

  const updateBookingStatus = (bookingId, newStatus) => {
    setBookings(prev => prev.map(b => b.id === bookingId ? { ...b, status: newStatus } : b));
  };

  const updateVendorProfile = (newData) => {
    setVendor(prev => {
      const updated = { ...prev, ...newData };
      localStorage.setItem('user', JSON.stringify(updated));
      return updated;
    });
  };

  return (
    <VendorContext.Provider value={{
      isLoggedIn, vendor, bookings, messages, monthlyData,
      login, logout, updateBookingStatus, setVendor, updateVendorProfile,
      setMessages, setBookings
    }}>
      {children}
    </VendorContext.Provider>
  );
}

export function useVendor() {
  const ctx = useContext(VendorContext);
  if (!ctx) throw new Error('useVendor must be used within VendorProvider');
  return ctx;
}
