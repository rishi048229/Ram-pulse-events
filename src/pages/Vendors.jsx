import React, { useState, useRef } from 'react';
import { useSearchParams, useNavigate, Link } from 'react-router-dom';
import { motion, useScroll, useTransform } from 'framer-motion';
import { 
  Search, MapPin, Calendar, Users, IndianRupee, ArrowRight,
  TrendingUp, Leaf, ShieldCheck, Sparkles, Filter, ChevronLeft, ChevronRight, Star, CheckCircle2
} from 'lucide-react';
import VendorCard from '../components/VendorCard';
import VendorComparisonPanel from '../components/VendorComparisonPanel';

const CATEGORIES = [
  { name: 'All Vendors', icon: '🌟' },
  { name: 'Caterers', icon: '🍲' },
  { name: 'Decorators', icon: '✨' },
  { name: 'Photographers', icon: '📸' },
  { name: 'Venues', icon: '🏰' },
  { name: 'Pandits', icon: '🪔' },
  { name: 'Jewelry Rental', icon: '💎' },
  { name: 'Event Rentals', icon: '🎟️' },
  { name: 'DJ / Sound', icon: '🎵' },
  { name: 'Event Managers', icon: '📋' },
  { name: 'Premium Services', icon: '👑' }
];

const FEATURED_SERVICES = [
  { id: 'fs1', title: 'Pandit Services', desc: 'Expert pandits for ceremonies.', image: 'https://images.unsplash.com/photo-1582560475093-ba66accbc424?w=500&q=80', type: 'Pandits' },
  { id: 'fs2', title: 'Jewelry Rentals', desc: 'Exquisite bridal collections.', image: 'https://images.unsplash.com/photo-1599643477874-c11fe6bc7d01?w=500&q=80', type: 'Jewelry Rental' },
  { id: 'fs3', title: 'Bulk Food Ordering', desc: 'Quality meals for large groups.', image: 'https://images.unsplash.com/photo-1555244162-803834f70033?w=500&q=80', type: 'Caterers' },
  { id: 'fs4', title: 'Event Equipment', desc: 'Sound, light, & stage rentals.', image: 'https://images.unsplash.com/photo-1516450360452-9312f5e86fc7?w=500&q=80', type: 'Event Rentals' },
];

const EVENT_PACKAGES = [
  { id: 'p1', title: 'Wedding Package', desc: 'Venue + Decor + Catering', price: '2,50,000', vendors: 4, image: 'https://images.unsplash.com/photo-1519225421980-715cb0215aed?w=800&q=80' },
  { id: 'p2', title: 'Birthday Package', desc: 'Decor + Cake + Photo', price: '45,000', vendors: 3, image: 'https://images.unsplash.com/photo-1464347601390-25e2842a3917?w=800&q=80' },
  { id: 'p3', title: 'Corporate Gala', desc: 'Venue + Catering + AV', price: '1,20,000', vendors: 3, image: 'https://images.unsplash.com/photo-1511795409834-ef04bbd61622?w=800&q=80' },
  { id: 'p4', title: 'Baby Shower', desc: 'Decor + Snack Buffet', price: '25,000', vendors: 2, image: 'https://images.unsplash.com/photo-1530103862676-de8892ebeea6?w=800&q=80' },
];

