/* eslint-disable */
import { useState, useEffect, useRef } from 'react';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { useGSAP } from '@gsap/react';
import { 
  Sparkles, ArrowRight, Heart, Calendar, Gem, 
  MapPin, Users, CheckCircle, Star, Target, DollarSign
} from 'lucide-react';
import ParticleField from './ParticleField';

// Assets
import img1 from '../assets/services/Gemini_Generated_Image_wlk5c5wlk5c5wlk5.png';
import img2 from '../assets/services/Gemini_Generated_Image_as9bhfas9bhfas9b.png';
import videoSource from '../assets/Video_Generation_Based_On_User_Input.mp4';

gsap.registerPlugin(ScrollTrigger);

const FloatingCard = ({ icon: Icon, label, value, className, delay = 0 }) => (
  <div className={`floating-ui-element absolute bg-white/10 backdrop-blur-md border border-white/20 p-4 rounded-2xl shadow-2xl flex items-center gap-4 group hover:bg-white/20 transition-colors pointer-events-auto ${className}`}>
    <div className="w-12 h-12 rounded-xl bg-gradient-to-br from-[#EC6426] to-[#F8A91F] flex items-center justify-center shadow-lg group-hover:scale-110 transition-transform">
      <Icon size={24} className="text-white" />
    </div>
    <div>
      <p className="text-[10px] text-white/60 font-bold uppercase tracking-widest">{label}</p>
      <p className="text-sm font-bold text-white">{value}</p>
    </div>
  </div>
);

export default function HeroSection() {
  const containerRef = useRef(null);
  const headlineRef = useRef(null);
  const bgRef = useRef(null);
  const uiElementsRef = useRef(null);

  useGSAP(() => {
    // 1. Initial Load Animations
    const tl = gsap.timeline();
    tl.from(headlineRef.current.children, {
      y: 60,
      opacity: 0,
      stagger: 0.2,
      duration: 1.2,
      ease: 'power4.out',
    });

    // 2. Parallax Background
    gsap.to(bgRef.current, {
      yPercent: 15,
      ease: 'none',
      scrollTrigger: {
        trigger: containerRef.current,
        start: 'top top',
        end: 'bottom top',
        scrub: true,
      },
    });

    // 3. Floating UI Elements Animation
    const elements = gsap.utils.toArray('.floating-ui-element');
    elements.forEach((el, i) => {
      // Periodic floating motion
      gsap.to(el, {
        y: -15,
        x: i % 2 === 0 ? 10 : -10,
        repeat: -1,
        yoyo: true,
        duration: 3 + i,
        ease: 'sine.inOut',
        delay: i * 0.5,
      });

      // Scroll Parallax for UI cards
      gsap.to(el, {
        y: (i + 1) * -80,
        scrollTrigger: {
          trigger: containerRef.current,
          start: 'top top',
          end: 'bottom top',
          scrub: 1.5,
        },
      });
    });

    // 4. Particle & Orb Fade
    gsap.to('.orb-glow', {
      opacity: 0,
      scrollTrigger: {
        trigger: containerRef.current,
        start: 'top top',
        end: 'center top',
        scrub: true,
      },
    });
  }, { scope: containerRef });

  return (
    <section
      ref={containerRef}
      id="hero"
      className="relative min-h-[110vh] w-full flex items-center justify-center overflow-hidden bg-black pt-32"
    >
      {/* Background with Parallax */}
      <div className="absolute inset-0 z-0 overflow-hidden">
        <div ref={bgRef} className="absolute -inset-x-0 -inset-y-20 w-full h-[120%]">
          <video
            src={videoSource}
            autoPlay
            muted
            loop
            playsInline
            className="w-full h-full object-cover opacity-40"
          />
          <div className="absolute inset-0 bg-gradient-to-b from-black/60 via-transparent to-[#FDE3CF]" />
        </div>
      </div>

      {/* Hero Content */}
      <div className="relative z-20 container mx-auto px-6 text-center flex flex-col items-center">
        <div ref={headlineRef} className="max-w-4xl flex flex-col items-center">
          <div className="inline-flex items-center gap-2 px-4 py-2 rounded-full bg-white/5 border border-white/10 backdrop-blur-sm text-[var(--color-gold)] text-sm font-bold tracking-widest uppercase mb-8">
            <Sparkles size={16} />
            The Future of Event Planning is Here
          </div>
          
          <h1 className="text-5xl md:text-7xl lg:text-9xl font-['Outfit'] font-black text-white leading-none mb-8 tracking-tighter">
            Elevate Every <br />
            <span className="text-transparent bg-clip-text bg-gradient-to-r from-[#EC6426] via-[#F8A91F] to-[#EC6426] animate-gradient-x">
              Moment.
            </span>
          </h1>
          
          <p className="text-lg md:text-2xl text-white/60 max-w-2xl font-light mb-12 leading-relaxed">
            Professional event management crafted with precision. From corporate galas to dream weddings, we make it happen.
          </p>
          
          <div className="flex flex-wrap items-center justify-center gap-6">
            <button className="px-12 py-5 rounded-full bg-[#EC6426] text-white font-['Outfit'] font-bold text-xl shadow-[0_20px_50px_rgba(236,100,38,0.3)] hover:scale-105 hover:shadow-[0_20px_60px_rgba(236,100,38,0.5)] transition-all flex items-center gap-3 group">
              Start Planning
              <ArrowRight className="group-hover:translate-x-2 transition-transform" />
            </button>
            <button className="px-10 py-5 rounded-full bg-white/5 border border-white/10 text-white font-['Outfit'] font-bold text-xl hover:bg-white/10 transition-all">
              Watch Demo
            </button>
          </div>
        </div>
      </div>

      {/* Floating UI Elements (Parallax) */}
      <div className="absolute inset-0 z-0 pointer-events-none container mx-auto hidden lg:block">
        <FloatingCard 
          icon={Users} 
          label="Guest List" 
          value="240 Invited" 
          className="left-10 md:left-20 top-[35%]"
        />
        <FloatingCard 
          icon={Target} 
          label="Strategy" 
          value="Event Design" 
          className="right-10 md:right-32 top-[45%]"
        />
        <FloatingCard 
          icon={DollarSign} 
          label="Budget" 
          value="₹4,50,000" 
          className="left-[5%] md:left-[10%] bottom-[15%]"
        />
        <FloatingCard 
          icon={Calendar} 
          label="Timeline" 
          value="Dec 24, 2024" 
          className="right-[5%] md:right-[15%] bottom-[25%]"
        />
      </div>

      {/* Decorative Orbs */}
      <div className="orb-glow absolute top-0 left-0 w-[500px] h-[500px] bg-[#EC6426] opacity-10 blur-[150px] rounded-full" />
      <div className="orb-glow absolute bottom-0 right-0 w-[600px] h-[600px] bg-[#F8A91F] opacity-10 blur-[180px] rounded-full" />
    </section>
  );
}
