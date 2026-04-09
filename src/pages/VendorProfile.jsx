import React, { useState } from 'react';
import { useParams, Link } from 'react-router-dom';
import { motion } from 'framer-motion';
import { 
  Star, MapPin, BadgeCheck, Phone, Mail, Share2, Heart,
  Calendar, CheckCircle2, ChevronRight, MessageSquare, Info,
  Users, Award, ShieldCheck, IndianRupee, ArrowRight, Search, Sparkles
} from 'lucide-react';
import VendorCard from '../components/VendorCard';

// MOCK DATA
const VENDOR_DATA = {
  id: 1,
  name: 'Royal Caterers',
  type: 'Caterers',
  rating: 4.8,
  reviewsCount: 156,
  location: 'Kothrud, Pune',
  startingPrice: 500,
  verified: true,
  experience: '15+ Years',
  capacity: '50 - 2000 Guests',
  about: 'Royal Caterers brings over 15 years of culinary excellence to your events. Specializing in authentic Maharashtrian, North Indian, and Continental cuisines, we ensure every dish is a masterpiece. From intimate gatherings of 50 to grand weddings of 2000, our experienced team provides impeccable service and unforgettable flavors.',
  images: [
    'https://images.unsplash.com/photo-1555244162-803834f70033?w=800&q=80',
    'https://images.unsplash.com/photo-1576867757603-05b134ebc379?w=800&q=80',
    'https://images.unsplash.com/photo-1533777857889-4be7c70b33f7?w=800&q=80',
    'https://images.unsplash.com/photo-1615887023516-92afa259ca10?w=800&q=80',
    'https://images.unsplash.com/photo-1511690656952-34342bb7c2f2?w=800&q=80',
    'https://images.unsplash.com/photo-1414235077428-338989a2e8c0?w=800&q=80',
  ],
  packages: [
    { name: 'Essential Plate', price: 500, desc: 'Perfect for small gatherings. Includes 2 starters, 2 mains, rice, bread, and 1 dessert.', features: ['Standard Setup', 'Buffet Service', 'Welcome Drink'] },
    { name: 'Imperial Feast', price: 850, desc: 'Ideal for weddings. Includes 4 starters, 4 mains, live counters, and 3 desserts.', features: ['Premium Presentation', 'Live Chaat Counter', 'Dedicated Waitstaff', 'Mineral Water'] },
    { name: 'Royal Majesty', price: 1500, desc: 'The ultimate luxury dining experience with exotic live counters and imported ingredients.', features: ['Exotic Mocktails', 'International Cuisines', 'Live Kitchen', 'Valet Service'] }
  ],
  reviews: [
    { id: 1, user: 'Priya Sharma', rating: 5, date: 'October 12, 2023', text: 'Absolutely fantastic food! The Imperial Feast package was a hit at our wedding. Everyone praised the live chaat counter.' },
    { id: 2, user: 'Rahul Desai', rating: 4, date: 'September 28, 2023', text: 'Great service and taste. The starters were amazing, though the main course could have been slightly warmer. Overall, highly recommended.' },
    { id: 3, user: 'Neha Gupta', rating: 5, date: 'August 15, 2023', text: 'Very professional team. They managed the crowd of 800 perfectly. The food quality was premium and presentation was top-notch.' }
  ]
};

const MOCK_SIMILAR_VENDORS = [
  { id: 11, name: 'Swaad Caterers', type: 'Caterers', rating: 4.6, reviewsCount: 92, location: 'Pune', startingPrice: 450, verified: true, negotiable: false, availabilityStatus: 'Available', image: 'https://images.unsplash.com/photo-1511690656952-34342bb7c2f2?w=500&q=80', maxCapacity: 500 },
  { id: 12, name: 'Annapurna Foods', type: 'Caterers', rating: 4.9, reviewsCount: 310, location: 'Pune', startingPrice: 600, verified: true, negotiable: true, availabilityStatus: 'Limited', image: 'https://images.unsplash.com/photo-1555244162-803834f70033?w=500&q=80', maxCapacity: 3000 },
];

