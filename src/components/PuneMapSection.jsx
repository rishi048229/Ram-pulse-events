/* eslint-disable */
import React, { useRef, useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import gsap from 'gsap';
import { useGSAP } from '@gsap/react';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { MapPin, ArrowRight } from 'lucide-react';

gsap.registerPlugin(ScrollTrigger);

const locations = [
  {
    id: 'hinjewadi',
    name: 'Hinjewadi',
    vendors: '75+',
    categories: ['Corporate Events', 'Catering'],
    top: '22%',
    left: '14%',
    delay: 0.2
  },
  {
    id: 'baner',
    name: 'Baner',
    vendors: '120+',
    categories: ['Catering', 'Decor', 'Photography'],
    top: '40%',
    left: '30%',
    delay: 0.4
  },
  {
    id: 'viman-nagar',
    name: 'Viman Nagar',
    vendors: '60+',
    categories: ['Birthday', 'Decor', 'Photography'],
    top: '32%',
    left: '76%',
    delay: 0.6
  },
  {
    id: 'koregaon-park',
    name: 'Koregaon Park',
    vendors: '90+',
    categories: ['Wedding', 'Corporate', 'Party Events'],
    top: '62%',
    left: '66%',
    delay: 0.8
  }
];

export default function PuneMapSection() {
  const sectionRef = useRef(null);
  const titleRef = useRef(null);
  const subtitleRef = useRef(null);
  const mapRef = useRef(null);
  const pinRefs = useRef([]);
  const [activePin, setActivePin] = useState(null);

  useGSAP(() => {
    // Refresh to fix height issues from pinned sections above
    ScrollTrigger.refresh();

    const tl = gsap.timeline({
      scrollTrigger: {
        trigger: sectionRef.current,
        start: 'top 85%',
        end: 'bottom 20%',
        toggleActions: 'play none none reverse'
      }
    });

    // Animate Header (Fade and Slide Up)
    tl.from([titleRef.current, subtitleRef.current], {
      y: 50,
      opacity: 0,
      stagger: 0.2,
      duration: 1,
      ease: 'power3.out'
    });

    // Animate Pins only (Map container remains visible by default for stability)
    pinRefs.current.forEach((pin, index) => {
      tl.from(pin, {
        scale: 0,
        opacity: 0,
        y: -100,
        duration: 1,
        ease: 'back.out(1.5)',
      }, `-=${index === 0 ? 0.2 : 0.6}`);
    });

    // Independent hover/active pulse for the Baner pin
    gsap.to(pinRefs.current[1], { // Baner
      scale: 1.15,
      repeat: -1,
      yoyo: true,
      duration: 2,
      ease: 'sine.inOut'
    });

    // Force a final refresh after animations are set
    setTimeout(() => ScrollTrigger.refresh(), 500);

    return () => {
      ScrollTrigger.getAll().forEach(t => t.refresh());
    };
  }, { scope: sectionRef });

  return (
    <section 
      ref={sectionRef} 
      className="relative py-32 px-6 overflow-hidden bg-[#FDE3CF]"
      style={{ isolation: 'isolate' }}
    >
      {/* Title Section */}
      <div className="max-w-4xl mx-auto text-center mb-24 relative z-20">
        <h2 
          ref={titleRef}
          className="text-[3.5rem] md:text-[4.5rem] font-['Outfit'] font-black text-[#632713] leading-[1.1] mb-8"
        >
          Find Trusted Event Vendors <span className="text-[#EC6426]">Across Pune</span>
        </h2>
        <p 
          ref={subtitleRef}
          className="text-xl md:text-2xl font-['Inter'] font-semibold text-[#632713]/70 max-w-3xl mx-auto"
        >
          From Baner to Koregaon Park — Ram Pulse Events connects you with verified vendors near you.
        </p>
      </div>

      {/* Map Interactive Area */}
      <div 
        ref={mapRef}
        className="relative max-w-6xl mx-auto min-h-[500px] lg:min-h-[700px] aspect-[16/9] rounded-[3rem] border-4 border-[#632713]/10 bg-[#FDE3CF] overflow-hidden shadow-[0_40px_100px_rgba(99,39,19,0.15)] z-10"
      >
        {/* Subtle Dotted Overlay (Matches the image's texture) */}
        <div className="absolute inset-0 opacity-[0.1] pointer-events-none" 
          style={{ 
            backgroundImage: 'radial-gradient(#632713 2.5px, transparent 2.5px)', 
            backgroundSize: '32px 32px' 
          }} 
        />

        {/* Ambient Glows to Recreate Depth Without the Image */}
        <div className="absolute top-[20%] left-[20%] w-[40rem] h-[40rem] bg-orange-200/40 blur-[150px] rounded-full opacity-50" />
        <div className="absolute bottom-[20%] right-[20%] w-[35rem] h-[35rem] bg-orange-300/30 blur-[120px] rounded-full opacity-40" />
        <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[50rem] h-[50rem] bg-white/20 blur-[100px] rounded-full" />

        {/* Location Pins */}
        {locations.map((loc, index) => (
          <div
            key={loc.id}
            ref={el => pinRefs.current[index] = el}
            style={{ top: loc.top, left: loc.left }}
            className="absolute z-30 group cursor-pointer"
            onMouseEnter={() => setActivePin(loc.id)}
            onMouseLeave={() => setActivePin(null)}
          >
            {/* The Pin Wrapper (Vertical Stack) */}
            <div className="flex flex-col items-center">
              {/* White Circular Pin */}
              <div className={`relative flex items-center justify-center w-14 h-14 rounded-full bg-white shadow-[0_10px_25px_rgba(0,0,0,0.1)] border-2 transition-all duration-500 ${activePin === loc.id ? 'scale-125 border-[#EC6426] -translate-y-2' : 'border-white hover:scale-110'}`}>
                <MapPin size={28} className="text-[#EC6426] fill-[#EC6426]/10" />
                {/* Glow Highlight */}
                <div className={`absolute inset-0 rounded-full bg-[#EC6426]/20 blur-xl transition-opacity duration-300 ${activePin === loc.id ? 'opacity-100 animate-pulse' : 'opacity-0'}`} />
              </div>

              {/* Label (Pill Shape with Brown BG) */}
              <div className={`mt-3 px-5 py-1.5 rounded-full bg-[#632713] shadow-lg transition-all duration-500 ${activePin === loc.id ? 'scale-110 -translate-y-2 bg-[#EC6426]' : ''}`}>
                <span className="text-white text-[11px] font-black tracking-[0.1em] uppercase whitespace-nowrap">
                  {loc.name}
                </span>
              </div>
            </div>

            {/* Pulsing Base Ring */}
            <div className="absolute top-7 left-1/2 -translate-x-1/2 w-4 h-4 rounded-full bg-[#EC6426]/40 blur-sm animate-ping pointer-events-none" />

            {/* Tooltip Card (Optimized for visibility) */}
            <AnimatePresence>
              {activePin === loc.id && (
                <motion.div
                  initial={{ opacity: 0, scale: 0.8, y: 10 }}
                  animate={{ opacity: 1, scale: 1, y: 0 }}
                  exit={{ opacity: 0, scale: 0.8 }}
                  className="absolute bottom-[calc(100%+30px)] left-1/2 -translate-x-1/2 w-72 p-6 rounded-[2.5rem] bg-white shadow-[0_30px_70px_rgba(99,39,19,0.2)] border border-white/50 z-50 pointer-events-none"
                >
                  <div className="relative z-10">
                    <h4 className="text-2xl font-['Outfit'] font-black text-[#632713] mb-2">{loc.name}</h4>
                    <div className="flex items-center gap-2 mb-4">
                      <span className="px-3 py-1 rounded-xl bg-[#EC6426]/10 text-[#EC6426] text-xs font-black uppercase tracking-wider">
                        {loc.vendors} VENDORS
                      </span>
                    </div>
                    <div className="flex flex-wrap gap-2 mb-4">
                      {loc.categories.map(cat => (
                        <span key={cat} className="text-[10px] font-black text-[#632713]/50 bg-[#632713]/5 px-2.5 py-1 rounded-lg border border-[#632713]/10 uppercase">
                          {cat}
                        </span>
                      ))}
                    </div>
                    <div className="flex items-center gap-2 text-[#EC6426] text-[10px] font-black uppercase tracking-tighter">
                      Click to explore <ArrowRight size={12} />
                    </div>
                  </div>
                  {/* Subtle Corner Glow */}
                  <div className="absolute -top-10 -right-10 w-24 h-24 bg-[#EC6426]/10 blur-2xl rounded-full" />
                </motion.div>
              )}
            </AnimatePresence>
          </div>
        ))}
      </div>

      {/* Final Message & CTA */}
      <div className="max-w-4xl mx-auto text-center mt-24 relative z-20">
        <p className="text-3xl font-['Outfit'] font-black text-[#632713] mb-12 leading-tight">
          Wherever your event is in Pune,<br />
          <span className="text-[#EC6426]">Ram Pulse Events</span> helps you find verified partners nearby.
        </p>
        <button className="group relative px-16 py-8 bg-[#632713] rounded-3xl text-white font-['Outfit'] font-black text-2xl uppercase tracking-widest shadow-2xl hover:scale-105 active:scale-95 transition-all overflow-hidden hover:shadow-[0_20px_60px_rgba(99,39,19,0.3)]">
          <span className="relative z-10 flex items-center gap-6">
            Find Vendors Nearby
            <ArrowRight size={32} className="group-hover:translate-x-4 transition-transform duration-500" />
          </span>
          <div className="absolute inset-0 bg-gradient-to-r from-transparent via-white/5 to-transparent -translate-x-full group-hover:translate-x-full transition-transform duration-1000" />
        </button>
      </div>
    </section>
  );
}
