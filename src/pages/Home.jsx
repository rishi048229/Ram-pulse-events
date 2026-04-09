import React, { useState, useEffect } from 'react';
import { motion, AnimatePresence, useScroll, useTransform } from 'framer-motion';
import { 
  Calendar, Users, Sparkles, TrendingUp, CheckCircle, MessageSquare, 
  Leaf, Package, Clock, Wallet, Heart, ArrowRight, MapPin, 
  ShieldCheck, Star, Search, Filter, Phone, Mail, Award,
  Globe, Zap, ChevronRight, Calculator, ListChecks
} from 'lucide-react';
import { useNavigate } from 'react-router-dom';
import PopupAssistant from '../components/PopupAssistant';
import VendorCard from '../components/VendorCard';

// --- MOCK DATA ---
const EVENT_TYPES = [
  { id: 'wedding', label: 'Wedding', icon: <Heart className="w-8 h-8" />, color: 'bg-red-50 text-red-500', members: '100 - 2000' },
  { id: 'birthday', label: 'Birthday', icon: <Sparkles className="w-8 h-8" />, color: 'bg-blue-50 text-blue-500', members: '20 - 200' },
  { id: 'corporate', label: 'Corporate', icon: <Award className="w-8 h-8" />, color: 'bg-indigo-50 text-indigo-500', members: '50 - 1000' },
  { id: 'religious', label: 'Religious', icon: <Zap className="w-8 h-8" />, color: 'bg-amber-50 text-amber-500', members: '100 - 5000' },
];

const MOCK_VENDORS = [
  { id: 1, name: 'Royal Caterers', type: 'Caterers', rating: 4.8, reviewsCount: 156, location: 'Kothrud, Pune', startingPrice: 500, verified: true, negotiable: true, availabilityStatus: 'Available', image: 'https://images.unsplash.com/photo-1555244162-803834f70033?w=800&q=80' },
  { id: 2, name: 'Elite Decorators', type: 'Decorators', rating: 4.9, reviewsCount: 89, location: 'Baner, Pune', startingPrice: 25000, verified: true, negotiable: false, availabilityStatus: 'Available', image: 'https://images.unsplash.com/photo-1464366400600-7168b8af9bc3?w=800&q=80' },
  { id: 3, name: 'Frame It Perfectly', type: 'Photographers', rating: 4.7, reviewsCount: 210, location: 'Viman Nagar, Pune', startingPrice: 45000, verified: true, negotiable: true, availabilityStatus: 'Limited', image: 'https://images.unsplash.com/photo-1511285560929-80b456fea0bc?w=800&q=80' },
  { id: 4, name: 'The Grand Ballroom', type: 'Venues', rating: 4.6, reviewsCount: 45, location: 'Hinjewadi, Pune', startingPrice: 150000, verified: true, negotiable: false, availabilityStatus: 'Available', image: 'https://images.unsplash.com/photo-1519167758481-83f550bb49b3?w=800&q=80' },
];

const PACKAGES = [
  { 
    title: 'Dream Wedding Bundle', 
    price: '₹2,50,000', 
    type: 'Wedding',
    features: ['Premium Venue Selection', 'Full Catering (up to 200)', 'Bridal Makeup', 'Photography & Cinema'],
    popular: true
  },
  { 
    title: 'Birthday Blast', 
    price: '₹15,000', 
    type: 'Birthday',
    features: ['Themed Decoration', 'Cake & Snacks', 'Magic Show / DJ', 'Games Coordinator'],
    popular: false
  },
  { 
    title: 'Corporate Excellence', 
    price: '₹75,000', 
    type: 'Corporate',
    features: ['AV & Sound Setup', 'Lunch Buffet', 'Registration Management', 'Stage & Branding'],
    popular: false
  }
];

