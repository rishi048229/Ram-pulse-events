import React, { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { 
  Search, Phone, Video, Info, Send, 
  Paperclip, Image as ImageIcon, Smile, Clock, Check,
  MoreVertical, ChevronLeft, MapPin, Calendar,
  Star, User, MessageSquare, FileText, Download,
  MoreHorizontal, AlertCircle
} from 'lucide-react';
import { useVendor } from '../VendorContext';

export default function MessageCenter() {
  const { messages, bookings } = useVendor();
  const [selectedChatId, setSelectedChatId] = useState(messages[0]?.id);
  const [newMessage, setNewMessage] = useState('');

  const selectedChat = messages.find(m => m.id === selectedChatId) || messages[0];
  const relatedBooking = bookings.find(b => b.customerName === selectedChat?.customerName);

  const handleSendMessage = (e) => {
    e.preventDefault();
    if (!newMessage.trim()) return;
    setNewMessage('');
  };

  return (
    <div className="h-[calc(100vh-8rem)] min-h-[500px] flex bg-white rounded-xl border border-gray-100 shadow-sm overflow-hidden">
      {/* Sidebar: Chat List */}
      <div className="w-full md:w-96 border-r border-brand-cream/50 flex flex-col bg-[#FAF9F6]/50">
        <div className="p-4 border-b border-gray-100">
          <div className="flex justify-between items-center mb-4">
            <h2 className="text-base font-bold text-brand-brown">Messages</h2>
            <button className="p-2 bg-white rounded-xl shadow-sm border border-brand-cream/50 text-brand-brown/40 hover:text-brand-orange transition-all">
              <MoreHorizontal size={18} />
            </button>
          </div>
          <div className="relative">
            <Search className="absolute left-4 top-1/2 -translate-y-1/2 text-brand-brown/30" size={16} />
            <input 
              type="text" 
              placeholder="Search conversations..."
              className="w-full bg-white border border-brand-cream/30 rounded-2xl py-4 pl-12 pr-4 text-xs font-bold text-brand-brown placeholder:text-brand-brown/30 focus:outline-none focus:border-brand-orange transition-all shadow-sm"
            />
          </div>
        </div>
        
        <div className="flex-1 overflow-y-auto no-scrollbar p-4 space-y-2">
          {messages.map((chat) => (
            <button
              key={chat.id}
              onClick={() => setSelectedChatId(chat.id)}
              className={`w-full p-6 rounded-[2rem] flex items-center gap-4 transition-all group relative ${
                selectedChatId === chat.id 
                  ? 'bg-white shadow-xl shadow-brand-brown/5 border border-brand-cream/50 scale-[1.02]' 
                  : 'hover:bg-brand-cream/20'
              }`}
            >
              <div className="relative">
                <div className="w-14 h-14 bg-brand-orange/10 rounded-2xl flex items-center justify-center text-brand-orange font-black group-hover:scale-110 transition-transform">
                  {chat.customerAvatar ? (
                    <img src={chat.customerAvatar} className="w-full h-full rounded-2xl object-cover" alt="" />
                  ) : (
                    chat.customerName[0]
                  )}
                </div>
                <div className="absolute -bottom-1 -right-1 w-4 h-4 bg-emerald-500 border-2 border-white rounded-full" />
              </div>
              <div className="flex-1 text-left min-w-0">
                 <div className="flex justify-between items-center mb-1">
                    <span className="text-sm font-black text-brand-brown truncate italic">{chat.customerName}</span>
                    <span className="text-[9px] font-bold text-brand-brown/30 uppercase">10m ago</span>
                 </div>
                 <p className={`text-[11px] truncate ${chat.unread ? 'text-brand-brown font-black' : 'text-brand-brown/50 font-medium'}`}>
                   {chat.lastMessage}
                 </p>
              </div>
              {chat.unread > 0 && (
                <div className="absolute top-6 right-6 w-5 h-5 bg-brand-orange rounded-full flex items-center justify-center text-[10px] font-black text-white shadow-lg shadow-brand-orange/20">
                  {chat.unread}
                </div>
              )}
            </button>
          ))}
        </div>
      </div>

      {/* Main Chat Area */}
      <div className="flex-1 flex flex-col min-w-0 bg-white">
        {selectedChat ? (
          <>
            {/* Chat Header */}
            <div className="px-10 py-6 border-b border-brand-cream/50 flex justify-between items-center bg-white/80 backdrop-blur-md sticky top-0 z-10">
               <div className="flex items-center gap-5">
                  <div className="relative">
                    <div className="w-14 h-14 bg-brand-brown rounded-2xl flex items-center justify-center text-white font-black text-xl">
                      {selectedChat.customerAvatar ? (
                        <img src={selectedChat.customerAvatar} className="w-full h-full rounded-2xl object-cover" alt="" />
                      ) : (
                        selectedChat.customerName[0]
                      )}
                    </div>
                    <div className="absolute -bottom-1 -right-1 w-4 h-4 bg-emerald-500 border-4 border-white rounded-full" />
                  </div>
                  <div>
                    <h3 className="text-xl font-black text-brand-brown leading-none mb-2 italic">{selectedChat.customerName}</h3>
                    <div className="flex items-center gap-2">
                       <span className="text-[10px] font-black text-emerald-500 uppercase tracking-[0.2em]">Online Now</span>
                    </div>
                  </div>
               </div>
               
               <div className="flex items-center gap-3">
                  <div className="flex mr-4 pr-4 border-r border-brand-cream/50">
                    <button 
                      onClick={() => alert("Phone numbers are hidden for privacy until booking is confirmed.")}
                      className="w-12 h-12 flex items-center justify-center rounded-2xl hover:bg-brand-orange/5 text-brand-brown/30 hover:text-brand-orange transition-all"
                    >
                      <Phone size={20} />
                    </button>
                    <button className="w-12 h-12 flex items-center justify-center rounded-2xl hover:bg-brand-orange/5 text-brand-brown/30 hover:text-brand-orange transition-all"><Video size={20} /></button>
                  </div>
                  <button className="w-12 h-12 flex items-center justify-center bg-brand-cream/10 rounded-2xl text-brand-brown/40 hover:bg-brand-brown hover:text-white transition-all"><Info size={20} /></button>
               </div>
            </div>

            {/* Message History */}
            <div className="flex-1 overflow-y-auto p-12 space-y-10 bg-[#FAF9F6]/30 no-scrollbar">
               <div className="flex justify-center mb-8">
                  <span className="bg-white px-6 py-2 rounded-2xl border border-brand-cream/50 text-[10px] font-black text-brand-brown/40 uppercase tracking-[0.2em] shadow-sm">Today, April 11</span>
               </div>

               <div className="flex flex-col gap-8">
                  {selectedChat.messages.map((msg, i) => (
                    <motion.div 
                      key={i}
                      initial={{ opacity: 0, scale: 0.9, x: msg.sender === 'customer' ? -20 : 20 }}
                      animate={{ opacity: 1, scale: 1, x: 0 }}
                      className={`flex gap-4 max-w-[75%] ${msg.sender === 'customer' ? '' : 'flex-row-reverse self-end'}`}
                    >
                      <div className={`w-10 h-10 rounded-2xl flex items-center justify-center text-[10px] font-black shrink-0 shadow-sm ${
                        msg.sender === 'customer' ? 'bg-white border border-brand-cream/50 text-brand-orange' : 'bg-brand-brown text-white'
                      }`}>
                        {msg.sender === 'customer' ? selectedChat.customerName[0] : 'V'}
                      </div>
                      <div className={`p-6 rounded-[2rem] shadow-sm relative ${
                        msg.sender === 'customer' 
                          ? 'bg-white border border-brand-cream/50 rounded-tl-none font-medium text-brand-brown leading-relaxed' 
                          : 'bg-brand-brown text-white rounded-tr-none font-medium leading-relaxed'
                      }`}>
                        <p className="text-sm">{msg.text}</p>
                        <div className={`flex items-center gap-2 mt-4 ${msg.sender === 'customer' ? 'text-brand-brown/30' : 'text-white/40'} text-[9px] font-black uppercase tracking-widest`}>
                          <span>{msg.time}</span>
                          {msg.sender === 'vendor' && <Check size={12} />}
                        </div>
                      </div>
                    </motion.div>
                  ))}
               </div>
            </div>

            {/* Input Area */}
            <div className="p-10 bg-white border-t border-brand-cream/50">
               <div className="flex gap-4 mb-4">
                  <button className="px-5 py-2.5 bg-brand-orange/5 text-brand-orange rounded-xl text-[10px] font-black uppercase tracking-widest hover:bg-brand-orange hover:text-white transition-all border border-brand-orange/10">
                    Send Quote
                  </button>
                  <button className="px-5 py-2.5 bg-brand-cream/10 text-brand-brown/40 rounded-xl text-[10px] font-black uppercase tracking-widest hover:bg-brand-cream/20 transition-all border border-brand-cream/30">
                    Template Replies
                  </button>
               </div>
               <form onSubmit={handleSendMessage} className="bg-[#FAF9F6] p-4 rounded-[2.5rem] border-2 border-brand-cream/50 flex items-center gap-6 group focus-within:border-brand-orange focus-within:bg-white transition-all shadow-sm">
                  <div className="flex items-center gap-2 pl-2">
                     <button type="button" className="p-3 text-brand-brown/30 hover:text-brand-orange hover:bg-brand-orange/10 rounded-2xl transition-all"><Paperclip size={22} /></button>
                     <button type="button" className="p-3 text-brand-brown/30 hover:text-brand-orange hover:bg-brand-orange/10 rounded-2xl transition-all"><ImageIcon size={22} /></button>
                  </div>
                  <input 
                    type="text" 
                    placeholder="Type a premium message..."
                    className="flex-1 bg-transparent border-none py-4 text-sm font-bold text-brand-brown placeholder:text-brand-brown/30 focus:outline-none"
                    value={newMessage}
                    onChange={(e) => setNewMessage(e.target.value)}
                  />
                  <div className="flex items-center gap-3 pr-2">
                     <button type="button" className="p-3 text-brand-brown/30 hover:text-brand-orange transition-all"><Smile size={24} /></button>
                     <button type="submit" className="p-4 bg-brand-orange text-white rounded-[1.5rem] hover:scale-105 active:scale-95 transition-all shadow-xl shadow-brand-orange/20">
                        <Send size={20} />
                     </button>
                  </div>
               </form>
            </div>
          </>
        ) : (
          <div className="flex-1 flex flex-col items-center justify-center text-center p-12">
             <div className="w-32 h-32 bg-brand-cream/10 rounded-[3rem] flex items-center justify-center text-brand-brown/10 mb-8 border-2 border-dashed border-brand-cream">
                <MessageSquare size={56} />
             </div>
             <h2 className="text-3xl font-black text-brand-brown italic mb-4">Select a Conversation</h2>
             <p className="max-w-xs text-brand-brown/40 font-bold uppercase tracking-widest text-xs leading-loose">
               Pick a customer from the left to start coordinating their special event.
             </p>
          </div>
        )}
      </div>

      {/* Right Sidebar: Quick Info & Attachments */}
      <div className="hidden xl:flex w-96 border-l border-brand-cream/50 flex-col bg-white">
         <div className="p-10 text-center border-b border-brand-cream/50 bg-[#FAF9F6]/30">
            <div className="relative inline-block mb-8">
              <div className="w-28 h-28 bg-brand-brown text-white rounded-[2.5rem] flex items-center justify-center text-4xl font-black shadow-2xl shadow-brand-brown/30 rotate-3 overflow-hidden border-4 border-white">
                {selectedChat?.customerAvatar ? (
                  <img src={selectedChat.customerAvatar} className="w-full h-full object-cover" alt="" />
                ) : (
                  selectedChat?.customerName[0]
                )}
              </div>
              <div className="absolute -bottom-2 -right-2 w-10 h-10 bg-brand-orange text-white rounded-xl flex items-center justify-center shadow-lg border-2 border-white">
                <Star size={18} fill="currentColor" />
              </div>
            </div>
            <h4 className="font-black text-brand-brown text-2xl italic tracking-tight">{selectedChat?.customerName}</h4>
            <p className="text-[10px] font-black text-brand-brown/40 uppercase tracking-[0.2em] mt-2">Premium Member • Pune</p>
         </div>

         <div className="flex-1 overflow-y-auto no-scrollbar p-10 space-y-12">
            {relatedBooking ? (
               <div className="space-y-8">
                  <div className="flex justify-between items-center">
                    <h5 className="text-[11px] font-black uppercase tracking-widest text-brand-brown/40">Linked Event</h5>
                    <button className="text-[10px] font-black text-brand-orange uppercase underline">Switch</button>
                  </div>
                  <div className="bg-[#FAF9F6] p-6 rounded-[2rem] border border-brand-cream/50 space-y-6">
                     <div className="flex gap-5">
                        <div className="w-12 h-12 bg-white rounded-2xl flex items-center justify-center text-brand-orange shadow-sm border border-brand-cream/30">
                          <Calendar size={20} />
                        </div>
                        <div>
                           <p className="text-[10px] font-black uppercase tracking-widest text-brand-brown/30 mb-0.5">Event Type</p>
                           <p className="text-sm font-black text-brand-brown italic">{relatedBooking.eventType}</p>
                        </div>
                     </div>
                     <div className="flex gap-5">
                        <div className="w-12 h-12 bg-white rounded-2xl flex items-center justify-center text-brand-orange shadow-sm border border-brand-cream/30">
                          <MapPin size={20} />
                        </div>
                        <div>
                           <p className="text-[10px] font-black uppercase tracking-widest text-brand-brown/30 mb-0.5">Venue</p>
                           <p className="text-sm font-black text-brand-brown italic">{relatedBooking.location}</p>
                        </div>
                     </div>
                  </div>
                  <button className="w-full py-5 bg-brand-brown text-white rounded-2xl text-[10px] font-black uppercase tracking-[0.2em] shadow-xl shadow-brand-brown/10 hover:bg-brand-orange transition-all">
                    Generate Quotation
                  </button>
               </div>
            ) : (
               <div className="text-center py-12 opacity-30 border-2 border-dashed border-brand-cream rounded-[2rem]">
                  <AlertCircle size={32} className="mx-auto mb-4" />
                  <p className="text-[10px] font-black uppercase tracking-widest">No Active Booking</p>
               </div>
            )}

            <div className="pt-10 border-t border-brand-cream/50 space-y-6">
               <div className="flex justify-between items-center">
                  <h5 className="text-[11px] font-black uppercase tracking-widest text-brand-brown/40">Shared Assets</h5>
                  <button className="text-[10px] font-black text-brand-orange uppercase underline">View All</button>
               </div>
               <div className="grid grid-cols-2 gap-3">
                  {[
                    { name: 'Menu_V1.pdf', icon: FileText },
                    { name: 'Venue.jpg', icon: ImageIcon },
                  ].map((doc, i) => (
                    <div key={i} className="flex flex-col gap-3 p-4 bg-brand-cream/5 border border-brand-cream/30 rounded-2xl hover:border-brand-orange transition-all group cursor-pointer relative">
                       <doc.icon size={24} className="text-brand-brown/30 group-hover:text-brand-orange" />
                       <span className="text-[9px] font-black text-brand-brown truncate uppercase tracking-widest">{doc.name}</span>
                       <Download size={14} className="absolute top-4 right-4 text-brand-orange opacity-0 group-hover:opacity-100 transition-opacity" />
                    </div>
                  ))}
               </div>
            </div>
         </div>
      </div>
    </div>
  );
}
