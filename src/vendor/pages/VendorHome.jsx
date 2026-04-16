import React, { useEffect, useRef } from 'react';
import { motion } from 'framer-motion';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { 
  Users, TrendingUp, CalendarCheck, Wallet, ShieldCheck, 
  ArrowRight, CheckCircle, Sparkles, Star, Globe, Zap,
  ChevronRight, Award, Clock, Heart, Building2
} from 'lucide-react';
import { useNavigate, Link } from 'react-router-dom';

gsap.registerPlugin(ScrollTrigger);

const BENEFITS = [
  {
    title: 'Receive verified booking leads',
    desc: 'High-quality, pre-screened leads matching your specific services and capacity.',
    icon: <CheckCircle className="w-6 h-6" />,
    color: 'bg-emerald-50 text-emerald-600'
  },
  {
    title: 'Grow your event business',
    desc: 'Expand your reach to thousands of local customers planning premium events.',
    icon: <TrendingUp className="w-6 h-6" />,
    color: 'bg-brand-orange/10 text-brand-orange'
  },
  {
    title: 'Manage bookings easily',
    desc: 'Our professional dashboard lets you track all requests and confirmations in one place.',
    icon: <CalendarCheck className="w-6 h-6" />,
    color: 'bg-blue-50 text-blue-600'
  },
  {
    title: 'Track earnings and performance',
    desc: 'Real-time analytics on your revenue growth and customer satisfaction ratings.',
    icon: <Wallet className="w-6 h-6" />,
    color: 'bg-amber-50 text-amber-600'
  },
  {
    title: 'Get visibility that matters',
    desc: 'Get featured in curated event packages and search results for your city.',
    icon: <Users className="w-6 h-6" />,
    color: 'bg-indigo-50 text-indigo-600'
  }
];

const STEPS = [
  { num: '01', title: 'Register', desc: 'Create your professional profile in minutes.' },
  { num: '02', title: 'Verify', desc: 'Submit basic docs for our quality trust badge.' },
  { num: '03', title: 'Receive Leads', desc: 'Get notified of bookings matching your profile.' },
  { num: '04', title: 'Grow', desc: 'Manage events and build your professional reputation.' },
];

const STATS = [
  { label: 'Active Monthly Events', value: '450+' },
  { label: 'Avg. Vendor Earnings', value: '₹12L/yr' },
  { label: 'Customer Trust Rating', value: '4.9/5' },
  { label: 'Eco-Points Rewarded', value: '50k+' },
];

