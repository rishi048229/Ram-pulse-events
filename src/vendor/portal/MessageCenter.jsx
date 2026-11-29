import React, { useState, useEffect, useRef } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { 
  Search, Phone, Video, Info, Send, Paperclip, Image as ImageIcon, Smile, Clock, Check,
  MoreVertical, ChevronLeft, MapPin, Calendar, Star, User, MessageSquare, FileText, Download,
  MoreHorizontal, AlertCircle, Sliders, Edit, X, Printer, CheckCheck, Trash2,
  ChevronRight, CalendarDays, DollarSign, Users, Award, FileSpreadsheet, Layers, Archive, CheckCircle
} from 'lucide-react';
import { useVendor } from '../VendorContext';
import api from '../../utils/api';

// --- CUSTOM DETERMINISTIC AVATAR SYSTEM ---
const getAvatarStyles = (name) => {
  const styles = [
    { bg: 'bg-[#FFF0E6]', text: 'text-[#D85A30]', border: 'border-[#FFD5CC]' }, // Coral-orange
    { bg: 'bg-[#E5F3FF]', text: 'text-[#0066CC]', border: 'border-[#C2E0FF]' }, // Blue
    { bg: 'bg-[#E6F4EA]', text: 'text-[#137333]', border: 'border-[#CEEAD6]' }, // Teal-green
    { bg: 'bg-[#F2E8FF]', text: 'text-[#7F00FF]', border: 'border-[#E2C7FF]' }, // Purple
  ];
  let hash = 0;
  for (let i = 0; i < name.length; i++) {
    hash = name.charCodeAt(i) + ((hash << 5) - hash);
  }
  const index = Math.abs(hash) % styles.length;
  return styles[index];
};

const getInitials = (name) => {
  if (!name) return '??';
  const parts = name.split(' ');
  if (parts.length >= 2) {
    return (parts[0][0] + parts[1][0]).toUpperCase();
  }
  return name.slice(0, 2).toUpperCase();
};

// --- DYNAMIC RELATIVE TIMESTAMPS ---
const getRelativeTimeString = (isoString) => {
  if (!isoString) return '10m ago';
  const date = new Date(isoString);
  const now = new Date();
  const diffMs = now - date;
  const diffMins = Math.floor(diffMs / 60000);
  const diffHours = Math.floor(diffMs / 3600000);
  const diffDays = Math.floor(diffMs / 86400000);

  if (diffMins < 1) return 'Just now';
  if (diffMins < 60) return `${diffMins}m ago`;
  if (diffHours < 24) return `${diffHours}h ago`;
  if (diffDays === 1) return 'Yesterday';
  return date.toLocaleDateString([], { month: 'short', day: 'numeric' });
};

// --- MOCK FINANCIAL INFORMATION PER CUSTOMER ---
const MOCK_FINANCIALS = {
  'Priya Deshmukh': {
    packageName: 'Premium Wedding Feast Package',
    totalAmount: 600000,
    advancePaid: 150000,
    balanceDue: 450000,
    isPaid: false
  },
  'TechCorp India': {
    packageName: 'Corporate Gala Buffet & Tea Combo',
    totalAmount: 150000,
    advancePaid: 150000,
    balanceDue: 0,
    isPaid: true
  },
  'Amit Kulkarni': {
    packageName: 'Kids Birthday Special Menu + Live Station',
    totalAmount: 45000,
    advancePaid: 15000,
    balanceDue: 30000,
    isPaid: false
  },
  'Sneha Patil': {
    packageName: 'Royal Reception Dinner Layout',
    totalAmount: 450000,
    advancePaid: 450000,
    balanceDue: 0,
    isPaid: true
  }
};

// --- REALISTIC MOCK SHARED ASSETS ---
const INITIAL_SHARED_ASSETS = {
  'Priya Deshmukh': [
    { name: 'Wedding_Menu_Proposal_v2.pdf', size: '2.4 MB', type: 'pdf' },
    { name: 'Kothrud_Banquet_Hall_Layout.jpg', size: '4.8 MB', type: 'image' },
  ],
  'TechCorp India': [
    { name: 'Corporate_Catering_Agreement.pdf', size: '1.2 MB', type: 'pdf' },
    { name: 'Lunch_Buffet_Timeline.xlsx', size: '340 KB', type: 'spreadsheet' },
  ],
  'Amit Kulkarni': [
    { name: 'Kids_Theme_Cupcake_Designs.jpg', size: '1.8 MB', type: 'image' },
  ],
  'Sneha Patil': [
    { name: 'Receipt_Advance_Payment_Patil.pdf', size: '540 KB', type: 'pdf' },
    { name: 'Final_Guest_List_Shivajinagar.xlsx', size: '120 KB', type: 'spreadsheet' },
  ]
};

// --- HIGH FIDELITY DYNAMIC INVOICE ITEMS ---
const INVOICE_ITEMS_MAP = {
  'Priya Deshmukh': [
    { desc: 'Premium Wedding Buffet Menu (500 guests)', qty: 500, rate: 1000, amt: 500000 },
    { desc: 'Live Catering Counters (Mocktail, Chaat, Pasta)', qty: 1, rate: 60000, amt: 60000 },
    { desc: 'VVIP Service Staff & Premium Crockery Setup', qty: 1, rate: 40000, amt: 40000 },
  ],
  'TechCorp India': [
    { desc: 'Executive Corporate Lunch Buffet (150 guests)', qty: 150, rate: 800, amt: 120000 },
    { desc: 'Premium High Tea (Cookies, Snacks, Beverages)', qty: 150, rate: 133.33, amt: 20000 },
    { desc: 'Logistics, Setup, & Service Crew Charge', qty: 1, rate: 10000, amt: 10000 },
  ],
  'Amit Kulkarni': [
    { desc: 'Kids Special Buffet (Mac & Cheese, Fries, Sliders)', qty: 80, rate: 450, amt: 36000 },
    { desc: 'Interactive Chocolate Fountain with Dips & Candies', qty: 1, rate: 9000, amt: 9000 },
  ],
  'Sneha Patil': [
    { desc: 'Grand Reception Buffet Feast (350 guests)', qty: 350, rate: 1100, amt: 385000 },
    { desc: 'Artisanal Dessert Bar & Ice Carving Counter', qty: 1, rate: 45000, amt: 45000 },
    { desc: 'Elite Catering Staff & Premium Setup Charges', qty: 1, rate: 20000, amt: 20000 },
  ],
};

// --- ONLINE STATUSES DETERMINED MOCK ---
const MOCK_ONLINE_STATUS = {
  'Priya Deshmukh': { online: true, text: 'Online' },
  'TechCorp India': { online: true, text: 'Online' },
  'Amit Kulkarni': { online: false, text: 'Away' },
  'Sneha Patil': { online: false, text: 'Offline' }
};