const STATS = [
  { label: 'Verified Vendors', value: '500+', icon: <ShieldCheck className="w-6 h-6" /> },
  { label: 'Events Completed', value: '1,200+', icon: <CheckCircle className="w-6 h-6" /> },
  { label: 'Average Rating', value: '4.9/5', icon: <Star className="w-6 h-6" /> },
  { label: 'Eco-Points Earned', value: '25k', icon: <Leaf className="w-6 h-6" /> },
];

export default function Home() {
  const navigate = useNavigate();
  const [showAssistant, setShowAssistant] = useState(true);
  const [activeEventType, setActiveEventType] = useState('wedding');
  
  // Form State for AI Planner
  const [plannerData, setPlannerData] = useState({
    type: '',
    location: '',
    guestsCount: '',
    budget: '',
    date: ''
  });

  const { scrollYProgress } = useScroll();
  const backgroundY = useTransform(scrollYProgress, [0, 1], ['0%', '20%']);

  // --- ANIMATION VARIANTS ---
  const fadeIn = {
    hidden: { opacity: 0, y: 20 },
    visible: { opacity: 1, y: 0, transition: { duration: 0.6, ease: "easeOut" } }
  };

  const staggerContainer = {
    hidden: { opacity: 0 },
    visible: {
      opacity: 1,
      transition: { staggerChildren: 0.1 }
    }
  };

  return (
    <div className="bg-[#FAF9F6] selection:bg-brand-orange selection:text-white">
      {/* 1. HERO SECTION */}
      <section className="relative min-h-screen flex items-center pt-20 overflow-hidden">
        {/* Decorative Background Elements */}
        <div className="absolute top-0 left-0 w-full h-full -z-10 bg-[radial-gradient(circle_at_70%_30%,#FDE3CF_0%,#FAF9F6_100%)]" />
        <motion.div 
          style={{ y: backgroundY }}
          className="absolute -top-24 -right-24 w-[40vw] h-[40vw] bg-brand-orange/5 rounded-full blur-[100px]" 
        />
        <motion.div 
          style={{ y: backgroundY }}
          className="absolute bottom-0 -left-24 w-[30vw] h-[30vw] bg-brand-yellow/5 rounded-full blur-[80px]" 
        />

        <div className="container mx-auto px-6 grid grid-cols-1 lg:grid-cols-2 gap-12 items-center">
          <motion.div 
            initial="hidden" 
            animate="visible" 
            variants={staggerContainer}
            className="text-left"
          >
            <motion.div variants={fadeIn} className="inline-flex items-center gap-2 bg-brand-orange/10 px-4 py-2 rounded-full text-brand-orange font-black text-xs uppercase tracking-widest mb-6">
              <Sparkles size={14} /> The Future of Event Planning is Here
            </motion.div>
            <motion.h1 variants={fadeIn} className="text-6xl md:text-8xl font-black text-brand-brown leading-[0.9] mb-8 tracking-tighter">
              Plan <span className="text-brand-orange">Events</span> <br /> Without The Stress.
            </motion.h1>
            <motion.p variants={fadeIn} className="text-xl text-brand-brown-light font-medium max-w-lg mb-12 leading-relaxed">
              Discover verified vendors, manage your guest list, and track your budget—all in one place. Your dream event is one click away.
            </motion.p>
            <motion.div variants={fadeIn} className="flex flex-wrap gap-4">
              <button 
                onClick={() => navigate('/plan')}
                className="px-10 py-5 bg-brand-orange text-white font-black uppercase tracking-widest rounded-2xl hover:bg-brand-orange-dark transition-all transform hover:-translate-y-1 shadow-xl shadow-brand-orange/20 flex items-center gap-3"
              >
                Start Planning <ArrowRight size={20} />
              </button>
              <button 
                onClick={() => navigate('/vendors')}
                className="px-10 py-5 bg-white text-brand-brown border-2 border-brand-cream font-black uppercase tracking-widest rounded-2xl hover:border-brand-orange transition-all transform hover:-translate-y-1"
              >
                Explore Vendors
              </button>
            </motion.div>
          </motion.div>

          <motion.div 
            initial={{ opacity: 0, x: 50 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ duration: 1, delay: 0.3 }}
            className="relative hidden lg:block"
          >
            <div className="relative z-10 rounded-[3rem] overflow-hidden shadow-2xl border-8 border-white">
              <img 
                src="https://images.unsplash.com/photo-1511795409834-ef04bbd61622?w=800&q=80" 
                alt="Event Celebration" 
                className="w-full h-auto object-cover scale-105"
              />
            </div>
            {/* Float Cards */}
            <motion.div 
              animate={{ y: [0, -20, 0] }}
              transition={{ repeat: Infinity, duration: 4, ease: "easeInOut" }}
              className="absolute -top-10 -left-10 bg-white p-6 rounded-3xl shadow-2xl z-20 flex items-center gap-4"
            >
              <div className="w-12 h-12 bg-emerald-100 rounded-full flex items-center justify-center text-emerald-600">
                <CheckCircle />
              </div>
              <div>
                <div className="text-xs font-black uppercase text-brand-brown-light">Vendor booked</div>
                <div className="font-bold text-brand-brown">Royal Caterers</div>
              </div>
            </motion.div>
            <motion.div 
              animate={{ y: [0, 20, 0] }}
              transition={{ repeat: Infinity, duration: 5, ease: "easeInOut", delay: 1 }}
              className="absolute -bottom-10 -right-10 bg-white p-6 rounded-3xl shadow-2xl z-20 flex items-center gap-4"
            >
              <div className="w-12 h-12 bg-brand-orange/10 rounded-full flex items-center justify-center text-brand-orange">
                <Users />
              </div>
              <div>
                <div className="text-xs font-black uppercase text-brand-brown-light">RSVPs Received</div>
                <div className="font-bold text-brand-brown">142 / 200</div>
              </div>
            </motion.div>
          </motion.div>
        </div>
      </section>

      {/* 2. SMART EVENT STARTER */}
      <section className="py-32 container mx-auto px-6">
        <motion.div 
          initial="hidden"
          whileInView="visible"
          viewport={{ once: true }}
          variants={fadeIn}
          className="text-center mb-16"
        >
          <h2 className="text-4xl font-black text-brand-brown mb-4 tracking-tight">What are we celebrating today?</h2>
          <p className="text-brand-brown-light font-medium">Select your event type to see tailored planning magic.</p>
        </motion.div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-8">
          {EVENT_TYPES.map((type) => (
            <motion.div
              key={type.id}
              whileHover={{ y: -10 }}
              onClick={() => setActiveEventType(type.id)}
              className={`p-10 rounded-[2.5rem] cursor-pointer transition-all border-2 ${
                activeEventType === type.id 
                ? 'bg-white border-brand-orange shadow-2xl' 
                : 'bg-brand-cream/20 border-transparent grayscale hover:grayscale-0'
              }`}
            >
              <div className={`w-16 h-16 rounded-2xl ${type.color} flex items-center justify-center mb-8 shadow-sm`}>
                {type.icon}
              </div>
              <h3 className="text-2xl font-black text-brand-brown mb-2">{type.label}</h3>
              <p className="text-sm font-medium text-brand-brown-light mb-6 opacity-70">Capacity: {type.members}</p>
              <div className="flex items-center gap-2 text-brand-orange font-bold text-xs uppercase tracking-widest">
                Explore <ChevronRight size={14} />
              </div>
            </motion.div>
          ))}
        </div>
      </section>

      {/* 3. AI EVENT PLANNER (FORM) */}
      <section className="py-24 relative">
        <div className="container mx-auto px-6">
          <motion.div 
            initial={{ opacity: 0, scale: 0.9 }}
            whileInView={{ opacity: 1, scale: 1 }}
            viewport={{ once: true }}
            className="bg-brand-brown rounded-[3rem] p-12 lg:p-20 text-white relative overflow-hidden shadow-2xl"
          >
            {/* Background Pattern */}
            <div className="absolute top-0 right-0 w-1/2 h-full bg-gradient-to-l from-white/5 to-transparent pointer-events-none" />
            
            <div className="relative z-10 grid grid-cols-1 lg:grid-cols-[1fr_1.5fr] gap-16 items-center">
              <div>
                <div className="w-16 h-16 bg-brand-orange rounded-2xl flex items-center justify-center mb-8 shadow-lg">
                  <Sparkles className="text-white" />
                </div>
                <h2 className="text-4xl lg:text-5xl font-black mb-6 tracking-tight">AI Event <br /> Assistant</h2>
                <p className="text-brand-cream/60 font-medium leading-relaxed mb-8">
                  Input your vision, and our AI will suggest the best sequence of planning, top-rated vendors, and a budget forecast instantly.
                </p>
                <ul className="space-y-4">
                  {['Personalized Vendor Picks', 'Timeline Optimization', 'Budget Analysis'].map((item, i) => (
                    <li key={i} className="flex items-center gap-3 font-bold text-sm">
                      <CheckCircle size={18} className="text-emerald-400" /> {item}
                    </li>
                  ))}
                </ul>
              </div>

              <div className="bg-white/10 backdrop-blur-xl rounded-[2rem] p-8 lg:p-12 border border-white/20">
                <div className="grid grid-cols-1 md:grid-cols-2 gap-6 mb-8">
                  <div className="space-y-2">
                    <label className="text-[10px] uppercase font-black tracking-widest text-brand-cream/50 ml-2">Event Type</label>
                    <div className="relative">
                       <Search className="absolute left-4 top-1/2 -translate-y-1/2 text-brand-cream/40" size={18} />
                       <input 
                         type="text" 
                         placeholder="e.g. Dream Wedding" 
                         className="w-full bg-white/5 border border-white/10 rounded-xl py-4 pl-12 pr-4 text-white placeholder:text-white/20 focus:outline-none focus:border-brand-orange transition-all"
                       />
                    </div>
                  </div>
                  <div className="space-y-2">
                    <label className="text-[10px] uppercase font-black tracking-widest text-brand-cream/50 ml-2">Location</label>
                    <div className="relative">
                       <MapPin className="absolute left-4 top-1/2 -translate-y-1/2 text-brand-cream/40" size={18} />
                       <input 
                         type="text" 
                         placeholder="Pune, Maharashtra" 
                         className="w-full bg-white/5 border border-white/10 rounded-xl py-4 pl-12 pr-4 text-white placeholder:text-white/20 focus:outline-none focus:border-brand-orange transition-all"
                       />
                    </div>
                  </div>
                  <div className="space-y-2">
                    <label className="text-[10px] uppercase font-black tracking-widest text-brand-cream/50 ml-2">Guest Count</label>
                    <div className="relative">
                       <Users className="absolute left-4 top-1/2 -translate-y-1/2 text-brand-cream/40" size={18} />
                       <input 
                         type="number" 
                         placeholder="e.g. 200" 
                         className="w-full bg-white/5 border border-white/10 rounded-xl py-4 pl-12 pr-4 text-white placeholder:text-white/20 focus:outline-none focus:border-brand-orange transition-all"
                       />
                    </div>
                  </div>
                  <div className="space-y-2">
                    <label className="text-[10px] uppercase font-black tracking-widest text-brand-cream/50 ml-2">Budget Range</label>
                    <div className="relative">
                       <Wallet className="absolute left-4 top-1/2 -translate-y-1/2 text-brand-cream/40" size={18} />
                       <select className="w-full bg-white/5 border border-white/10 rounded-xl py-4 pl-12 pr-4 text-white focus:outline-none focus:border-brand-orange transition-all appearance-none">
                         <option className="bg-brand-brown">Select Budget</option>
                         <option className="bg-brand-brown">Under ₹50k</option>
                         <option className="bg-brand-brown">₹50k - ₹2L</option>
                         <option className="bg-brand-brown">₹2L - ₹10L</option>
                         <option className="bg-brand-brown">₹10L+</option>
                       </select>
                    </div>
                  </div>
                </div>
                <button className="w-full bg-brand-orange text-white py-5 rounded-xl font-black uppercase tracking-[0.2em] shadow-lg shadow-brand-orange/20 hover:scale-[1.02] active:scale-[0.98] transition-all">
                   Get AI Plan Now
                </button>
              </div>
            </div>
          </motion.div>
        </div>
      </section>

      {/* 4, 5, 6 - TOOLS PREVIEW SECTION (Tabbed/Mosaic Layout) */}
      <section className="py-32 container mx-auto px-6">
        <motion.div 
          initial="hidden"
          whileInView="visible"
          viewport={{ once: true }}
          variants={fadeIn}
          className="text-center mb-24"
        >
          <h2 className="text-4xl font-black text-brand-brown mb-4 tracking-tight">Your Control Center</h2>
          <p className="text-brand-brown-light font-medium">Professional tools, designed for you.</p>
        </motion.div>

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8 items-stretch">
          
          {/* 4. Guest Management Preview */}
          <motion.div 
            whileHover={{ y: -5 }}
            className="bg-white rounded-[2.5rem] p-10 border border-brand-cream shadow-sm flex flex-col"
          >
            <div className="flex items-center gap-4 mb-8">
              <div className="p-3 bg-brand-orange/10 rounded-xl text-brand-orange">
                <Users />
              </div>
              <h3 className="text-xl font-black text-brand-brown">Guest Dashboard</h3>
            </div>
            
            <div className="space-y-6 flex-1">
              <div className="bg-[#FAF9F6] p-4 rounded-2xl">
                <div className="flex justify-between text-[10px] font-black uppercase tracking-widest text-brand-brown-light mb-2">
                  <span>RSVP Progress</span>
                  <span className="text-brand-orange">72%</span>
                </div>
                <div className="w-full h-2 bg-brand-cream rounded-full overflow-hidden">
                  <motion.div 
                    initial={{ width: 0 }}
                    whileInView={{ width: '72%' }}
                    transition={{ duration: 1, delay: 0.5 }}
                    className="h-full bg-brand-orange" 
                  />
                </div>
              </div>

              <div className="space-y-3">
                {[
                  { name: 'Amit & Family', status: 'Accepted', color: 'bg-emerald-50 text-emerald-600' },
                  { name: 'Rohan Sharma', status: 'Pending', color: 'bg-yellow-50 text-yellow-600' },
                  { name: 'Sonal Verma', status: 'Accepted', color: 'bg-emerald-50 text-emerald-600' },
                ].map((guest, i) => (
                  <div key={i} className="flex justify-between items-center p-3 border border-brand-cream/50 rounded-xl text-sm font-bold text-brand-brown">
                    <span>{guest.name}</span>
                    <span className={`text-[9px] px-2 py-1 rounded-md uppercase tracking-wider ${guest.color}`}>{guest.status}</span>
                  </div>
                ))}
              </div>
            </div>
            
            <button className="mt-8 text-brand-orange font-black text-[10px] uppercase tracking-widest flex items-center gap-2 hover:gap-3 transition-all">
               Manage Guest List <ChevronRight size={14} />
            </button>
          </motion.div>

          {/* 5. Budget Management Preview */}
          <motion.div 
            whileHover={{ y: -5 }}
            className="bg-white rounded-[2.5rem] p-10 border border-brand-cream shadow-sm flex flex-col"
          >
            <div className="flex items-center gap-4 mb-8">
              <div className="p-3 bg-brand-yellow/10 rounded-xl text-brand-yellow">
                <Wallet />
              </div>
              <h3 className="text-xl font-black text-brand-brown">Budgeting</h3>
            </div>
            
            <div className="space-y-4 flex-1">
               <div className="text-center mb-6">
                 <div className="text-[10px] font-black uppercase tracking-widest text-brand-brown-light mb-1">Total Allocated</div>
                 <div className="text-3xl font-black text-brand-brown">₹5,00,000</div>
               </div>
               
               <div className="space-y-2">
                  {[
                    { label: 'Venue & Hotel', used: '₹1.5L', percent: '30%', color: 'bg-brand-brown' },
                    { label: 'Catering', used: '₹1.2L', percent: '24%', color: 'bg-brand-orange' },
                    { label: 'Decor', used: '₹50k', percent: '10%', color: 'bg-brand-yellow' },
                  ].map((item, i) => (
                    <div key={i} className="flex flex-col gap-1.5">
                      <div className="flex justify-between text-xs font-bold text-brand-brown-light">
                        <span>{item.label}</span>
                        <span>{item.used}</span>
                      </div>
                      <div className="w-full h-1.5 bg-brand-cream rounded-full overflow-hidden">
                        <motion.div 
                          initial={{ width: 0 }}
                          whileInView={{ width: item.percent }}
                          transition={{ duration: 1, delay: 0.7 + (i * 0.1) }}
                          className={`h-full ${item.color}`} 
                        />
                      </div>
                    </div>
                  ))}
               </div>
            </div>

            <button className="mt-8 text-brand-orange font-black text-[10px] uppercase tracking-widest flex items-center gap-2 hover:gap-3 transition-all">
               View Budget Planner <ChevronRight size={14} />
            </button>
          </motion.div>

          {/* 6. Event Timeline Preview */}
          <motion.div 
            whileHover={{ y: -5 }}
            className="bg-white rounded-[2.5rem] p-10 border border-brand-cream shadow-sm flex flex-col"
          >
            <div className="flex items-center gap-4 mb-8">
              <div className="p-3 bg-indigo-100 rounded-xl text-indigo-600">
                <Clock />
              </div>
              <h3 className="text-xl font-black text-brand-brown">Live Timeline</h3>
            </div>
            
            <div className="space-y-6 flex-1 relative">
               {/* Line */}
               <div className="absolute left-6 top-2 bottom-2 w-0.5 bg-brand-cream" />
               
               {[
                 { title: 'Vendor Shortlisting', date: '6 Months Left', status: 'Done', color: 'bg-emerald-500' },
                 { title: 'Pre-Wedding Menu Tasting', date: '4 Months Left', status: 'In Progress', color: 'bg-brand-orange' },
                 { title: 'Final Guest List', date: '2 Months Left', status: 'Pending', color: 'bg-brand-cream' },
               ].map((step, i) => (
                 <div key={i} className="relative flex items-center gap-8 pl-10">
                   <div className={`absolute left-[20px] w-3 h-3 rounded-full border-2 border-white shadow-sm -translate-x-1/2 ${step.color}`} />
                   <div>
                     <div className="text-xs font-black text-brand-brown tracking-tight">{step.title}</div>
                     <div className="text-[10px] font-bold text-brand-brown-light uppercase tracking-wider">{step.date}</div>
                   </div>
                 </div>
               ))}
            </div>

            <button className="mt-8 text-brand-orange font-black text-[10px] uppercase tracking-widest flex items-center gap-2 hover:gap-3 transition-all">
               Open Scheduler <ChevronRight size={14} />
            </button>
          </motion.div>

        </div>
      </section>

      {/* 7. VENDOR DISCOVERY PREVIEW */}
      <section className="py-32 bg-brand-brown text-white section-divider">
        <div className="container mx-auto px-6">
          <div className="flex flex-col md:flex-row justify-between items-end mb-16 gap-8">
            <motion.div 
              initial={{ opacity: 0, x: -30 }}
              whileInView={{ opacity: 1, x: 0 }}
              viewport={{ once: true }}
            >
              <h2 className="text-5xl font-black mb-4 tracking-tighter">Top-Tier Vendors</h2>
              <p className="text-brand-cream/40 font-medium">Verified professionals for your exceptional moments.</p>
            </motion.div>
            <motion.button 
              whileHover={{ x: 5 }}
              onClick={() => navigate('/vendors')}
              className="text-brand-orange font-black tracking-[0.2em] text-xs uppercase flex items-center gap-3 bg-white/5 py-3 px-6 rounded-xl hover:bg-white/10"
            >
              View Marketplace <ArrowRight size={14} />
            </motion.button>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-8">
            {MOCK_VENDORS.map((vendor, index) => (
              <VendorCard key={vendor.id} vendor={vendor} index={index} onCompare={() => {}} />
            ))}
          </div>
        </div>
      </section>

      {/* 8. EVENT PACKAGES */}
      <section className="py-32 container mx-auto px-6">
        <motion.div 
          initial="hidden"
          whileInView="visible"
          viewport={{ once: true }}
          variants={fadeIn}
          className="text-center mb-24"
        >
          <div className="inline-flex items-center gap-2 bg-brand-yellow/10 px-4 py-2 rounded-full text-brand-yellow font-black text-xs uppercase tracking-widest mb-4">
            <Package size={14} /> Bundled Excellence
          </div>
          <h2 className="text-4xl font-black text-brand-brown mb-4 tracking-tight">One-Click Experiences</h2>
          <p className="text-brand-brown-light font-medium">Premium curated packages for hassle-free planning.</p>
        </motion.div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-8 max-w-6xl mx-auto">
          {PACKAGES.map((pkg, i) => (
            <motion.div
              key={i}
              whileHover={{ y: -10 }}
              className={`p-10 rounded-[3rem] border flex flex-col h-full transition-all ${
                pkg.popular 
                ? 'bg-brand-brown text-white border-brand-brown shadow-2xl scale-105 z-10' 
                : 'bg-white border-brand-cream text-brand-brown'
              }`}
            >
              {pkg.popular && <span className="text-[10px] font-black uppercase tracking-widest text-brand-orange mb-6 block">Most Loved</span>}
              <div className="text-[10px] font-black uppercase tracking-widest opacity-60 mb-2">{pkg.type}</div>
              <h3 className="text-3xl font-black mb-4">{pkg.title}</h3>
              <div className="text-4xl font-black text-brand-orange mb-8 tracking-tighter">{pkg.price}</div>
              
              <ul className="space-y-4 mb-12 flex-1">
                {pkg.features.map((feat, j) => (
                  <li key={j} className="flex items-start gap-3 text-sm font-bold opacity-80">
                    <CheckCircle size={18} className={pkg.popular ? "text-brand-orange" : "text-emerald-500"} /> {feat}
                  </li>
                ))}
              </ul>

              <button className={`w-full py-5 rounded-2xl font-black uppercase tracking-widest transition-all ${
                pkg.popular 
                ? 'bg-brand-orange text-white shadow-xl shadow-brand-orange/20 hover:bg-brand-orange-dark' 
                : 'bg-brand-cream text-brand-orange hover:bg-brand-orange hover:text-white'
              }`}>
                Book Package
              </button>
            </motion.div>
          ))}
        </div>
      </section>

      {/* 9. TRUST AND CREDIBILITY */}
      <section className="py-24 bg-brand-cream/30">
        <div className="container mx-auto px-6">
          <div className="grid grid-cols-2 lg:grid-cols-4 gap-12">
            {STATS.map((stat, i) => (
              <motion.div
                key={i}
                initial={{ opacity: 0, y: 20 }}
                whileInView={{ opacity: 1, y: 0 }}
                transition={{ delay: i * 0.1 }}
                viewport={{ once: true }}
                className="text-center"
              >
                <div className="w-14 h-14 bg-white rounded-2xl flex items-center justify-center text-brand-orange shadow-sm mx-auto mb-6">
                  {stat.icon}
                </div>
                <div className="text-4xl font-black text-brand-brown mb-2 tracking-tighter">{stat.value}</div>
                <div className="text-[10px] font-black uppercase tracking-widest text-brand-brown-light opacity-60 px-4">{stat.label}</div>
              </motion.div>
            ))}
          </div>
        </div>
      </section>

      {/* 10. ECO-FRIENDLY COMMITMENT */}
      <section className="py-40 relative overflow-hidden">
        <div className="absolute top-0 left-0 w-full h-full -z-10 bg-gradient-to-t from-emerald-50 to-transparent" />
        
        <div className="container mx-auto px-6 grid grid-cols-1 lg:grid-cols-2 gap-20 items-center">
           <motion.div
             initial={{ opacity: 0, scale: 0.95 }}
             whileInView={{ opacity: 1, scale: 1 }}
             viewport={{ once: true }}
             className="relative"
           >
             <div className="rounded-[3rem] overflow-hidden aspect-video shadow-2xl">
               <img src="https://images.unsplash.com/photo-1542601906990-b4d3fb778b09?w=800&q=80" alt="Sustainability" className="w-full h-full object-cover" />
             </div>
             <div className="absolute -bottom-10 -right-10 bg-white p-8 rounded-[2rem] shadow-xl border border-emerald-100 max-w-xs">
                <Leaf className="text-emerald-500 mb-4" size={32} />
                <p className="text-sm font-black text-brand-brown tracking-tight leading-relaxed">"Planning Sustainably isn't an option, it's our mission."</p>
             </div>
           </motion.div>

           <div>
              <div className="inline-flex items-center gap-2 bg-emerald-100 px-4 py-2 rounded-full text-emerald-600 font-black text-xs uppercase tracking-widest mb-6">
                <Globe size={14} /> Eco-Aware Events
              </div>
              <h2 className="text-5xl font-black text-brand-brown mb-8 tracking-tighter">Green Events for <br /> a Better Tomorrow</h2>
              <p className="text-brand-brown-light font-medium text-lg leading-relaxed mb-12">
                We help you reduce food waste through NGO integrations and suggest sustainable decor alternatives that look premium without harming the planet.
              </p>
              
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-8">
                 <div className="p-6 bg-white rounded-2xl border border-emerald-50 shadow-sm hover:shadow-md transition-shadow">
                   <div className="font-black text-brand-brown mb-2 flex items-center gap-2">
                     <Package className="text-emerald-500" size={18} /> Zero Plastic
                   </div>
                   <p className="text-xs font-medium text-brand-brown-light leading-relaxed">We vet vendors for plastic-free service standards.</p>
                 </div>
                 <div className="p-6 bg-white rounded-2xl border border-emerald-50 shadow-sm hover:shadow-md transition-shadow">
                   <div className="font-black text-brand-brown mb-2 flex items-center gap-2">
                     <Users className="text-emerald-500" size={18} /> Food Donation
                   </div>
                   <p className="text-xs font-medium text-brand-brown-light leading-relaxed">Integrated partners for redirecting surplus meals.</p>
                 </div>
              </div>
           </div>
        </div>
      </section>

      {/* CTA Footer Section */}
      <section className="py-32 container mx-auto px-6 text-center">
        <motion.div
           initial={{ opacity: 0, y: 30 }}
           whileInView={{ opacity: 1, y: 0 }}
           viewport={{ once: true }}
           className="max-w-4xl mx-auto"
        >
          <h2 className="text-6xl font-black text-brand-brown mb-12 tracking-tighter">Ready to Make <br /> <span className="text-brand-orange">Memories?</span></h2>
          <button 
            onClick={() => navigate('/plan')}
            className="px-16 py-6 bg-brand-brown text-white font-black uppercase tracking-[0.3em] rounded-3xl hover:bg-brand-orange transition-all shadow-2xl shadow-brand-brown/20 active:scale-[0.98]"
          >
            Start Planning For Free
          </button>
        </motion.div>
      </section>

      {/* POPUP ASSISTANT */}
      <AnimatePresence>
        {showAssistant && (
          <PopupAssistant onClose={() => setShowAssistant(false)} />
        )}
      </AnimatePresence>
    </div>
  );
}
