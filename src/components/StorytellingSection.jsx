/* eslint-disable */
import { useEffect, useState, useRef } from 'react';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { useGSAP } from '@gsap/react';
import { 
  Target, Users, MapPin, Calculator, ChefHat, 
  Diamond, HeartHandshake, CheckCircle2, Star, Sparkles 
} from 'lucide-react';

gsap.registerPlugin(ScrollTrigger);

// Custom Counter using GSAP for smoother integration
const AnimatedCounter = ({ end, prefix = '', suffix = '' }) => {
  const countRef = useRef(null);
  
  useGSAP(() => {
    gsap.to(countRef.current, {
      innerText: end,
      duration: 2,
      snap: { innerText: 1 },
      scrollTrigger: {
        trigger: countRef.current,
        start: 'top 90%',
      }
    });
  }, { scope: countRef, dependencies: [end] });

  return (
    <span className="font-['Outfit'] font-bold text-4xl md:text-6xl text-white">
      {prefix}<span ref={countRef}>0</span>{suffix}
    </span>
  );
};

export default function StorytellingSection() {
  const triggerRef = useRef(null);
  const [activeStep, setActiveStep] = useState(0);

  const steps = [
    {
      id: 'step1',
      title: 'Choose Your Event',
      desc: 'Select from a variety of event types including weddings, birthdays, corporate gatherings, and poojas.',
      icon: Target,
      content: (
        <div className="flex flex-wrap justify-center gap-4 mt-8">
          {['Wedding', 'Birthday', 'Corporate', 'Pooja'].map((type, i) => (
            <div key={type} className={`px-8 py-4 rounded-2xl font-bold transition-all shadow-lg ${i === 0 ? 'bg-[#EC6426] text-white scale-110 shadow-[0_0_30px_rgba(236,100,38,0.4)]' : 'bg-white text-[#632713] opacity-80'}`}>
              {type}
            </div>
          ))}
        </div>
      )
    },
    {
      id: 'step2',
      title: 'Select Your Vendors',
      desc: 'Browse caterers, decorators, and venues tailored to your event type and guest count.',
      icon: ChefHat,
      content: (
        <div className="grid grid-cols-2 gap-4 mt-8">
          {[
            { icon: ChefHat, label: 'Caterer' },
            { icon: Diamond, label: 'Decor' },
            { icon: MapPin, label: 'Venue' },
            { icon: Users, label: 'Staff' }
          ].map((item, i) => (
            <div key={i} className="flex flex-col items-center p-6 bg-white rounded-3xl shadow-xl border border-black/5">
              <item.icon size={32} className="text-[#EC6426] mb-2" />
              <span className="font-bold text-[#632713]">{item.label}</span>
            </div>
          ))}
        </div>
      )
    },
    {
      id: 'step3',
      title: 'Compare Packages',
      desc: 'Check ratings, pricing, and availability side-by-side to find the perfect fit.',
      icon: Calculator,
      content: (
        <div className="w-full max-w-sm bg-[#632713] p-10 rounded-[3rem] mt-8 shadow-2xl text-center">
          <Calculator className="text-[#F8A91F] mx-auto mb-4" size={48} />
          <p className="text-white/60 text-sm uppercase tracking-widest font-bold mb-2">Estimated Budget</p>
          <AnimatedCounter end={450000} prefix="₹" />
          <p className="text-white/40 text-[10px] mt-4">Optimized for 200 Guests</p>
        </div>
      )
    },
    {
      id: 'step4',
      title: 'Plan & Celebrate',
      desc: 'Everything is locked in. Monitor your itinerary and enjoy your perfectly planned event.',
      icon: CheckCircle2,
      content: (
        <div className="mt-8 flex flex-col items-center">
          <div className="w-24 h-24 rounded-full bg-green-500 text-white flex items-center justify-center shadow-[0_0_40px_rgba(34,197,94,0.4)] mb-6 animate-bounce">
            <CheckCircle2 size={48} />
          </div>
          <button className="px-10 py-4 rounded-full bg-[#EC6426] text-white font-black text-xl shadow-2xl hover:scale-105 transition-transform">
            Go to Dashboard
          </button>
        </div>
      )
    }
  ];

  useGSAP(() => {
    // Permanent Pinning logic without state-dependency loop
    const pin = ScrollTrigger.create({
      trigger: triggerRef.current,
      start: 'top top',
      end: '+=300%',
      pin: true,
      anticipatePin: 1,
      onUpdate: (self) => {
        const step = Math.min(Math.floor(self.progress * steps.length), steps.length - 1);
        setActiveStep(prev => (prev !== step ? step : prev));
      }
    });

    return () => pin.kill();
  }, { scope: triggerRef }); // NO activeStep in dependencies

  useEffect(() => {
    // Apply animations when activeStep changes
    steps.forEach((_, i) => {
      gsap.to(`.step-content-${i}`, {
        opacity: activeStep === i ? 1 : 0,
        y: activeStep === i ? 0 : 40,
        scale: activeStep === i ? 1 : 0.9,
        duration: 0.5,
        ease: 'power3.out',
        overwrite: true
      });
    });
  }, [activeStep]);

  return (
    <div ref={triggerRef} className="relative w-full min-h-screen overflow-hidden bg-[#FDE3CF] py-20 flex flex-col pt-32">
      <div className="relative z-10 flex flex-col items-center w-full max-w-[1440px] mx-auto px-6 lg:px-20 h-full">
        
        {/* Progress Dots - Moved inside for relative positioning if needed, but keeping fixed for now with better alignment */}
        <div className="fixed right-8 lg:right-16 top-1/2 -translate-y-1/2 flex flex-col gap-6 z-50">
          {steps.map((_, i) => (
            <div 
              key={i} 
              className={`w-3.5 h-3.5 rounded-full transition-all duration-500 border-2 border-[#632713]/20 ${activeStep === i ? 'bg-[#EC6426] scale-150 border-[#EC6426]' : 'bg-transparent'}`} 
            />
          ))}
        </div>

        {/* Section Header - Perfectly Centered */}
        <div className="text-center w-full flex flex-col items-center mb-16">
          <h2 className="text-5xl md:text-8xl font-['Outfit'] font-black text-[#632713] mb-6 tracking-tighter leading-tight">
            Plan Effortlessly
          </h2>
          <p className="text-xl md:text-2xl text-[#632713]/60 font-medium max-w-2xl px-4">
            Scroll through our intuitive planning journey—from spark to celebration.
          </p>
        </div>

        {/* Sticky Container Area - Centralized Stack */}
        <div className="relative w-full h-[65vh] flex items-center justify-center">
          {steps.map((step, i) => (
            <div 
              key={step.id}
              className={`step-content-${i} absolute w-full h-full flex flex-col items-center justify-center text-center inset-0 px-4 lg:px-20 pointer-events-none opacity-0`}
            >
              <div className="w-24 h-24 rounded-[2.5rem] bg-gradient-to-br from-[#EC6426] to-[#F8A91F] flex items-center justify-center text-white mb-10 shadow-[0_25px_60px_rgba(236,100,38,0.25)] flex-shrink-0">
                <step.icon size={44} strokeWidth={2.5} />
              </div>
              
              <h3 className="text-4xl md:text-8xl font-['Outfit'] font-black text-[#632713] mb-8 uppercase tracking-tight leading-none">
                {step.title}
              </h3>
              
              <p className="max-w-3xl text-xl md:text-3xl text-[#632713]/70 font-medium leading-relaxed mb-12">
                {step.desc}
              </p>

              <div className="pointer-events-auto w-full flex items-center justify-center">
                {step.content}
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* Ambient background particles */}
      <div className="absolute top-0 right-0 w-[500px] h-[500px] bg-[#EC6426] opacity-[0.05] blur-[150px] -z-10" />
      <div className="absolute bottom-0 left-0 w-[500px] h-[500px] bg-[#F8A91F] opacity-[0.05] blur-[150px] -z-10" />
    </div>
  );
}