export default function MessageCenter() {
  const { messages, setMessages, bookings, updateBookingStatus, vendor, loadMessageThread } = useVendor();
  const [selectedChatId, setSelectedChatId] = useState(messages[0]?.id || null);
  const [searchQuery, setSearchQuery] = useState('');
  const [filterTab, setFilterTab] = useState('all'); // 'all' | 'unread' | 'booked' | 'archived'
  const [newMessage, setNewMessage] = useState('');
  
  // Archiving States (kept locally to avoid context pollution)
  const [archivedChatIds, setArchivedChatIds] = useState([]);
  
  // Interactivity Menus
  const [showAttachMenu, setShowAttachMenu] = useState(false);
  const [showTemplatesMenu, setShowTemplatesMenu] = useState(false);
  const [showInvoiceModal, setShowInvoiceModal] = useState(false);
  
  // Reference for Auto Scroll to Bottom
  const threadEndRef = useRef(null);

  // Auto Scroll whenever chat changes or new messages arrive
  const scrollToBottom = () => {
    threadEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  };

  useEffect(() => {
    scrollToBottom();
  }, [selectedChatId, messages]);

  // Make sure we select the first chat if selected one gets filtered out or is null
  useEffect(() => {
    if (!selectedChatId && messages.length > 0) {
      setSelectedChatId(messages[0].id);
    }
  }, [messages, selectedChatId]);

  // Handlers
  const handleSelectChat = async (chatId) => {
    setSelectedChatId(chatId);
    setMessages((prev) => prev.map((c) => (c.id === chatId ? { ...c, unread: 0 } : c)));
    if (vendor?.id) {
      await loadMessageThread(chatId, vendor.userId || vendor.id);
    }
  };

  const handleSendMessage = async (text = '', attachment = null) => {
    const chatMsg = text || newMessage;
    if (!chatMsg.trim() && !attachment) return;

    const selectedChatForSend = messages.find((m) => m.id === selectedChatId);
    const receiverId = selectedChatForSend?.partnerUserId || selectedChatId;
    if (!receiverId) return;

    const linkedBooking = bookings.find(
      (b) => b.customerName === selectedChatForSend?.customerName
    );

    const timestampIso = new Date().toISOString();
    const formattedTime = new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });

    const newMsgObj = {
      sender: 'vendor',
      text: chatMsg,
      time: formattedTime,
      ...(attachment ? { attachment } : {}),
    };

    setMessages((prev) =>
      prev.map((c) => {
        if (c.id === selectedChatId) {
          return {
            ...c,
            lastMessage: attachment ? `Sent an attachment: ${attachment.name}` : chatMsg,
            timestamp: timestampIso,
            messages: [...(c.messages || []), newMsgObj],
          };
        }
        return c;
      })
    );

    setNewMessage('');
    setShowTemplatesMenu(false);
    setShowAttachMenu(false);

    try {
      await api.post('/messages', {
        receiver_id: receiverId,
        message_text: chatMsg,
        booking_id: linkedBooking?.id || null,
      });
    } catch (err) {
      console.error('Failed to send message:', err);
    }
  };

  const toggleArchiveChat = (chatId) => {
    if (archivedChatIds.includes(chatId)) {
      setArchivedChatIds((prev) => prev.filter((id) => id !== chatId));
    } else {
      setArchivedChatIds((prev) => [...prev, chatId]);
      if (selectedChatId === chatId) {
        const remaining = messages.filter(
          (m) => m.id !== chatId && !archivedChatIds.includes(m.id)
        );
        if (remaining.length > 0) {
          setSelectedChatId(remaining[0].id);
        } else {
          setSelectedChatId(null);
        }
      }
    }
  };

  // Find active items
  const selectedChat = messages.find(m => m.id === selectedChatId) || messages[0];
  const relatedBooking = bookings.find(b => b.customerName === selectedChat?.customerName);
  const financials = relatedBooking
    ? {
        packageName: `${relatedBooking.eventType} Package`,
        totalAmount: relatedBooking.budgetRaw || 0,
        advancePaid: relatedBooking.status === 'completed' ? relatedBooking.budgetRaw || 0 : 0,
        balanceDue:
          relatedBooking.status === 'completed'
            ? 0
            : relatedBooking.budgetRaw || 0,
        isPaid: relatedBooking.status === 'completed',
      }
    : {
        packageName: 'Standard Custom Package',
        totalAmount: 0,
        advancePaid: 0,
        balanceDue: 0,
        isPaid: false,
      };

  // Get shared assets
  const sharedAssets = (() => {
    if (!selectedChat) return [];
    const initial = INITIAL_SHARED_ASSETS[selectedChat.customerName] || [];
    const messageAttachments = [];
    selectedChat?.messages?.forEach(msg => {
      if (msg.attachment) {
        messageAttachments.push(msg.attachment);
      }
    });
    return [...initial, ...messageAttachments];
  })();

  // Filter conversations
  const filteredConversations = messages.filter(chat => {
    const isArchived = archivedChatIds.includes(chat.id);
    const searchMatch = chat.customerName.toLowerCase().includes(searchQuery.toLowerCase()) ||
                        chat.eventType.toLowerCase().includes(searchQuery.toLowerCase());
    
    // Tab filters
    if (filterTab === 'archived') {
      return isArchived && searchMatch;
    }
    if (isArchived) {
      return false; // Hide archived from other lists
    }
    
    if (filterTab === 'unread') {
      return chat.unread > 0 && searchMatch;
    }
    if (filterTab === 'booked') {
      const b = bookings.find(book => book.customerName === chat.customerName);
      return b?.status === 'confirmed' && searchMatch;
    }
    
    return searchMatch; // 'all' tab
  });

  // Calculate unread total count for badge
  const unreadCountTotal = messages.filter(c => c.unread > 0 && !archivedChatIds.includes(c.id)).length;

  // Mock Toolbar options
  const messageTemplates = [
    { label: 'Tasting Invitation', text: 'Hi! We would love to host a food tasting session for you. Let us know which weekend works best.' },
    { label: 'Menu Finalization', text: 'Dear Client, please review the finalized menu layout and let us know if you require any adjustments before we lock it.' },
    { label: 'Invoice Follow-up', text: 'Hello! I have sent over the invoice for the upcoming milestone. Please let us know once the transfer is done.' },
    { label: 'Booking Confirmed Reply', text: 'We are absolutely thrilled to host your event! The booking is now officially confirmed, and our team is fully assigned.' },
  ];

  const attachableMockFiles = [
    { name: 'Infiesta_Vendor_Estimate.pdf', size: '1.4 MB', type: 'pdf' },
    { name: 'Banquet_Decor_Moodboard.jpg', size: '3.6 MB', type: 'image' },
    { name: 'Catering_Live_Stations_Crockery.xlsx', size: '220 KB', type: 'spreadsheet' },
  ];

  return (
    <div className="h-[calc(100vh-7.5rem)] min-h-[550px] min-w-[900px] flex bg-white rounded-2xl border border-gray-200/60 shadow-sm overflow-hidden text-slate-800">
      
      {/* ========================================================= */}
      {/* COLUMN 1: CONVERSATION SIDEBAR (LEFT)                     */}
      {/* ========================================================= */}
      <div className="w-[300px] shrink-0 border-r border-slate-100 flex flex-col bg-[#FAFAFA]/70">
        
        {/* Header with Title and composing actions */}
        <div className="p-4 border-b border-slate-100 bg-white">
          <div className="flex justify-between items-center mb-3">
            <h2 className="text-lg font-bold text-slate-900 tracking-tight flex items-center gap-2">
              Messages
            </h2>
            <div className="flex items-center gap-1.5">
              <button 
                title="Filter Settings"
                className="p-1.5 hover:bg-slate-50 text-slate-400 hover:text-slate-600 rounded-lg transition-colors border border-transparent hover:border-slate-100"
              >
                <Sliders size={15} />
              </button>
              <button 
                title="Compose Message"
                className="p-1.5 hover:bg-slate-50 text-slate-400 hover:text-slate-600 rounded-lg transition-colors border border-transparent hover:border-slate-100"
              >
                <Edit size={15} />
              </button>
            </div>
          </div>

          {/* Search conversations */}
          <div className="relative">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" size={14} />
            <input 
              type="text" 
              placeholder="Search conversations..."
              className="w-full bg-slate-50 border border-slate-200/70 rounded-xl py-2 pl-9 pr-4 text-xs text-slate-700 placeholder:text-slate-400 focus:outline-none focus:border-[#D85A30] focus:bg-white transition-all shadow-inner-sm"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
            />
            {searchQuery && (
              <button 
                onClick={() => setSearchQuery('')}
                className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-600"
              >
                <X size={12} />
              </button>
            )}
          </div>
        </div>

        {/* Filter Tabs */}
        <div className="px-3 py-2 border-b border-slate-100 bg-white/50 flex items-center justify-between gap-1 overflow-x-auto no-scrollbar">
          {[
            { id: 'all', label: 'All' },
            { id: 'unread', label: 'Unread', badge: unreadCountTotal },
            { id: 'booked', label: 'Booked' },
            { id: 'archived', label: 'Archived' },
          ].map(tab => (
            <button
              key={tab.id}
              onClick={() => setFilterTab(tab.id)}
              className={`relative px-2.5 py-1.5 rounded-lg text-[11px] font-semibold uppercase tracking-wider transition-all flex items-center gap-1 shrink-0 ${
                filterTab === tab.id 
                  ? 'bg-[#D85A30]/5 text-[#D85A30]' 
                  : 'text-slate-500 hover:text-slate-800 hover:bg-slate-100/60'
              }`}
            >
              {tab.label}
              {tab.badge > 0 && (
                <span className="w-4 h-4 rounded-full bg-[#D85A30] text-white text-[9px] font-bold flex items-center justify-center animate-pulse">
                  {tab.badge}
                </span>
              )}
            </button>
          ))}
        </div>

        {/* Scrollable Conversation list */}
        <div className="flex-1 overflow-y-auto p-2.5 space-y-1 no-scrollbar">
          {filteredConversations.length > 0 ? (
            filteredConversations.map((chat) => {
              const isActive = selectedChatId === chat.id;
              const av = getAvatarStyles(chat.customerName);
              const initials = getInitials(chat.customerName);
              const b = bookings.find(book => book.customerName === chat.customerName);
              
              return (
                <button
                  key={chat.id}
                  onClick={() => handleSelectChat(chat.id)}
                  className={`w-full p-3 rounded-xl flex gap-3 transition-all text-left relative border border-transparent ${
                    isActive 
                      ? 'bg-white shadow-sm border-slate-100 border-l-[3.5px] border-l-[#D85A30]' 
                      : 'hover:bg-slate-100/50'
                  }`}
                >
                  {/* Initials-based avatar with deterministic colors */}
                  <div className="relative shrink-0">
                    <div className={`w-10 h-10 rounded-full flex items-center justify-center text-xs font-black border ${av.bg} ${av.text} ${av.border} shadow-sm transition-transform duration-300 group-hover:scale-105`}>
                      {initials}
                    </div>
                    {/* Online status indicator dots */}
                    <div className={`absolute -bottom-0.5 -right-0.5 w-3 h-3 rounded-full border-2 border-white ${
                      MOCK_ONLINE_STATUS[chat.customerName]?.online ? 'bg-emerald-500' : 'bg-slate-300'
                    }`} />
                  </div>

                  {/* Metadata and Content */}
                  <div className="flex-1 min-w-0 flex flex-col justify-between">
                    <div className="flex justify-between items-start mb-0.5">
                      <span className="text-[13px] font-semibold text-slate-800 truncate leading-snug">
                        {chat.customerName}
                      </span>
                      <span className="text-[10px] text-slate-400 font-medium shrink-0 pt-0.5">
                        {getRelativeTimeString(chat.timestamp)}
                      </span>
                    </div>

                    {/* Preview message */}
                    <p className={`text-[11px] truncate leading-normal mb-1.5 ${
                      chat.unread > 0 ? 'text-slate-900 font-bold' : 'text-slate-500 font-medium'
                    }`}>
                      {chat.lastMessage}
                    </p>

                    {/* Event Pill tag */}
                    <div className="flex items-center justify-between">
                      <span className="inline-flex items-center px-1.5 py-0.5 rounded bg-slate-100 text-slate-600 text-[9px] font-bold uppercase tracking-wider">
                        {chat.eventType} · {b ? new Date(b.date).toLocaleDateString([], {month: 'short', day: 'numeric'}) : 'Jun 14'}
                      </span>
                      
                      {/* Item badges */}
                      {chat.unread > 0 && (
                        <div className="w-4 h-4 bg-[#D85A30] rounded-full flex items-center justify-center text-[9px] font-black text-white shadow-sm shrink-0">
                          {chat.unread}
                        </div>
                      )}
                    </div>
                  </div>
                </button>
              );
            })
          ) : (
            <div className="text-center py-12 px-4">
              <MessageSquare className="mx-auto text-slate-300 mb-2" size={28} />
              <p className="text-[11px] text-slate-400 font-semibold uppercase tracking-wider">
                No chats found
              </p>
            </div>
          )}
        </div>
      </div>

      {/* ========================================================= */}
      {/* COLUMN 2: CHAT AREA (CENTER)                              */}
      {/* ========================================================= */}
      <div className="flex-1 flex flex-col min-w-0 bg-white">
        {selectedChat ? (
          <>
            {/* --- CHAT HEADER --- */}
            <div className="px-6 py-4 border-b border-slate-100 flex justify-between items-center bg-white shadow-sm z-10">
              <div className="flex items-center gap-3">
                {/* Customer initials circle */}
                <div className="relative">
                  <div className={`w-11 h-11 rounded-full flex items-center justify-center text-sm font-black border ${
                    getAvatarStyles(selectedChat.customerName).bg
                  } ${getAvatarStyles(selectedChat.customerName).text} ${
                    getAvatarStyles(selectedChat.customerName).border
                  }`}>
                    {getInitials(selectedChat.customerName)}
                  </div>
                  <div className={`absolute -bottom-0.5 -right-0.5 w-3.5 h-3.5 rounded-full border-2 border-white ${
                    MOCK_ONLINE_STATUS[selectedChat.customerName]?.online ? 'bg-emerald-500' : 'bg-slate-300'
                  }`} />
                </div>

                {/* Subtitle details */}
                <div className="min-w-0">
                  <h3 className="text-sm font-bold text-slate-900 leading-snug">
                    {selectedChat.customerName}
                  </h3>
                  <div className="flex items-center gap-1.5 text-[10px] text-slate-400">
                    <span className="font-semibold text-emerald-500 uppercase tracking-widest text-[8px] flex items-center gap-1">
                      ● {MOCK_ONLINE_STATUS[selectedChat.customerName]?.text}
                    </span>
                    <span>•</span>
                    <span className="truncate">
                      {selectedChat.eventType} on {relatedBooking ? new Date(relatedBooking.date).toLocaleDateString([], {month: 'short', day: 'numeric', year: 'numeric'}) : 'May 15, 2026'}
                    </span>
                  </div>
                </div>
              </div>
              
              {/* Header CTAs */}
              <div className="flex items-center gap-1.5 shrink-0">
                <button 
                  onClick={() => alert(`Direct call line enabled: ${selectedChat.customerName}'s masked phone number is +91 98765 00XXX`)}
                  className="p-2 bg-slate-50 text-slate-500 hover:text-[#D85A30] hover:bg-[#D85A30]/5 rounded-xl transition-all border border-slate-200/50 flex items-center justify-center"
                  title="Voice Call"
                >
                  <Phone size={15} />
                </button>
                
                <button 
                  onClick={() => setShowInvoiceModal(true)}
                  className="px-3 py-2 bg-slate-50 text-slate-600 hover:text-[#D85A30] hover:bg-[#D85A30]/5 rounded-xl border border-slate-200/50 text-[11px] font-bold uppercase tracking-wider transition-all"
                  title="Create invoice proposal"
                >
                  Send Invoice
                </button>

                {relatedBooking && relatedBooking.status === 'pending' ? (
                  <button 
                    onClick={() => {
                      updateBookingStatus(relatedBooking.id, 'confirmed');
                      handleSendMessage(`🎉 Let's coordinate this event! Booking has been officially accepted and confirmed.`);
                    }}
                    className="px-3.5 py-2 bg-[#D85A30] text-white hover:bg-[#c24e28] rounded-xl text-[11px] font-black uppercase tracking-wider transition-all shadow-md shadow-[#D85A30]/25"
                  >
                    Confirm Booking
                  </button>
                ) : (
                  <div className="px-3 py-2 bg-emerald-50 text-emerald-700 rounded-xl text-[10px] font-black uppercase tracking-widest border border-emerald-100 flex items-center gap-1">
                    <CheckCircle size={12} /> Confirmed
                  </div>
                )}
              </div>
            </div>

            {/* --- MESSAGES LOG AREA --- */}
            <div className="flex-1 overflow-y-auto p-5 space-y-4 bg-slate-50/50 no-scrollbar">
              
              {/* Date Divider */}
              <div className="flex justify-center mb-6">
                <span className="bg-white px-3 py-1 rounded-full border border-slate-200/40 text-[9px] font-bold text-slate-400 uppercase tracking-widest shadow-inner-sm">
                  Today, {new Date().toLocaleDateString([], { month: 'long', day: 'numeric' })}
                </span>
              </div>

              {/* Message bubbles list */}
              <div className="flex flex-col gap-3">
                {(selectedChat?.messages || []).map((msg, i) => {
                  const isVendor = msg.sender === 'vendor';
                  const customerInitials = getInitials(selectedChat.customerName);
                  const av = getAvatarStyles(selectedChat.customerName);

                  return (
                    <div 
                      key={i}
                      className={`flex gap-2.5 max-w-[80%] ${isVendor ? 'self-end flex-row-reverse' : 'self-start'}`}
                    >
                      {/* Small avatar for customer messages */}
                      {!isVendor && (
                        <div className={`w-7 h-7 rounded-full flex items-center justify-center text-[9px] font-black border ${av.bg} ${av.text} ${av.border} shrink-0 mt-0.5`}>
                          {customerInitials}
                        </div>
                      )}

                      {/* Vendor avatar for sent messages */}
                      {isVendor && (
                        <div className="w-7 h-7 bg-slate-900 text-white rounded-full flex items-center justify-center text-[9px] font-black shrink-0 mt-0.5">
                          RC
                        </div>
                      )}

                      <div className="flex flex-col gap-1">
                        <div className={`p-3 rounded-2xl relative shadow-sm text-[13px] ${
                          isVendor 
                            ? 'bg-[#D85A30] text-white rounded-tr-none font-medium' 
                            : 'bg-white border border-slate-200/60 text-slate-800 rounded-tl-none font-medium'
                        }`}>
                          <p className="leading-relaxed whitespace-pre-wrap">{msg.text}</p>
                          
                          {/* File Attachment Card Rendering */}
                          {msg.attachment && (
                            <div className={`mt-2 p-2.5 rounded-xl border flex items-center gap-2.5 transition-all text-left ${
                              isVendor 
                                ? 'bg-white/10 border-white/20 hover:bg-white/15' 
                                : 'bg-slate-50 border-slate-200 hover:border-slate-300'
                            }`}>
                              <div className={`w-8 h-8 rounded-lg flex items-center justify-center shrink-0 ${
                                isVendor ? 'bg-white/10 text-white' : 'bg-[#D85A30]/10 text-[#D85A30]'
                              }`}>
                                <FileText size={16} />
                              </div>
                              <div className="min-w-0 flex-1">
                                <p className={`text-[11px] font-bold truncate leading-tight ${isVendor ? 'text-white' : 'text-slate-800'}`}>
                                  {msg.attachment.name}
                                </p>
                                <span className={`text-[9px] ${isVendor ? 'text-white/60' : 'text-slate-400'} font-medium`}>
                                  {msg.attachment.size}
                                </span>
                              </div>
                              <button 
                                onClick={() => alert(`Downloading attachment: ${msg.attachment.name}`)}
                                className={`p-1.5 rounded hover:bg-black/5 ${isVendor ? 'text-white' : 'text-[#D85A30]'}`}
                                title="Download"
                              >
                                <Download size={12} />
                              </button>
                            </div>
                          )}
                        </div>

                        {/* Timestamp + Read Receipts */}
                        <div className={`flex items-center gap-1.5 ${isVendor ? 'justify-end text-slate-400' : 'text-slate-400'} text-[9px] font-medium mt-0.5`}>
                          <span>{msg.time}</span>
                          {isVendor && <CheckCheck size={11} className="text-[#D85A30] shrink-0" />}
                        </div>
                      </div>
                    </div>
                  );
                })}
                <div ref={threadEndRef} />
              </div>
            </div>

            {/* --- BOTTOM INPUT TOOLBAR AREA --- */}
            <div className="p-3 bg-white border-t border-slate-100 flex flex-col gap-2 relative">
              
              {/* Menu Overlays (Floating Menus) */}
              <AnimatePresence>
                {/* Templates menu overlay */}
                {showTemplatesMenu && (
                  <motion.div 
                    initial={{ opacity: 0, y: 15 }}
                    animate={{ opacity: 1, y: 0 }}
                    exit={{ opacity: 0, y: 15 }}
                    className="absolute bottom-16 left-3 bg-white border border-slate-200 rounded-xl p-3 shadow-xl w-72 z-20 flex flex-col gap-1.5"
                  >
                    <div className="flex justify-between items-center pb-2 border-b border-slate-100">
                      <span className="text-[10px] font-bold text-slate-400 uppercase tracking-widest">
                        Quick Reply Templates
                      </span>
                      <button onClick={() => setShowTemplatesMenu(false)} className="text-slate-400 hover:text-slate-600">
                        <X size={12} />
                      </button>
                    </div>
                    {messageTemplates.map((tpl, idx) => (
                      <button
                        key={idx}
                        onClick={() => handleSendMessage(tpl.text)}
                        className="w-full p-2 hover:bg-slate-50 text-left rounded-lg text-xs border border-transparent hover:border-slate-100 transition-all text-slate-700 flex flex-col gap-0.5"
                      >
                        <span className="font-bold text-[#D85A30] text-[10px] uppercase tracking-wider">{tpl.label}</span>
                        <p className="truncate text-slate-500 text-[11px] font-medium">{tpl.text}</p>
                      </button>
                    ))}
                  </motion.div>
                )}

                {/* Attach File menu overlay */}
                {showAttachMenu && (
                  <motion.div 
                    initial={{ opacity: 0, y: 15 }}
                    animate={{ opacity: 1, y: 0 }}
                    exit={{ opacity: 0, y: 15 }}
                    className="absolute bottom-16 left-3 bg-white border border-slate-200 rounded-xl p-2 shadow-xl w-60 z-20 flex flex-col gap-1"
                  >
                    <div className="flex justify-between items-center p-1 border-b border-slate-100 mb-1">
                      <span className="text-[10px] font-bold text-slate-400 uppercase tracking-widest">
                        Mock Attachments
                      </span>
                      <button onClick={() => setShowAttachMenu(false)} className="text-slate-400 hover:text-slate-600">
                        <X size={12} />
                      </button>
                    </div>
                    {attachableMockFiles.map((file, idx) => (
                      <button
                        key={idx}
                        onClick={() => handleSendMessage(`I've attached: ${file.name}`, file)}
                        className="w-full p-2 hover:bg-slate-50 text-left rounded-lg text-xs transition-all text-slate-700 flex items-center gap-2 border border-transparent hover:border-slate-100"
                      >
                        <FileText size={14} className="text-[#D85A30]" />
                        <div className="min-w-0 flex-1 text-[11px]">
                          <p className="truncate font-bold text-slate-800">{file.name}</p>
                          <span className="text-[9px] text-slate-400">{file.size}</span>
                        </div>
                      </button>
                    ))}
                  </motion.div>
                )}
              </AnimatePresence>

              {/* Row 1: Actions Toolbar bar */}
              <div className="flex items-center justify-between px-2.5">
                <div className="flex items-center gap-1 bg-slate-50 p-0.5 rounded-lg border border-slate-200/50">
                  <button 
                    onClick={() => { setShowAttachMenu(!showAttachMenu); setShowTemplatesMenu(false); }}
                    className={`p-1.5 rounded-md transition-colors flex items-center gap-1 text-[10px] font-bold uppercase tracking-wider ${
                      showAttachMenu ? 'bg-white text-[#D85A30] shadow-sm' : 'text-slate-500 hover:text-[#D85A30]'
                    }`}
                    title="Attach Mock File"
                  >
                    <Paperclip size={13} />
                    <span>Attach</span>
                  </button>
                  <button 
                    onClick={() => {
                      const mockPhoto = { name: 'Decor_Setup_Draft.jpg', size: '2.8 MB', type: 'image' };
                      handleSendMessage(`Here is a mock photo of our decor layouts.`, mockPhoto);
                    }}
                    className="p-1.5 rounded-md text-slate-500 hover:text-[#D85A30] transition-colors flex items-center gap-1 text-[10px] font-bold uppercase tracking-wider"
                    title="Send Photo"
                  >
                    <ImageIcon size={13} />
                    <span>Photo</span>
                  </button>
                  <button 
                    onClick={() => {
                      const quoteTxt = `Here is our detailed catering cost breakdown:\n- Buffet Dinner (x500 plates): ₹5,00,000\n- Live Pasta Station: ₹60,000\n- Premium Service staff: ₹40,000\n\nTotal Estimated: ₹6,00,000 (Incl. of Logistics)`;
                      handleSendMessage(quoteTxt);
                    }}
                    className="p-1.5 rounded-md text-slate-500 hover:text-[#D85A30] transition-colors flex items-center gap-1 text-[10px] font-bold uppercase tracking-wider"
                    title="Insert Cost Estimate"
                  >
                    <DollarSign size={13} />
                    <span>Quote</span>
                  </button>
                  <button 
                    onClick={() => { setShowTemplatesMenu(!showTemplatesMenu); setShowAttachMenu(false); }}
                    className={`p-1.5 rounded-md transition-colors flex items-center gap-1 text-[10px] font-bold uppercase tracking-wider ${
                      showTemplatesMenu ? 'bg-white text-[#D85A30] shadow-sm' : 'text-slate-500 hover:text-[#D85A30]'
                    }`}
                    title="Canned replies"
                  >
                    <Layers size={13} />
                    <span>Templates</span>
                  </button>
                </div>

                <button 
                  onClick={() => alert('Message scheduled! Infiesta will deliver this message to the customer in 2 hours.')}
                  className="px-2 py-1 hover:bg-slate-100 text-slate-400 hover:text-[#D85A30] rounded-lg transition-colors flex items-center gap-1.5 text-[10px] font-bold uppercase tracking-wider"
                  title="Schedule Message delivery"
                >
                  <Clock size={13} />
                  <span>Schedule</span>
                </button>
              </div>

              {/* Row 2: Input box and Send Button */}
              <div className="bg-slate-50/50 p-2.5 rounded-xl border border-slate-200/60 flex items-center gap-2 shadow-inner-sm focus-within:bg-white focus-within:border-[#D85A30] focus-within:shadow-md transition-all">
                <input 
                  type="text" 
                  placeholder="Type a message..."
                  className="flex-1 bg-transparent border-none py-1 px-1.5 text-slate-800 text-xs font-semibold placeholder:text-slate-400 focus:outline-none"
                  value={newMessage}
                  onChange={(e) => setNewMessage(e.target.value)}
                  onKeyDown={(e) => {
                    if (e.key === 'Enter') {
                      e.preventDefault();
                      handleSendMessage();
                    }
                  }}
                />
                <div className="flex items-center gap-1 shrink-0">
                  <button 
                    onClick={() => setNewMessage(prev => prev + ' 😊')}
                    className="p-1.5 text-slate-400 hover:text-slate-600 transition-colors"
                    title="Insert emoji"
                  >
                    <Smile size={16} />
                  </button>
                  <button 
                    onClick={() => handleSendMessage()}
                    className="p-2 bg-[#D85A30] hover:bg-[#c24e28] text-white rounded-lg transition-all shadow-sm flex items-center justify-center hover:scale-[1.03] active:scale-[0.98]"
                  >
                    <Send size={14} />
                  </button>
                </div>
              </div>
            </div>
          </>
        ) : (
          <div className="flex-1 flex flex-col items-center justify-center text-center p-12 bg-slate-50/20">
            <div className="w-20 h-20 bg-slate-100 rounded-full flex items-center justify-center text-slate-300 mb-4 border border-dashed border-slate-200">
              <MessageSquare size={36} />
            </div>
            <h2 className="text-xl font-bold text-slate-800 mb-1">Select a Conversation</h2>
            <p className="max-w-xs text-slate-400 text-xs font-medium leading-relaxed">
              Pick a customer client from the left to start coordinating their special event menu & requirements.
            </p>
          </div>
        )}
      </div>

      {/* ========================================================= */}
      {/* COLUMN 3: CUSTOMER & EVENT PANEL (RIGHT)                  */}
      {/* ========================================================= */}
      <div className="hidden xl:flex w-[260px] shrink-0 border-l border-slate-100 flex-col bg-white overflow-y-auto no-scrollbar">
        {selectedChat && relatedBooking ? (
          <div className="p-4 space-y-5">
            
            {/* Active Booking Card */}
            <div className="space-y-2">
              <span className="text-[10px] font-black text-slate-400 uppercase tracking-widest">
                Active Booking
              </span>
              <div className="bg-[#FAFAFA] p-3.5 rounded-xl border border-slate-200/40 space-y-3 relative overflow-hidden">
                <div className="absolute top-0 right-0 w-24 h-24 bg-slate-100 rounded-full blur-[20px] -z-10" />
                
                {/* Event Name + Status Pill */}
                <div className="flex justify-between items-start gap-2">
                  <h4 className="font-bold text-[13px] text-slate-900 leading-snug">
                    {relatedBooking.eventType} Coordinator
                  </h4>
                  <span className={`px-2 py-0.5 rounded-full border text-[8px] font-black uppercase tracking-wider shrink-0 ${
                    relatedBooking.status === 'confirmed' 
                      ? 'bg-emerald-50 text-emerald-700 border-emerald-100' 
                      : relatedBooking.status === 'pending'
                      ? 'bg-amber-50 text-amber-700 border-amber-100'
                      : relatedBooking.status === 'completed'
                      ? 'bg-blue-50 text-blue-700 border-blue-100'
                      : 'bg-red-50 text-red-700 border-red-100'
                  }`}>
                    {relatedBooking.status}
                  </span>
                </div>

                {/* Booking Core Metadata */}
                <div className="space-y-1.5 text-xs text-slate-600 font-medium">
                  <div className="flex items-center gap-2">
                    <Calendar size={13} className="text-[#D85A30] shrink-0" />
                    <span>{new Date(relatedBooking.date).toLocaleDateString([], { month: 'short', day: 'numeric', year: 'numeric' })}</span>
                  </div>
                  <div className="flex items-center gap-2">
                    <MapPin size={13} className="text-[#D85A30] shrink-0" />
                    <span className="truncate">{relatedBooking.location}</span>
                  </div>
                  <div className="flex items-center gap-2">
                    <Users size={13} className="text-[#D85A30] shrink-0" />
                    <span>{relatedBooking.guestCount} Expected Guests</span>
                  </div>
                </div>
              </div>
            </div>

            {/* Financial Details */}
            <div className="space-y-2">
              <span className="text-[10px] font-black text-slate-400 uppercase tracking-widest">
                Event Financials
              </span>
              <div className="bg-slate-50/50 p-3.5 rounded-xl border border-slate-100 space-y-2.5">
                <div>
                  <span className="text-[9px] text-slate-400 font-bold uppercase tracking-wider">
                    Selected Package
                  </span>
                  <p className="text-xs font-bold text-slate-800 truncate leading-snug">
                    {financials.packageName}
                  </p>
                </div>
                
                <div className="grid grid-cols-2 gap-2 pt-2 border-t border-slate-100">
                  <div>
                    <span className="text-[9px] text-slate-400 font-bold uppercase tracking-wider block">
                      Advance Paid
                    </span>
                    <span className="text-[12px] font-bold text-slate-800">
                      ₹{financials.advancePaid.toLocaleString('en-IN')}
                    </span>
                  </div>
                  <div>
                    <span className="text-[9px] text-slate-400 font-bold uppercase tracking-wider block">
                      Balance Due
                    </span>
                    <span className={`text-[12px] font-bold ${
                      financials.balanceDue > 0 ? 'text-[#D85A30]' : 'text-emerald-600'
                    }`}>
                      ₹{financials.balanceDue.toLocaleString('en-IN')}
                    </span>
                  </div>
                </div>
              </div>
            </div>

            {/* Shared Assets index */}
            <div className="space-y-2.5">
              <div className="flex justify-between items-center">
                <span className="text-[10px] font-black text-slate-400 uppercase tracking-widest">
                  Shared Assets ({sharedAssets.length})
                </span>
                {sharedAssets.length > 0 && (
                  <button 
                    onClick={() => alert('View All shared files in gallery')}
                    className="text-[9px] text-[#D85A30] font-black uppercase hover:underline"
                  >
                    View All
                  </button>
                )}
              </div>
              
              <div className="space-y-1.5 max-h-36 overflow-y-auto pr-1 no-scrollbar">
                {sharedAssets.length > 0 ? (
                  sharedAssets.map((asset, idx) => (
                    <div 
                      key={idx} 
                      className="p-2 bg-slate-50 hover:bg-slate-100/70 border border-slate-200/40 rounded-lg flex items-center justify-between group transition-all cursor-pointer"
                    >
                      <div className="flex items-center gap-2 min-w-0">
                        <div className="w-6.5 h-6.5 rounded bg-white border border-slate-200 flex items-center justify-center text-[#D85A30] shrink-0 shadow-inner-sm text-[10px] font-bold p-1">
                          <FileText size={12} />
                        </div>
                        <div className="min-w-0">
                          <p className="text-[10px] font-bold text-slate-700 truncate max-w-[130px] leading-tight">
                            {asset.name}
                          </p>
                          <span className="text-[8px] text-slate-400 font-medium">
                            {asset.size}
                          </span>
                        </div>
                      </div>
                      <button 
                        onClick={(e) => { e.stopPropagation(); alert(`Downloading asset: ${asset.name}`); }}
                        className="p-1 hover:bg-white rounded border border-transparent hover:border-slate-200 text-slate-400 hover:text-[#D85A30] transition-colors"
                      >
                        <Download size={11} />
                      </button>
                    </div>
                  ))
                ) : (
                  <p className="text-[10px] text-slate-400 italic py-2 text-center">
                    No files shared in this chat yet.
                  </p>
                )}
              </div>
            </div>

            {/* Quick Actions Panel */}
            <div className="pt-3 border-t border-slate-100 space-y-2">
              <span className="text-[10px] font-black text-slate-400 uppercase tracking-widest block">
                Quick Actions
              </span>
              <div className="flex flex-col gap-1.5">
                <button
                  onClick={() => setShowInvoiceModal(true)}
                  className="w-full py-2 bg-white hover:bg-[#D85A30]/5 text-[#D85A30] border border-[#D85A30]/30 hover:border-[#D85A30] text-[10px] font-black uppercase tracking-wider rounded-xl transition-all flex items-center justify-center gap-1.5 shadow-sm"
                >
                  <DollarSign size={12} />
                  <span>Send Invoice</span>
                </button>
                <button
                  onClick={() => alert(`Follow-up schedule created: A reminder to check in with ${selectedChat.customerName} has been set for tomorrow morning at 10:00 AM.`)}
                  className="w-full py-2 bg-white hover:bg-slate-50 text-slate-700 border border-slate-200 text-[10px] font-black uppercase tracking-wider rounded-xl transition-all flex items-center justify-center gap-1.5"
                >
                  <Clock size={12} />
                  <span>Schedule Follow-up</span>
                </button>
                <button
                  onClick={() => toggleArchiveChat(selectedChat.id)}
                  className="w-full py-2 bg-white hover:bg-slate-50 text-slate-700 border border-slate-200 text-[10px] font-black uppercase tracking-wider rounded-xl transition-all flex items-center justify-center gap-1.5"
                >
                  <Archive size={12} />
                  <span>{archivedChatIds.includes(selectedChat.id) ? 'Unarchive Chat' : 'Archive Chat'}</span>
                </button>
                
                {relatedBooking.status !== 'cancelled' && (
                  <button
                    onClick={() => {
                      if (confirm(`Are you absolutely sure you want to cancel the booking for ${selectedChat.customerName}?`)) {
                        updateBookingStatus(relatedBooking.id, 'cancelled');
                        handleSendMessage('🚨 Booking has been officially cancelled by the vendor.');
                      }
                    }}
                    className="w-full py-2 bg-white hover:bg-red-50 text-red-500 hover:text-red-600 border border-red-200/60 hover:border-red-400 text-[10px] font-black uppercase tracking-wider rounded-xl transition-all flex items-center justify-center gap-1.5"
                  >
                    <Trash2 size={12} />
                    <span>Cancel Booking</span>
                  </button>
                )}
              </div>
            </div>

          </div>
        ) : (
          <div className="p-6 text-center opacity-40">
            <AlertCircle size={28} className="mx-auto mb-2 text-slate-400" />
            <p className="text-[10px] font-black uppercase tracking-widest">
              No Active Booking info
            </p>
          </div>
        )}
      </div>

      {/* ========================================================= */}
      {/* DIALOG/MODALS: PREMIUM INVOICE PREVIEW MODAL              */}
      {/* ========================================================= */}
      <AnimatePresence>
        {showInvoiceModal && selectedChat && (
          <div className="fixed inset-0 bg-slate-900/60 backdrop-blur-sm z-[100] flex items-center justify-center p-4">
            <motion.div 
              initial={{ scale: 0.95, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              exit={{ scale: 0.95, opacity: 0 }}
              className="bg-white rounded-2xl w-full max-w-[580px] shadow-2xl border border-slate-100 flex flex-col max-h-[90vh] overflow-hidden"
            >
              {/* Modal header */}
              <div className="px-6 py-4 bg-slate-50 border-b border-slate-200/60 flex justify-between items-center">
                <div className="flex items-center gap-2">
                  <div className="w-7 h-7 bg-[#D85A30] rounded-lg flex items-center justify-center text-white">
                    <DollarSign size={15} />
                  </div>
                  <h3 className="font-bold text-slate-900 text-[14px] uppercase tracking-wider">
                    Invoice Preview Proposal
                  </h3>
                </div>
                <button 
                  onClick={() => setShowInvoiceModal(false)} 
                  className="p-1 hover:bg-slate-200 text-slate-400 hover:text-slate-600 rounded-lg transition-colors"
                >
                  <X size={16} />
                </button>
              </div>

              {/* Invoice Body content */}
              <div className="flex-1 overflow-y-auto p-6 space-y-6 text-slate-700 select-text">
                {/* Visual Invoice Paper sheet container */}
                <div className="border border-slate-200 p-5 rounded-xl bg-white shadow-inner-sm text-[12px] space-y-6">
                  
                  {/* Row 1: Header / Branding details */}
                  <div className="flex justify-between items-start pb-4 border-b border-slate-100">
                    <div>
                      <h4 className="text-sm font-black text-slate-900 tracking-tight leading-none mb-1">
                        Infiesta
                      </h4>
                      <span className="text-[8px] font-black uppercase tracking-[0.15em] text-[#D85A30] block">
                        Infinite Celebrations
                      </span>
                    </div>
                    <div className="text-right text-[10px] text-slate-400 font-semibold uppercase tracking-wider">
                      <p className="text-slate-800 font-black">PROPOSAL ESTIMATE</p>
                      <p>INV-{Math.floor(100000 + Math.random() * 900000)}</p>
                      <p>Date: {new Date().toLocaleDateString()}</p>
                    </div>
                  </div>

                  {/* Row 2: Addresses */}
                  <div className="grid grid-cols-2 gap-4 text-[11px] leading-relaxed">
                    <div>
                      <span className="text-[9px] text-slate-400 font-black uppercase tracking-wider block mb-0.5">
                        FROM (Vendor)
                      </span>
                      <p className="font-bold text-slate-800">Royal Caterers & Events</p>
                      <p className="text-slate-500">Rajesh Sharma, Owner</p>
                      <p className="text-slate-500">Pune, Maharashtra</p>
                    </div>
                    <div>
                      <span className="text-[9px] text-slate-400 font-black uppercase tracking-wider block mb-0.5">
                        TO (Customer client)
                      </span>
                      <p className="font-bold text-slate-800">{selectedChat.customerName}</p>
                      <p className="text-slate-500">Linked event: {selectedChat.eventType}</p>
                      <p className="text-slate-500">{relatedBooking?.location || 'Pune'}</p>
                    </div>
                  </div>

                  {/* Row 3: Event Booking details */}
                  <div className="bg-slate-50 p-2.5 rounded-lg border border-slate-100 grid grid-cols-3 gap-2 text-center text-[10px]">
                    <div>
                      <span className="text-slate-400 font-bold block mb-0.5">Event Date</span>
                      <span className="font-bold text-slate-700">{relatedBooking ? new Date(relatedBooking.date).toLocaleDateString() : 'Jun 14, 2026'}</span>
                    </div>
                    <div>
                      <span className="text-slate-400 font-bold block mb-0.5">Guests Count</span>
                      <span className="font-bold text-slate-700">{relatedBooking?.guestCount || 500} Plates</span>
                    </div>
                    <div>
                      <span className="text-slate-400 font-bold block mb-0.5">Package Type</span>
                      <span className="font-bold text-slate-700 truncate block">{financials.packageName}</span>
                    </div>
                  </div>

                  {/* Row 4: Line Items Table */}
                  <div className="space-y-1">
                    <span className="text-[9px] text-slate-400 font-black uppercase tracking-wider block">
                      Services Line Items
                    </span>
                    <table className="w-full border-collapse">
                      <thead>
                        <tr className="bg-slate-50 border-b border-slate-200 text-left text-[9px] text-slate-400 font-black uppercase">
                          <th className="py-1.5 px-2">Description</th>
                          <th className="py-1.5 px-2 text-center">Qty</th>
                          <th className="py-1.5 px-2 text-right">Rate</th>
                          <th className="py-1.5 px-2 text-right">Amount</th>
                        </tr>
                      </thead>
                      <tbody className="divide-y divide-slate-100 text-[11px]">
                        {(INVOICE_ITEMS_MAP[selectedChat.customerName] || [
                          { desc: 'Standard Custom Catering Buffet Plan', qty: 1, rate: 100000, amt: 100000 }
                        ]).map((item, index) => (
                          <tr key={index} className="hover:bg-slate-50/50">
                            <td className="py-2 px-2 text-slate-700 font-medium">{item.desc}</td>
                            <td className="py-2 px-2 text-center text-slate-500 font-medium">{item.qty}</td>
                            <td className="py-2 px-2 text-right text-slate-500">₹{item.rate.toLocaleString('en-IN')}</td>
                            <td className="py-2 px-2 text-right font-semibold text-slate-800">₹{item.amt.toLocaleString('en-IN')}</td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>

                  {/* Row 5: Total Summary details */}
                  <div className="flex justify-between items-start pt-3 border-t border-slate-100">
                    <div className="text-[9px] leading-relaxed text-slate-400 max-w-[280px]">
                      <p className="font-black text-slate-500 uppercase mb-0.5">Payment Terms & Guidelines</p>
                      <p>Please review this proposal carefully. A 25% non-refundable advance is required to confirm the catering slots. Balance due on the event date.</p>
                    </div>
                    
                    <div className="text-right space-y-1 shrink-0 w-44 text-[11px]">
                      <div className="flex justify-between">
                        <span className="text-slate-400 font-bold">Subtotal:</span>
                        <span className="font-semibold text-slate-700">₹{(financials.totalAmount).toLocaleString('en-IN')}</span>
                      </div>
                      <div className="flex justify-between">
                        <span className="text-slate-400 font-bold">GST (18%):</span>
                        <span className="font-semibold text-slate-500">Inclusive</span>
                      </div>
                      <div className="flex justify-between pt-1 border-t border-slate-100 text-xs">
                        <span className="text-slate-800 font-black">Estimated Total:</span>
                        <span className="font-black text-slate-900">₹{financials.totalAmount.toLocaleString('en-IN')}</span>
                      </div>
                      <div className="flex justify-between pt-0.5 text-xs">
                        <span className="text-slate-400 font-bold">Advance Paid:</span>
                        <span className="font-semibold text-emerald-600">₹{financials.advancePaid.toLocaleString('en-IN')}</span>
                      </div>
                      <div className="flex justify-between pt-1 border-t border-dashed border-slate-200 text-xs">
                        <span className="text-slate-900 font-black">Balance Due:</span>
                        <span className={`font-black ${financials.balanceDue > 0 ? 'text-[#D85A30]' : 'text-emerald-600'}`}>
                          ₹{financials.balanceDue.toLocaleString('en-IN')}
                        </span>
                      </div>
                    </div>
                  </div>

                </div>
              </div>

              {/* Modal controls/actions */}
              <div className="px-6 py-4 bg-slate-50 border-t border-slate-100 flex justify-between items-center gap-3 shrink-0">
                <button
                  onClick={() => window.print()}
                  className="px-3.5 py-2 bg-white border border-slate-200 text-slate-600 hover:text-slate-800 rounded-xl text-[10px] font-black uppercase tracking-wider transition-all flex items-center gap-1.5 shadow-sm active:scale-95"
                >
                  <Printer size={13} />
                  <span>Print PDF</span>
                </button>
                <div className="flex items-center gap-2">
                  <button
                    onClick={() => setShowInvoiceModal(false)}
                    className="px-4 py-2 hover:bg-slate-200 text-slate-500 rounded-xl text-[10px] font-black uppercase tracking-wider transition-all"
                  >
                    Cancel
                  </button>
                  <button
                    onClick={() => {
                      const invoiceFile = {
                        name: `Invoice_${selectedChat.customerName.replace(' ', '_')}_INV_${Math.floor(1000 + Math.random() * 9000)}.pdf`,
                        size: '850 KB',
                        type: 'pdf'
                      };
                      handleSendMessage(
                        `Hi ${selectedChat.customerName}! I have drafted the proposal invoice for our catering services. Please find the details attached. Let me know if you would like to proceed.`,
                        invoiceFile
                      );
                      setShowInvoiceModal(false);
                    }}
                    className="px-5 py-2.5 bg-[#D85A30] hover:bg-[#c24e28] text-white rounded-xl text-[10px] font-black uppercase tracking-widest transition-all shadow-md shadow-[#D85A30]/25 hover:scale-[1.02] active:scale-[0.98]"
                  >
                    Send Invoice Proposal
                  </button>
                </div>
              </div>

            </motion.div>
          </div>
        )}
      </AnimatePresence>

    </div>
  );
}