const MOCK_VENDORS = [
  { id: 1, name: 'Royal Caterers', type: 'Caterers', rating: 4.8, reviewsCount: 156, location: 'Pune', startingPrice: 500, verified: true, negotiable: true, availabilityStatus: 'Available', image: 'https://images.unsplash.com/photo-1555244162-803834f70033?w=500&q=80', isPremium: true, maxCapacity: 1000 },
  { id: 2, name: 'Elite Elements Decor', type: 'Decorators', rating: 4.9, reviewsCount: 89, location: 'Mumbai', startingPrice: 15000, verified: true, negotiable: false, availabilityStatus: 'Limited', image: 'https://images.unsplash.com/photo-1464366400600-7168b8af9bc3?w=500&q=80', isPremium: false, maxCapacity: 500 },
  { id: 3, name: 'Capture Moments', type: 'Photographers', rating: 4.7, reviewsCount: 210, location: 'Delhi', startingPrice: 25000, verified: false, negotiable: true, availabilityStatus: 'Available', image: 'https://images.unsplash.com/photo-1511285560929-80b456fea0bc?w=500&q=80', isPremium: true, maxCapacity: 0 },
  { id: 4, name: 'Glamour Touch', type: 'Makeup Artists', rating: 4.6, reviewsCount: 45, location: 'Pune', startingPrice: 12000, verified: true, negotiable: true, availabilityStatus: 'Available', image: 'https://images.unsplash.com/photo-1487412720507-e7ab37603c6f?w=500&q=80', isPremium: false, maxCapacity: 50 },
  { id: 5, name: 'Beat Drop DJ', type: 'DJ / Sound', rating: 4.5, reviewsCount: 112, location: 'Pune', startingPrice: 10000, verified: false, negotiable: false, availabilityStatus: 'Booked', image: 'https://images.unsplash.com/photo-1516450360452-9312f5e86fc7?w=500&q=80', isPremium: false, maxCapacity: 2000 },
  { id: 6, name: 'Grand Palace', type: 'Venues', rating: 4.9, reviewsCount: 340, location: 'Pune', startingPrice: 50000, verified: true, negotiable: true, availabilityStatus: 'Limited', image: 'https://images.unsplash.com/photo-1519167758481-83f550bb49b3?w=500&q=80', isPremium: true, maxCapacity: 5000 },
  { id: 7, name: 'Ved Pathshala', type: 'Pandits', rating: 4.9, reviewsCount: 120, location: 'Pune', startingPrice: 5000, verified: true, negotiable: false, availabilityStatus: 'Available', image: 'https://images.unsplash.com/photo-1582560475093-ba66accbc424?w=500&q=80', isPremium: false, maxCapacity: 100 },
  { id: 8, name: 'Gold Grace Rentals', type: 'Jewelry Rental', rating: 4.7, reviewsCount: 65, location: 'Mumbai', startingPrice: 3000, verified: true, negotiable: true, availabilityStatus: 'Available', image: 'https://images.unsplash.com/photo-1599643477874-c11fe6bc7d01?w=500&q=80', isPremium: true, maxCapacity: 0 },
];