export default function VendorProfile() {
  const { id } = useParams();
  const [activeTab, setActiveTab] = useState('gallery');

  return (
    <div className="bg-[#FAF9F6] min-h-screen pb-32">
      {/* 1. Hero Section */}
      <section className="relative h-[60vh] min-h-[500px] flex items-end pb-12">
        <div className="absolute inset-0 bg-cover bg-center" style={{ backgroundImage: `url(${VENDOR_DATA.images[0]})` }} />
        <div className="absolute inset-0 bg-gradient-to-t from-[#1A0B05] via-[#1A0B05]/60 to-transparent" />
        
        <div className="container mx-auto px-6 relative z-10">
          <div className="max-w-4xl">
             <div className="flex items-center gap-3 mb-4 flex-wrap">
               <span className="bg-brand-orange text-white text-xs font-black uppercase tracking-widest px-3 py-1 rounded-sm">{VENDOR_DATA.type}</span>
               {VENDOR_DATA.verified && (
                 <span className="bg-emerald-500/20 text-emerald-400 border border-emerald-500/30 text-xs font-black uppercase tracking-widest px-3 py-1 rounded-sm flex items-center gap-1">
                   <BadgeCheck size={14} /> Verified Partner
                 </span>
               )}
             </div>
             
             <h1 className="text-5xl md:text-7xl font-black text-white mb-4 tracking-tight">{VENDOR_DATA.name}</h1>
             
             <div className="flex flex-wrap items-center gap-6 text-white/80 font-medium text-sm md:text-base">
                <div className="flex items-center gap-2">
                   <MapPin size={18} className="text-brand-orange" /> {VENDOR_DATA.location}
                </div>
                <div className="flex items-center gap-2 text-yellow-400">
                   <Star size={18} fill="currentColor" /> 
                   <span className="font-bold text-white">{VENDOR_DATA.rating}</span> 
                   <span className="text-white/60">({VENDOR_DATA.reviewsCount} reviews)</span>
                </div>
                <div className="flex items-center gap-2">
                   <Users size={18} className="text-brand-orange" /> {VENDOR_DATA.capacity}
                </div>
                <div className="flex items-center gap-2">
                   <Award size={18} className="text-brand-orange" /> {VENDOR_DATA.experience}
                </div>
             </div>
          </div>
        </div>
      </section>

      {/* Main Content Layout */}
      <div className="container mx-auto px-6 py-12">
        <div className="flex flex-col lg:flex-row gap-12">
           
           {/* Left Content Area (70%) */}
           <div className="w-full lg:w-[65%] space-y-16">
              
              {/* Tabs Navigation */}
              <div className="flex items-center gap-8 border-b border-brand-cream/50 no-scrollbar overflow-x-auto">
                 {['gallery', 'about', 'pricing', 'reviews'].map(tab => (
                   <button 
                     key={tab}
                     onClick={() => setActiveTab(tab)}
                     className={`pb-4 text-sm font-black uppercase tracking-widest transition-colors border-b-2 whitespace-nowrap ${activeTab === tab ? 'text-brand-orange border-brand-orange' : 'text-brand-brown-light hover:text-brand-brown border-transparent'}`}
                   >
                     {tab}
                   </button>
                 ))}
              </div>

              {/* Dynamic Tab Content */}
              <div>
                {/* Masonry Gallery */}
                {activeTab === 'gallery' && (
                  <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="columns-1 sm:columns-2 gap-4 space-y-4">
                     {VENDOR_DATA.images.map((img, i) => (
                       <div key={i} className="break-inside-avoid rounded-2xl overflow-hidden cursor-pointer group relative">
                          <img src={img} alt="Gallery" className="w-full h-auto object-cover transition-transform duration-700 group-hover:scale-105" />
                          <div className="absolute inset-0 bg-brand-orange/20 opacity-0 group-hover:opacity-100 transition-opacity flex items-center justify-center">
                            <div className="bg-white/90 backdrop-blur-sm w-10 h-10 rounded-full flex items-center justify-center shadow-lg transform translate-y-4 group-hover:translate-y-0 transition-all">
                              <Search size={20} className="text-brand-orange" />
                            </div>
                          </div>
                       </div>
                     ))}
                  </motion.div>
                )}

                {/* About & Description */}
                {activeTab === 'about' && (
                  <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="prose prose-lg text-brand-brown-light">
                     <h3 className="text-2xl font-black text-brand-brown mb-4">About {VENDOR_DATA.name}</h3>
                     <p className="font-medium leading-relaxed">{VENDOR_DATA.about}</p>
                     
                     <div className="grid grid-cols-1 md:grid-cols-2 gap-6 mt-10">
                        <div className="bg-white p-6 rounded-2xl border border-brand-cream shadow-sm">
                           <h4 className="font-black text-brand-brown mb-4 flex items-center gap-2"><CheckCircle2 className="text-brand-orange" size={20} /> Areas of Expertise</h4>
                           <ul className="space-y-2 text-sm font-medium">
                             <li>• North Indian Cuisine</li>
                             <li>• Authentic Maharashtrian</li>
                             <li>• Live Chat Counters</li>
                             <li>• Continental Desserts</li>
                           </ul>
                        </div>
                        <div className="bg-white p-6 rounded-2xl border border-brand-cream shadow-sm">
                           <h4 className="font-black text-brand-brown mb-4 flex items-center gap-2"><ShieldCheck className="text-brand-orange" size={20} /> Certifications</h4>
                           <ul className="space-y-2 text-sm font-medium">
                             <li>• FSSAI Registered</li>
                             <li>• 5-Star Hygiene Rating</li>
                             <li>• ISO 9001:2015</li>
                           </ul>
                        </div>
                     </div>
                  </motion.div>
                )}

                {/* Pricing Packages */}
                {activeTab === 'pricing' && (
                  <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="space-y-6">
                     {VENDOR_DATA.packages.map((pkg, i) => (
                       <div key={i} className="bg-white rounded-3xl border border-brand-cream p-8 shadow-sm hover:shadow-md hover:border-brand-orange/30 transition-all">
                          <div className="flex flex-col md:flex-row justify-between items-start gap-6 border-b border-brand-cream/50 pb-6 mb-6">
                             <div>
                                <h3 className="text-2xl font-black text-brand-brown mb-2">{pkg.name}</h3>
                                <p className="text-brand-brown-light font-medium">{pkg.desc}</p>
                             </div>
                             <div className="text-right shrink-0">
                                <div className="text-[10px] uppercase font-bold text-brand-brown-light tracking-widest mb-1">Starting Price</div>
                                <div className="text-3xl font-black text-brand-orange flex items-center gap-1"><IndianRupee size={24} /> {pkg.price} <span className="text-sm font-medium text-brand-brown-light">/plate</span></div>
                             </div>
                          </div>
                          
                          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                            {pkg.features.map((feat, j) => (
                              <div key={j} className="flex items-center gap-2 text-sm font-bold text-brand-brown">
                                <CheckCircle2 size={16} className="text-emerald-500" /> {feat}
                              </div>
                            ))}
                          </div>
                          <button className="mt-8 w-full md:w-auto px-8 py-3 bg-brand-cream text-brand-orange font-black uppercase tracking-wider rounded-xl hover:bg-brand-orange hover:text-white transition-all active:scale-95">Select Package</button>
                       </div>
                     ))}
                  </motion.div>
                )}

                {/* Reviews */}
                {activeTab === 'reviews' && (
                  <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="space-y-8">
                    <div className="flex items-center gap-6 bg-white p-6 rounded-2xl border border-brand-cream shadow-sm">
                       <div className="text-center">
                         <div className="text-5xl font-black text-brand-brown mb-1">{VENDOR_DATA.rating}</div>
                         <div className="flex text-yellow-400 mb-1 justify-center">
                           {[...Array(5)].map((_, i) => <Star key={i} size={16} fill={i < Math.floor(VENDOR_DATA.rating) ? 'currentColor' : 'none'} />)}
                         </div>
                         <div className="text-xs font-bold text-brand-brown-light">{VENDOR_DATA.reviewsCount} Reviews</div>
                       </div>
                       <div className="flex-1">
                         {/* Progress bars could go here for individual star ratings */}
                         <p className="text-sm font-medium text-brand-brown-light mb-4">"Consistent 5-star experiences across food quality, presentation, and service."</p>
                         <button className="text-xs bg-brand-orange text-white px-4 py-2 rounded-lg font-bold">Write a Review</button>
                       </div>
                    </div>

                    <div className="space-y-4">
                       {VENDOR_DATA.reviews.map(review => (
                          <div key={review.id} className="bg-white p-6 rounded-2xl border border-brand-cream">
                             <div className="flex items-center justify-between mb-3">
                                <div className="flex items-center gap-3">
                                  <div className="w-10 h-10 bg-brand-cream-dark rounded-full flex items-center justify-center font-black text-brand-brown">
                                    {review.user.charAt(0)}
                                  </div>
                                  <div>
                                    <div className="font-black text-brand-brown">{review.user}</div>
                                    <div className="text-xs text-brand-brown-light font-medium">{review.date}</div>
                                  </div>
                                </div>
                                <div className="flex text-yellow-400">
                                   {[...Array(5)].map((_, i) => <Star key={i} size={14} fill={i < review.rating ? 'currentColor' : 'none'} />)}
                                </div>
                             </div>
                             <p className="text-brand-brown-light font-medium text-sm leading-relaxed">{review.text}</p>
                          </div>
                       ))}
                    </div>
                  </motion.div>
                )}
              </div>
           </div>

           {/* Right Sidebar (35%) */}
           <div className="w-full lg:w-[35%] relative">
             <div className="sticky top-[100px] space-y-6">
                
                {/* Action Card */}
                <div className="bg-white rounded-[2rem] border border-brand-cream shadow-[0_20px_40px_-15px_rgba(99,39,19,0.05)] p-8">
                   <div className="flex gap-4 mb-8 pb-8 border-b border-brand-cream/50">
                     <button className="flex-1 flex flex-col items-center justify-center gap-2 p-3 rounded-xl hover:bg-brand-cream transition-colors text-brand-brown hover:text-brand-orange">
                       <Heart size={24} /> <span className="text-[10px] font-black uppercase tracking-widest">Save</span>
                     </button>
                     <button className="flex-1 flex flex-col items-center justify-center gap-2 p-3 rounded-xl hover:bg-brand-cream transition-colors text-brand-brown hover:text-brand-orange border-x border-brand-cream/50">
                       <Share2 size={24} /> <span className="text-[10px] font-black uppercase tracking-widest">Share</span>
                     </button>
                     <button className="flex-1 flex flex-col items-center justify-center gap-2 p-3 rounded-xl hover:bg-brand-cream transition-colors text-brand-brown hover:text-brand-orange">
                       <Phone size={24} /> <span className="text-[10px] font-black uppercase tracking-widest">Call</span>
                     </button>
                   </div>

                   <h3 className="text-xl font-black text-brand-brown mb-6">Request Pricing & Availability</h3>
                   
                   <div className="space-y-4 mb-6">
                     <input type="date" className="w-full bg-brand-cream/30 border-none rounded-xl px-4 py-3 font-bold text-brand-brown text-sm uppercase" />
                     <input type="number" placeholder="Guest Count" className="w-full bg-brand-cream/30 border-none rounded-xl px-4 py-3 font-bold text-brand-brown text-sm" />
                     <select className="w-full bg-brand-cream/30 border-none rounded-xl px-4 py-3 font-bold text-brand-brown text-sm">
                       <option>Select Package</option>
                       {VENDOR_DATA.packages.map((p, i) => <option key={i}>{p.name}</option>)}
                     </select>
                   </div>
                   
                   <button className="w-full bg-brand-orange text-white py-4 rounded-xl font-black uppercase tracking-wider hover:bg-brand-orange-dark active:scale-[0.98] transition-all flex items-center justify-center gap-2 shadow-lg shadow-brand-orange/20 mb-3">
                     Check Availability <ArrowRight size={18} />
                   </button>
                   
                   <button className="w-full bg-transparent border-2 border-brand-brown text-brand-brown py-4 rounded-xl font-black uppercase tracking-wider hover:bg-brand-brown hover:text-white active:scale-[0.98] transition-all flex items-center justify-center gap-2">
                     <MessageSquare size={18} /> Send Message
                   </button>
                   
                   <p className="text-center text-[10px] font-bold text-brand-brown-light uppercase tracking-widest mt-4">No payment required to inquire</p>
                </div>

                {/* Event Discounts */}
                <div className="bg-gradient-to-br from-brand-orange to-brand-yellow rounded-[2rem] p-8 text-white relative overflow-hidden shadow-lg shadow-brand-orange/20">
                   <div className="absolute top-0 right-0 w-32 h-32 bg-white opacity-10 rounded-full blur-2xl pointer-events-none" />
                   <h3 className="text-xl font-black mb-2 flex items-center gap-2"><Sparkles size={20} /> Special Offers</h3>
                   <div className="bg-white/10 backdrop-blur-sm rounded-xl p-4 mt-4 border border-white/20">
                      <div className="font-black text-lg mb-1">15% OFF</div>
                      <div className="text-xs font-bold uppercase tracking-wider opacity-90">On Wedding Bookings</div>
                      <div className="text-[10px] mt-2 opacity-70">Valid for bookings made 3 months in advance.</div>
                   </div>
                </div>

             </div>
           </div>
        </div>

        {/* Similar Vendors Section */}
        <section className="mt-20 pt-16 border-t border-brand-cream">
           <h2 className="text-3xl font-black text-brand-brown mb-8 flex items-center gap-3">Alternative Options <span className="opacity-30">•</span> Similar Caterers</h2>
           <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
             {MOCK_SIMILAR_VENDORS.map((vendor, i) => (
                <VendorCard 
                  key={vendor.id} 
                  vendor={vendor} 
                  index={i} 
                  onCompare={() => {}} 
                  isCompared={false} 
                />
             ))}
           </div>
        </section>

      </div>
    </div>
  );
}
