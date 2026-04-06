import { useRef, useEffect, useState } from 'react';
import { motion, useInView, useSpring, useTransform } from 'framer-motion';
import {
  BadgeCheck, Scale, Zap, Wallet, Calculator, Clock, Star, Users, MapPin, Headphones
} from 'lucide-react';

const benefits = [
  { 
    icon: BadgeCheck, 
    title: '1000+ Verified Vendors', 
    desc: 'Carefully vetted caterers, decorators, venues, pandits and event planners.' 
  },
  { 
    icon: Scale, 
    title: 'Compare Vendors Instantly', 
    desc: 'Compare pricing, ratings and packages in seconds. No more hidden costs.' 
  },
  { 
    icon: Zap, 
    title: '3x Faster Event Planning', 
    desc: 'Manage everything from one smart dashboard, saving you weeks of stressful coordination.' 
  },
  { 
    icon: Wallet, 
    title: 'Save Up To 30%', 
    desc: 'Get exclusive access to transparent pricing and affordable premium packages.' 
  },
  { 
    icon: Calculator, 
    title: 'Smart Budget Planner', 
    desc: 'Track and optimize every rupee of your event expenses with AI-driven insights.' 
  },
  { 
    icon: Clock, 
    title: 'Instant Vendor Booking', 
    desc: 'Secure your favorite trusted vendors instantly without endless back-and-forth calls.' 
  }
];

const stats = [
  { value: 1000, suffix: '+', label: 'Vendors' },
  { value: 10, suffix: '', label: 'Event Categories' },
  { value: 50, suffix: '+', label: 'Service Areas' },
  { value: 30, suffix: '%', label: 'Avg. Cost Savings' },
  { value: 24, suffix: '/7', label: 'Expert Support' }
];

function Counter({ value, suffix }) {
  const ref = useRef(null);
  const isInView = useInView(ref, { once: true });
  const spring = useSpring(0, { stiffness: 40, damping: 20 });
  const display = useTransform(spring, (current) => Math.round(current));

  useEffect(() => {
    if (isInView) {
      spring.set(value);
    }
  }, [isInView, value, spring]);

  return (
    <span ref={ref} className="font-['Outfit'] font-bold text-3xl md:text-4xl text-[#EC6426]">
      <motion.span>{display}</motion.span>{suffix}
    </span>
  );
}

export default function BenefitsSection() {
  const sectionRef = useRef(null);

  return (
    <section
      ref={sectionRef}
      id="benefits"
      className="relative py-32 md:py-48 px-6 overflow-hidden"
      style={{
        background: 'linear-gradient(to bottom, #0A0502 90%, #FDE3CF 100%)'
      }}
    >
      {/* Decorative Brand Orbs */}
      <div className="absolute top-0 right-0 w-[600px] h-[600px] bg-[#EC6426]/5 blur-[120px] rounded-full -translate-y-1/2 translate-x-1/4 pointer-events-none" />
      <div className="absolute bottom-0 left-0 w-[400px] h-[400px] bg-[#F8A91F]/5 blur-[100px] rounded-full translate-y-1/2 -translate-x-1/4 pointer-events-none" />

      <div className="section-container relative z-10 flex flex-col items-center gap-20 md:gap-32">
        {/* Header */}
        <motion.div
          initial={{ opacity: 0, y: 30 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          transition={{ duration: 0.8 }}
          className="max-w-3xl mx-auto text-center"
        >
          <span className="inline-block px-4 py-1.5 rounded-full bg-[#EC6426]/10 text-[#EC6426] text-[0.75rem] tracking-[4px] uppercase font-bold mb-6">
            Why Choose Us
          </span>
          <h2 className="font-['Outfit'] text-4xl md:text-5xl lg:text-6xl font-bold text-[#FDE3CF] mb-6 leading-tight">
            Why Choose Ram Pulse Events
          </h2>
          <p className="text-lg md:text-xl text-[#FDE3CF]/70 font-light leading-relaxed">
            Event planning should be exciting — not stressful. Our platform simplifies every step, 
            connecting you with excellence.
          </p>
        </motion.div>

        {/* Insight Cards Grid */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8 md:gap-10">
          {benefits.map(({ icon: Icon, title, desc }, i) => (
            <motion.div
              key={title}
              initial={{ opacity: 0, y: 40 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              transition={{ duration: 0.6, delay: i * 0.1 }}
              whileHover={{ y: -10 }}
              className="bg-[#FDE3CF] p-10 md:p-12 rounded-[3.5rem] shadow-[0_30px_60px_rgba(0,0,0,0.12)] group relative overflow-hidden transition-all duration-500 flex flex-col items-center text-center"
            >
              {/* Subtle inner glow on hover */}
              <div className="absolute inset-0 bg-[#EC6426]/0 group-hover:bg-[#EC6426]/2 transition-colors duration-500 pointer-events-none" />
              
              <div className="w-20 h-20 rounded-3xl bg-[#EC6426]/10 flex items-center justify-center mb-10 relative z-10 transition-all duration-500 group-hover:scale-110 group-hover:bg-[#EC6426]/20">
                <Icon
                  size={36}
                  className="text-[#EC6426] transition-all duration-500 fill-transparent group-hover:fill-[#EC6426]/30"
                  strokeWidth={1.5}
                />
              </div>
              
              <h3 className="font-['Outfit'] font-bold text-2xl text-[#632713] mb-6 relative z-10">
                {title}
              </h3>
              <p className="text-[#632713]/80 leading-relaxed font-normal text-[1.05rem] relative z-10">
                {desc}
              </p>
            </motion.div>
          ))}
        </div>

        {/* Statistics Row (The "Numbers Plate") */}
        <motion.div
          initial={{ opacity: 0, y: 40 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, margin: '-100px' }}
          transition={{ duration: 0.8, delay: 0.2 }}
          className="w-full mx-auto"
        >
          <div className="bg-[#632713]/20 border border-[#EC6426]/20 backdrop-blur-md rounded-[4rem] p-12 md:p-16 relative overflow-hidden text-center">
            {/* Subtle glow behind plate */}
            <div className="absolute inset-0 bg-[#EC6426]/5 pointer-events-none" />
            
            <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-5 gap-12 md:gap-16 items-center justify-items-center relative z-10">
              {stats.map((stat, i) => (
                <div key={stat.label} className="text-center group">
                  <Counter value={stat.value} suffix={stat.suffix} />
                  <p className="text-[#FDE3CF]/60 text-xs md:text-sm uppercase tracking-[2px] mt-4 font-bold group-hover:text-[#F8A91F] transition-colors">
                    {stat.label}
                  </p>
                </div>
              ))}
            </div>
          </div>
        </motion.div>
      </div>
      
      {/* Extra spacing at the bottom after the stats plate */}
      <div className="h-20 md:h-32 w-full" />
    </section>
  );
}