export default function Vendors() {
  const [searchParams, setSearchParams] = useSearchParams();
  const navigate = useNavigate();
  
  const [activeCategory, setActiveCategory] = useState(searchParams.get('type') || 'All Vendors');
  const [searchQuery, setSearchQuery] = useState('');
  const [locationStr, setLocationStr] = useState('');
  const [guestCount, setGuestCount] = useState('');
  const [budgetRange, setBudgetRange] = useState(500000);
  
  const [vendorsToCompare, setVendorsToCompare] = useState([]);
  const packagesRef = useRef(null);
  const categoriesRef = useRef(null);

  const scrollContainer = (ref, dir) => {
    if (ref.current) {
      ref.current.scrollBy({ left: dir * 300, behavior: 'smooth' });
    }
  };

  const handleCategorySelect = (catName) => {
     setActiveCategory(catName);
     setSearchParams({ type: catName });
  };

  const handleCompare = (vendor) => {
    setVendorsToCompare(prev => {
      if (prev.find(v => v.id === vendor.id)) return prev.filter(v => v.id !== vendor.id);
      if (prev.length >= 3) return prev;
      return [...prev, vendor];
    });
  };

  const filteredVendors = MOCK_VENDORS.filter(vendor => {
    if (activeCategory !== 'All Vendors' && vendor.type !== activeCategory) return false;
    if (searchQuery && !vendor.name.toLowerCase().includes(searchQuery.toLowerCase())) return false;
    if (locationStr && !vendor.location.toLowerCase().includes(locationStr.toLowerCase())) return false;
    if (guestCount && vendor.maxCapacity > 0 && vendor.maxCapacity < parseInt(guestCount)) return false;
    if (vendor.startingPrice > budgetRange) return false;
    return true;
  });

  return (
    <div className="bg-[#FAF9F6] min-h-screen pb-32">
      
      {/* 1. Smart Vendor Search Section */}
      <section className="bg-brand-cream-light/30 pt-32 pb-8 border-b border-brand-cream/50">
        <div className="container mx-auto px-6">
          <div className="max-w-6xl mx-auto">
            <h1 className="text-4xl md:text-5xl font-black text-brand-brown mb-8 tracking-tight text-center">
              Discover the <span className="text-brand-orange">Best Event Vendors</span>
            </h1>

            <div className="bg-white rounded-3xl shadow-[0_20px_40px_-15px_rgba(99,39,19,0.05)] border border-brand-cream p-4">
               <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-5 gap-4">
                  {/* Search */}
                  <div className="relative flex items-center bg-gray-50 rounded-2xl px-4 py-3 border border-transparent hover:border-brand-orange/20 transition-colors">
                     <Search size={18} className="text-brand-orange shrink-0 mr-3" />
                     <input 
                       type="text" 
                       value={searchQuery}
                       onChange={(e) => setSearchQuery(e.target.value)}
                       placeholder="Services / Vendors" 
                       className="bg-transparent border-none outline-none w-full font-bold text-brand-brown text-sm"
                     />
                  </div>
                  {/* Location */}
                  <div className="relative flex items-center bg-gray-50 rounded-2xl px-4 py-3 border border-transparent hover:border-brand-orange/20 transition-colors">
                     <MapPin size={18} className="text-brand-orange shrink-0 mr-3" />
                     <input 
                       type="text" 
                       value={locationStr}
                       onChange={(e) => setLocationStr(e.target.value)}
                       placeholder="Location" 
                       className="bg-transparent border-none outline-none w-full font-bold text-brand-brown text-sm"
                     />
                  </div>
                  {/* Date */}
                  <div className="relative flex items-center bg-gray-50 rounded-2xl px-4 py-3 border border-transparent hover:border-brand-orange/20 transition-colors">
                     <Calendar size={18} className="text-brand-orange shrink-0 mr-3" />
                     <input type="date" className="bg-transparent border-none outline-none w-full font-bold text-brand-brown text-sm uppercase" />
                  </div>
                  {/* Guest & Budget */}
                  <div className="relative flex items-center bg-gray-50 rounded-2xl px-4 py-3 border border-transparent hover:border-brand-orange/20 transition-colors col-span-1 lg:col-span-2">
                     <Users size={18} className="text-brand-orange shrink-0 mr-3" />
                     <input 
                       type="number" 
                       value={guestCount}
                       onChange={(e) => setGuestCount(e.target.value)}
                       placeholder="Guests" 
                       className="bg-transparent border-none outline-none w-[80px] font-bold text-brand-brown text-sm md:border-r border-gray-300 md:mr-3"
                     />
                     <div className="hidden md:flex items-center flex-1 ml-2">
                        <IndianRupee size={16} className="text-brand-orange shrink-0 mr-2" />
                        <span className="text-xs font-bold text-brand-brown shrink-0 mr-2">Budget: ₹{(budgetRange/1000).toFixed(0)}k</span>
                        <input 
                          type="range" min="0" max="500000" step="5000" 
                          value={budgetRange} onChange={(e)=>setBudgetRange(e.target.value)}
                          className="w-full accent-brand-orange"
                        />
                     </div>
                  </div>
               </div>
               <div className="mt-4 flex md:hidden items-center bg-gray-50 rounded-2xl px-4 py-3">
                  <IndianRupee size={16} className="text-brand-orange mr-2" />
                  <span className="text-xs font-bold text-brand-brown mr-2">Budget: ₹{(budgetRange/1000).toFixed(0)}k</span>
                  <input type="range" min="0" max="500000" step="5000" value={budgetRange} onChange={(e)=>setBudgetRange(e.target.value)} className="w-full accent-brand-orange" />
               </div>
               <button className="w-full mt-4 bg-brand-orange text-white py-4 rounded-2xl font-black uppercase tracking-wider hover:bg-brand-orange-dark active:scale-[0.99] transition-all flex items-center justify-center gap-2 shadow-lg shadow-brand-orange/20">
                 Find Vendors <ArrowRight size={18} />
               </button>
            </div>
          </div>
        </div>
      </section>

      {/* 2. Category Explorer (Horizontal Scroll) */}
      <section className="bg-white border-b border-brand-cream sticky top-[72px] z-30 shadow-sm">
        <div className="container mx-auto px-6 py-4 relative group">
           <button onClick={() => scrollContainer(categoriesRef, -1)} className="absolute left-2 top-1/2 -translate-y-1/2 z-10 bg-white shadow-md border border-brand-cream rounded-full p-1 opacity-0 group-hover:opacity-100 transition-opacity hidden md:block">
             <ChevronLeft size={20} className="text-brand-brown" />
           </button>
           <div ref={categoriesRef} className="flex space-x-6 overflow-x-auto no-scrollbar scroll-smooth items-center px-4">
             {CATEGORIES.map(cat => (
               <button 
                 key={cat.name}
                 onClick={() => handleCategorySelect(cat.name)}
                 className={`flex flex-col items-center shrink-0 w-[80px] gap-2 pb-2 border-b-2 transition-colors ${activeCategory === cat.name ? 'border-brand-orange' : 'border-transparent hover:border-brand-cream-dark'}`}
               >
                 <div className={`text-2xl w-12 h-12 flex items-center justify-center rounded-full transition-colors ${activeCategory === cat.name ? 'bg-brand-orange/10' : 'bg-gray-50'}`}>
                   {cat.icon}
                 </div>
                 <span className={`text-[10px] uppercase tracking-wider font-bold text-center ${activeCategory === cat.name ? 'text-brand-orange' : 'text-brand-brown-light'}`}>
                   {cat.name}
                 </span>
               </button>
             ))}
           </div>
           <button onClick={() => scrollContainer(categoriesRef, 1)} className="absolute right-2 top-1/2 -translate-y-1/2 z-10 bg-white shadow-md border border-brand-cream rounded-full p-1 opacity-0 group-hover:opacity-100 transition-opacity hidden md:block">
             <ChevronRight size={20} className="text-brand-brown" />
           </button>
        </div>
      </section>

      <div className="container mx-auto px-6 mt-10">
        
        {/* 3. Featured Services Section */}
        {activeCategory === 'All Vendors' && !searchQuery && (
          <section className="mb-16">
             <h2 className="text-2xl font-black text-brand-brown mb-6">Discover Featured Services</h2>
             <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
                {FEATURED_SERVICES.map(service => (
                  <div key={service.id} className="group relative h-48 rounded-2xl overflow-hidden cursor-pointer shadow-sm hover:shadow-xl transition-all" onClick={() => handleCategorySelect(service.type)}>
                    <div className="absolute inset-0 bg-cover bg-center transition-transform duration-700 group-hover:scale-105" style={{ backgroundImage: `url(${service.image})` }} />
                    <div className="absolute inset-0 bg-gradient-to-t from-black/80 via-black/30 to-transparent" />
                    <div className="absolute bottom-0 left-0 p-5 w-full">
                       <h3 className="text-white text-xl font-black mb-1">{service.title}</h3>
                       <p className="text-white/80 text-xs font-medium">{service.desc}</p>
                    </div>
                  </div>
                ))}
             </div>
          </section>
        )}

        {/* 4. Vendor Marketplace Grid */}
        <section className="mb-16">
           <div className="flex items-center justify-between mb-8">
              <div>
                <h2 className="text-3xl font-black text-brand-brown">{activeCategory}</h2>
                <p className="text-brand-brown-light text-sm font-medium mt-1">Showing {filteredVendors.length} vendors based on your search</p>
              </div>
              <button className="flex items-center gap-2 bg-white border border-brand-cream shadow-sm px-4 py-2 rounded-xl text-sm font-bold text-brand-brown hover:bg-gray-50">
                <Filter size={16} /> Filters
              </button>
           </div>

           {filteredVendors.length > 0 ? (
             <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-6">
               {filteredVendors.map((vendor, i) => (
                 <VendorCard 
                    key={vendor.id} 
                    vendor={vendor} 
                    index={i} 
                    onCompare={handleCompare}
                    isCompared={vendorsToCompare.some(v => v.id === vendor.id)}
                 />
               ))}
             </div>
           ) : (
             <div className="text-center py-20 bg-white rounded-3xl border border-brand-cream">
               <div className="text-6xl mb-4">🔍</div>
               <h3 className="text-2xl font-black text-brand-brown mb-2">No Vendors Found</h3>
               <p className="text-brand-brown-light text-sm">We couldn't find any vendors matching your criteria. Try adjusting your filters.</p>
               <button onClick={() => {setSearchQuery(''); setBudgetRange(500000); handleCategorySelect('All Vendors');}} className="mt-6 px-6 py-2 bg-brand-cream text-brand-brown font-bold rounded-xl">Clear All Filters</button>
             </div>
           )}
        </section>

        {/* 5. Event Packages Section */}
        <section className="mb-20">
           <div className="flex items-center justify-between mb-8">
              <div>
                <h2 className="text-2xl font-black text-brand-brown">Curated Event Packages</h2>
                <p className="text-brand-brown-light text-sm font-medium mt-1">Book multiple services together and save time & money.</p>
              </div>
              <div className="flex gap-2">
                 <button onClick={() => scrollContainer(packagesRef, -1)} className="p-2 border border-brand-cream rounded-full bg-white hover:bg-gray-50"><ChevronLeft size={20} /></button>
                 <button onClick={() => scrollContainer(packagesRef, 1)} className="p-2 border border-brand-cream rounded-full bg-white hover:bg-gray-50"><ChevronRight size={20} /></button>
              </div>
           </div>
           
           <div ref={packagesRef} className="flex gap-6 overflow-x-auto no-scrollbar scroll-smooth pb-4 px-2 -mx-2">
              {EVENT_PACKAGES.map((pkg, i) => (
                 <motion.div 
                   key={pkg.id}
                   initial={{ opacity: 0, x: 20 }}
                   whileInView={{ opacity: 1, x: 0 }}
                   viewport={{ once: true }}
                   transition={{ delay: i * 0.1 }}
                   className="min-w-[300px] md:min-w-[350px] bg-white rounded-2xl border border-brand-cream shadow-sm overflow-hidden flex flex-col group cursor-pointer"
                 >
                    <div className="h-40 bg-cover bg-center overflow-hidden" style={{ backgroundImage: `url(${pkg.image})` }}>
                       <div className="w-full h-full bg-black/20 group-hover:bg-black/10 transition-colors" />
                    </div>
                    <div className="p-5">
                       <h3 className="text-lg font-black text-brand-brown">{pkg.title}</h3>
                       <p className="text-xs font-bold text-brand-orange uppercase tracking-wider mb-4">{pkg.desc}</p>
                       <div className="flex items-center justify-between">
                          <div className="flex flex-col">
                            <span className="text-[10px] text-brand-brown-light uppercase font-bold">Package Price</span>
                            <span className="text-xl font-black text-brand-brown">₹{pkg.price}</span>
                          </div>
                          <div className="bg-brand-cream px-3 py-1.5 rounded-lg text-xs font-bold text-brand-brown">
                             {pkg.vendors} Vendors
                          </div>
                       </div>
                    </div>
                 </motion.div>
              ))}
           </div>
        </section>

        {/* 6. Partner Network Section */}
        <section className="mb-20 bg-white rounded-3xl p-10 border border-brand-cream text-center shadow-sm">
           <h2 className="text-2xl font-black text-brand-brown mb-2">Our Premium Partner Network</h2>
           <p className="text-brand-brown-light text-sm font-medium mb-10 max-w-2xl mx-auto">We've partnered with the best venues, studios, and shops in the city to guarantee quality and reliability for your event.</p>
           
           <div className="flex flex-wrap justify-center items-center gap-10 md:gap-20 opacity-50 grayscale hover:grayscale-0 transition-all duration-700">
             {/* Note: Replacing logos with styled text for visual demo since image urls might fail */}
             {['The Taj Hotels', 'JW Marriott', 'Sabyasachi Decor', 'Kalyan Jewellers', 'Bharat Sound', 'Pune Pandits Assoc.'].map((partner, i) => (
               <div key={i} className="text-xl md:text-2xl font-black text-brand-brown tracking-tighter hover:text-brand-orange transition-colors cursor-pointer">
                 {partner}
               </div>
             ))}
           </div>
        </section>

        {/* 7. Trust & Safety Section */}
        <section className="mb-20 bg-brand-brown rounded-3xl p-12 text-white relative overflow-hidden">
           <div className="absolute -right-20 -top-20 w-64 h-64 bg-brand-orange rounded-full blur-3xl opacity-20 pointer-events-none" />
           <div className="absolute -left-20 -bottom-20 w-64 h-64 bg-brand-yellow rounded-full blur-3xl opacity-10 pointer-events-none" />
           
           <div className="grid grid-cols-1 md:grid-cols-3 gap-10 relative z-10">
              <div className="flex flex-col items-center text-center">
                 <div className="w-16 h-16 bg-white/10 rounded-2xl flex items-center justify-center mb-6 backdrop-blur-sm border border-white/10">
                   <ShieldCheck className="text-brand-orange-light" size={32} />
                 </div>
                 <h3 className="text-3xl font-black mb-2">500+</h3>
                 <p className="text-sm font-bold uppercase tracking-widest text-white/60 mb-2">Verified Vendors</p>
                 <p className="text-xs text-white/40 max-w-[200px]">Every vendor is strictly vetted for quality and reliability.</p>
              </div>
              <div className="flex flex-col items-center text-center">
                 <div className="w-16 h-16 bg-white/10 rounded-2xl flex items-center justify-center mb-6 backdrop-blur-sm border border-white/10">
                   <TrendingUp className="text-brand-yellow" size={32} />
                 </div>
                 <h3 className="text-3xl font-black mb-2">2000+</h3>
                 <p className="text-sm font-bold uppercase tracking-widest text-white/60 mb-2">Events Managed</p>
                 <p className="text-xs text-white/40 max-w-[200px]">Successfully handled events of all sizes across the country.</p>
              </div>
              <div className="flex flex-col items-center text-center">
                 <div className="w-16 h-16 bg-white/10 rounded-2xl flex items-center justify-center mb-6 backdrop-blur-sm border border-white/10">
                   <Star className="text-emerald-400" size={32} />
                 </div>
                 <h3 className="text-3xl font-black mb-2">4.8/5</h3>
                 <p className="text-sm font-bold uppercase tracking-widest text-white/60 mb-2">Average Rating</p>
                 <p className="text-xs text-white/40 max-w-[200px]">Consistent 5-star experiences rated by verified customers.</p>
              </div>
           </div>
        </section>

        {/* 8. Eco-Friendly Commitment Section */}
        <section className="bg-emerald-50 rounded-3xl p-10 flex flex-col md:flex-row items-center justify-between gap-8 border border-emerald-100">
           <div className="flex-1">
             <div className="inline-flex items-center gap-2 bg-emerald-100 text-emerald-800 px-3 py-1 rounded-full text-[10px] font-black uppercase tracking-widest mb-4">
                <Leaf size={12} /> Ram Pulse Cares
             </div>
             <h2 className="text-3xl font-black text-emerald-900 mb-4">We Celebrate Responsibly.</h2>
             <p className="text-emerald-800/70 text-sm font-medium max-w-lg mb-6">
               We're committed to making events sustainable. From reducing food waste with our catering partners to promoting eco-friendly decor, your celebrations shouldn't cost the earth.
             </p>
             <ul className="flex flex-col gap-2">
               {['Zero-plastic policies', 'Surplus food donation drives', 'Locally sourced floral decor'].map((item, i) => (
                 <li key={i} className="flex items-center gap-2 text-sm font-bold text-emerald-900"><CheckCircle2 size={16} className="text-emerald-500" /> {item}</li>
               ))}
             </ul>
           </div>
           <div className="flex-1 w-full flex justify-center">
              <div className="w-48 h-48 md:w-64 md:h-64 bg-emerald-200 rounded-full relative overflow-hidden flex items-center justify-center">
                 {/* Soft illustration placeholder */}
                 <Leaf size={100} className="text-emerald-600/30" />
                 <div className="absolute inset-0 bg-[url('https://www.transparenttextures.com/patterns/natural-paper.png')] mix-blend-multiply opacity-50" />
              </div>
           </div>
        </section>

      </div>

      <VendorComparisonPanel 
         vendors={vendorsToCompare} 
         onRemove={(id) => setVendorsToCompare(prev => prev.filter(v => v.id !== id))}
         onClear={() => setVendorsToCompare([])}
      />
    </div>
  );
}