export default function VendorHome() {
  const heroRef = useRef(null);
  const benefitsRef = useRef(null);
  const navigate = useNavigate();

  useEffect(() => {
    const ctx = gsap.context(() => {
      // Hero Animation
      gsap.from(".hero-content > *", {
        y: 60,
        opacity: 0,
        duration: 1,
        stagger: 0.2,
        ease: "power4.out"
      });

      // Benefits Animation (ScrollTrigger)
      gsap.from(".benefit-card", {
        scrollTrigger: {
          trigger: ".benefits-grid",
          start: "top 80%",
        },
        y: 80,
        opacity: 0,
        duration: 0.8,
        stagger: 0.15,
        ease: "back.out(1.7)"
      });

      // Steps Animation
      gsap.from(".step-item", {
        scrollTrigger: {
          trigger: ".steps-container",
          start: "top 75%",
        },
        x: -50,
        opacity: 0,
        duration: 0.7,
        stagger: 0.2,
        ease: "power2.out"
      });

      // CTA Background Parallax
      gsap.to(".cta-bg", {
        scrollTrigger: {
          trigger: ".cta-section",
          start: "top bottom",
          end: "bottom top",
          scrub: true
        },
        y: -100,
        ease: "none"
      });
    }, heroRef);

    return () => ctx.revert();
  }, []);

  const fadeIn = {
    hidden: { opacity: 0, y: 20 },
    visible: { opacity: 1, y: 0, transition: { duration: 0.6 } }
  };

  return (
    <div className="pb-24">
      {/* 1. HERO SECTION */}
      <section className="relative py-24 px-6 overflow-hidden">
        <div className="absolute top-0 right-0 w-1/2 h-full bg-gradient-to-l from-brand-orange/5 to-transparent -z-10" />
        <div className="absolute -top-24 -left-24 w-96 h-96 bg-brand-yellow/5 rounded-full blur-3xl -z-10" />

        <div className="max-w-[1200px] mx-auto grid grid-cols-1 lg:grid-cols-[1.2fr_0.8fr] gap-16 items-center">
          <motion.div initial="hidden" animate="visible" variants={fadeIn}>
             <div className="inline-flex items-center gap-2 bg-brand-orange/10 px-4 py-2 rounded-full text-brand-orange font-bold text-xs uppercase tracking-widest mb-8">
               <Award size={14} /> Partner with the Best in Pune
             </div>
             <h1 className="text-6xl md:text-7xl font-black text-brand-brown leading-[0.9] mb-8 tracking-tighter">
               Grow Your <span className="text-brand-orange">Event Business</span> With Infiesta.
             </h1>
             <p className="text-xl text-brand-brown/70 font-medium max-w-xl mb-12 leading-relaxed">
               Connect with thousands of customers planning high-value events in your city. Receive verified leads, manage bookings, and scale your brand effortlessly.
             </p>
             
             <div className="flex flex-wrap gap-4">
               <Link 
                 to="/login?tab=register"
                 className="px-10 py-5 bg-brand-orange text-white font-black uppercase tracking-widest rounded-2xl hover:brightness-110 transition-all transform hover:-translate-y-1 shadow-xl shadow-brand-orange/20 flex items-center gap-3"
               >
                 Join as Vendor <ArrowRight size={20} />
               </Link>
               <button className="px-10 py-5 bg-white text-brand-brown border-2 border-brand-cream font-black uppercase tracking-widest rounded-2xl hover:border-brand-orange transition-all transform hover:-translate-y-1">
                 Learn How It Works
               </button>
             </div>

             <div className="mt-12 flex items-center gap-6">
               <div className="flex -space-x-3">
                 {[1,2,3,4].map(i => (
                   <img key={i} src={`https://i.pravatar.cc/150?u=${i}`} className="w-10 h-10 rounded-full border-2 border-white" alt="Vendor" />
                 ))}
               </div>
               <p className="text-sm font-bold text-brand-brown/60">
                 Join <span className="text-brand-brown">500+ professionals</span> already growing with us.
               </p>
             </div>
          </motion.div>

          {/* Banner Highlight */}
          <motion.div 
            initial={{ opacity: 0, x: 50 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ duration: 1, delay: 0.3 }}
            className="relative"
          >
            <div className="bg-brand-brown rounded-[3rem] p-12 text-white relative overflow-hidden shadow-2xl">
              <div className="absolute top-0 right-0 w-32 h-32 bg-brand-orange/20 rounded-full -translate-y-1/2 translate-x-1/2 blur-2xl" />
              <div className="relative z-10">
                <Sparkles className="text-brand-yellow mb-4" size={32} />
                <h3 className="text-3xl font-black mb-4 leading-tight">Limited Time Offer</h3>
                <div className="text-5xl font-black text-brand-orange mb-6 tracking-tight italic">Free <span className="text-white not-italic text-sm font-bold uppercase tracking-widest opacity-60 ml-2">Listing</span></div>
                <p className="text-brand-cream/60 font-medium leading-relaxed mb-8">
                  Register today and get listed for free for the first <span className="text-white font-bold">6 Months</span>. No hidden charges.
                </p>
                <div className="flex items-center gap-2 text-brand-yellow font-black text-xs uppercase tracking-widest">
                  Offer Ends Soon <Clock size={14} />
                </div>
              </div>
            </div>
            {/* Trust Indicator */}
            <div className="absolute -bottom-6 -left-6 bg-white p-6 rounded-3xl shadow-xl flex items-center gap-4 border border-brand-cream/50">
               <div className="w-10 h-10 bg-emerald-100 rounded-full flex items-center justify-center text-emerald-600">
                  <ShieldCheck size={20} />
               </div>
               <div className="font-bold text-brand-brown text-sm">Verified Partner</div>
            </div>
          </motion.div>
        </div>
      </section>

      {/* 2. STATS */}
      <section className="py-16 bg-white border-y border-brand-cream/30">
        <div className="max-w-[1200px] mx-auto px-6 grid grid-cols-2 lg:grid-cols-4 gap-12">
           {STATS.map((stat, i) => (
             <div key={i} className="text-center">
               <div className="text-4xl font-black text-brand-brown mb-2 tracking-tighter">{stat.value}</div>
               <div className="text-[10px] font-black uppercase tracking-widest text-brand-orange">{stat.label}</div>
             </div>
           ))}
        </div>
      </section>

      {/* 3. BENEFITS SECTION */}
      <section className="py-32 max-w-[1200px] mx-auto px-6">
        <div className="text-center mb-20">
           <h2 className="text-4xl font-black text-brand-brown mb-4 tracking-tight">Why Choose Infiesta?</h2>
           <p className="text-brand-brown/60 font-medium max-w-2xl mx-auto leading-relaxed">
             We don't just list your business. We provide a full ecosystem of tools designed to help you become the most booked professional in your category.
           </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
           {BENEFITS.map((benefit, i) => (
             <motion.div
               key={i}
               whileHover={{ y: -10 }}
               className="bg-white p-10 rounded-[2.5rem] border border-brand-cream/50 shadow-sm hover:shadow-xl transition-all"
             >
               <div className={`w-14 h-14 ${benefit.color} rounded-2xl flex items-center justify-center mb-8`}>
                 {benefit.icon}
               </div>
               <h3 className="text-xl font-black text-brand-brown mb-4">{benefit.title}</h3>
               <p className="text-brand-brown/60 text-sm font-medium leading-relaxed">
                 {benefit.desc}
               </p>
             </motion.div>
           ))}
        </div>
      </section>

      {/* 4. HOW IT WORKS */}
      <section className="py-32 bg-brand-brown overflow-hidden relative">
        <div className="absolute top-0 left-0 w-full h-full bg-[radial-gradient(circle_at_20%_80%,rgba(236,100,38,0.1)_0%,transparent_50%)]" />
        
        <div className="max-w-[1200px] mx-auto px-6 relative z-10">
          <div className="flex flex-col lg:flex-row justify-between items-end mb-24 gap-8">
            <div className="max-w-xl">
              <h2 className="text-5xl font-black text-white mb-6 tracking-tight">Your Path to <br /> <span className="text-brand-orange">Success</span></h2>
              <p className="text-brand-cream/40 font-medium">Getting started is simple. Our team handles the heavy lifting of customer acquisition.</p>
            </div>
            <Link 
              to="/login?tab=register"
              className="px-8 py-4 bg-brand-orange text-white font-black uppercase tracking-widest rounded-xl hover:brightness-110 transition-all inline-flex items-center gap-3"
            >
              Get Started Now <ChevronRight size={18} />
            </Link>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-8 relative">
            {/* Connecting Line (Desktop) */}
            <div className="hidden lg:block absolute top-1/2 left-0 w-full h-1 bg-white/5 -translate-y-1/2 -z-10" />
            
            {STEPS.map((step, i) => (
              <div key={i} className="bg-white/5 backdrop-blur-xl p-8 rounded-[2rem] border border-white/10 group hover:border-brand-orange transition-all">
                <div className="text-4xl font-black text-brand-orange/20 mb-6 group-hover:text-brand-orange transition-colors">
                  {step.num}
                </div>
                <h3 className="text-xl font-black text-white mb-3">{step.title}</h3>
                <p className="text-brand-cream/40 text-sm font-medium leading-relaxed">
                  {step.desc}
                </p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* 5. SUCCESS STORIES */}
      <section className="py-32 bg-[#FAF9F6]">
        <div className="max-w-[1200px] mx-auto px-6 grid grid-cols-1 lg:grid-cols-2 gap-20 items-center">
           <div className="relative">
             <div className="rounded-[3rem] overflow-hidden aspect-square shadow-2xl">
                <img src="https://images.unsplash.com/photo-1556910602-3884ee026896?w=800&q=80" alt="Success Story" className="w-full h-full object-cover" />
             </div>
             <div className="absolute -bottom-10 -right-10 bg-white p-10 rounded-[3rem] shadow-2xl border border-brand-cream/50 max-w-xs">
               <div className="flex gap-1 mb-4 text-brand-yellow">
                 {[1,2,3,4,5].map(i => <Star key={i} size={16} fill="currentColor" />)}
               </div>
               <p className="text-brand-brown font-black italic mb-6 leading-relaxed">
                 "Infiesta transformed our catering business. Our bookings tripled in the first 4 months!"
               </p>
               <div className="flex items-center gap-3">
                 <div className="w-10 h-10 bg-brand-cream rounded-full overflow-hidden">
                    <img src="https://i.pravatar.cc/100?u=rk" alt="User" />
                 </div>
                 <div>
                   <div className="text-sm font-black text-brand-brown">Rohan Kapoor</div>
                   <div className="text-[10px] font-bold text-brand-brown/50 uppercase tracking-widest">Royal Caterers</div>
                 </div>
               </div>
             </div>
           </div>

           <div className="space-y-8">
             <div className="inline-flex items-center gap-2 bg-emerald-100 px-4 py-2 rounded-full text-emerald-600 font-bold text-xs uppercase tracking-widest">
               <Sparkles size={14} /> Partner Success
             </div>
             <h2 className="text-5xl font-black text-brand-brown tracking-tight leading-[1.1]">
               Real Results for <br /> Real Businesses.
             </h2>
             <p className="text-lg text-brand-brown/60 font-medium leading-relaxed">
               Join hundreds of caterers, photographers, and decorators who have scaled their business from side hustles to established brands using our platform.
             </p>
             
             <ul className="space-y-4">
               {[
                 'Average 4x increase in profile visibility',
                 'Direct communication with verified customers',
                 'No registration fees, only results-based growth',
                 'Complete control over your pricing and packages'
               ].map((item, i) => (
                 <li key={i} className="flex items-center gap-3 font-bold text-brand-brown">
                   <CheckCircle size={20} className="text-emerald-500" /> {item}
                 </li>
               ))}
             </ul>

             <div className="pt-8">
               <Link 
                 to="/login?tab=register"
                 className="px-10 py-5 bg-brand-brown text-white font-black uppercase tracking-widest rounded-2xl hover:bg-brand-orange transition-all shadow-xl shadow-brand-brown/20 flex items-center justify-center md:items-start md:justify-start gap-3 md:inline-flex"
               >
                 Start Your Success Story <ArrowRight size={20} />
               </Link>
             </div>
           </div>
        </div>
      </section>

      {/* Final CTA */}
      <section className="py-32 container mx-auto px-6 text-center">
         <motion.div
           initial={{ opacity: 0, scale: 0.9 }}
           whileInView={{ opacity: 1, scale: 1 }}
           viewport={{ once: true }}
           className="bg-brand-orange rounded-[4rem] py-24 px-12 text-white shadow-2xl shadow-brand-orange/30 overflow-hidden relative"
         >
           {/* Decorative circles */}
           <div className="absolute top-0 left-0 w-64 h-64 bg-white/10 rounded-full -translate-x-1/2 -translate-y-1/2 blur-3xl" />
           <div className="absolute bottom-0 right-0 w-96 h-96 bg-brand-yellow/10 rounded-full translate-x-1/3 translate-y-1/3 blur-3xl" />
           
           <h2 className="text-5xl md:text-6xl font-black mb-8 tracking-tighter text-white">Ready to Scale Your Empire?</h2>
           <p className="text-xl text-white/80 font-medium max-w-2xl mx-auto mb-12">
             Join the ecosystem that's redefining event management in India. Your next big booking is waiting.
           </p>
           <Link 
             to="/login?tab=register"
             className="px-16 py-6 bg-white text-brand-orange font-black uppercase tracking-[0.2em] rounded-3xl hover:bg-brand-brown hover:text-white transition-all shadow-2xl active:scale-[0.98]"
           >
             Join Free Today
           </Link>
         </motion.div>
      </section>
    </div>
  );
}
