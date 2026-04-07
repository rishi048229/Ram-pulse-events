/* eslint-disable */
import { useRef } from 'react';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { useGSAP } from '@gsap/react';
import { 
  Users, Wallet, Handshake, CalendarClock, LayoutDashboard, Bell,
  Target, Search, CreditCard, PartyPopper, ArrowRight, Sparkles 
} from 'lucide-react';

gsap.registerPlugin(ScrollTrigger);

const features = [
  {
    icon: Users,
    title: 'Organize Your Guest List',
    desc: 'Track RSVPs, manage invitations, and keep your guest list organized.',
    color: 'from-[#EC6426] to-[#F8A91F]'
  },
  {
    icon: Wallet,
    title: 'Control Your Event Budget',
    desc: 'Set budgets, track expenses, and get smart spending insights.',
    color: 'from-[#632713] to-[#EC6426]'
  },
  {
    icon: Handshake,
    title: 'Coordinate Vendors Effortlessly',
    desc: 'Communicate with vendors and track deliverables in one place.',
    color: 'from-[#F8A91F] to-[#EC6426]'
  },
  {
    icon: CalendarClock,
    title: 'Build Your Event Timeline',
    desc: 'Create event schedules with automated reminders.',
    color: 'from-[#EC6426] to-[#632713]'
  },
  {
    icon: LayoutDashboard,
    title: 'Monitor Everything From One Dashboard',
    desc: 'Track vendors, bookings, expenses, and tasks in real time.',
    color: 'from-[#632713] to-[#F8A91F]'
  },
  {
    icon: Bell,
    title: 'Never Miss Important Updates',
    desc: 'Receive instant notifications about bookings, schedules, and vendor updates.',
    color: 'from-[#F8A91F] to-[#632713]'
  }
];

const steps = [
  {
    num: '01',
    icon: Target,
    title: 'Choose Your Event',
    desc: 'Select event type such as wedding, birthday, corporate event, or pooja.',
    gradient: 'from-[#EC6426] to-[#F8A91F]'
  },
  {
    num: '02',
    icon: Search,
    title: 'Discover Vendors',
    desc: 'Browse caterers, decorators, venues, photographers, and more near you.',
    gradient: 'from-[#F8A91F] to-[#EC6426]'
  },
  {
    num: '03',
    icon: CreditCard,
    title: 'Compare & Book',
    desc: 'Compare vendors by price, ratings, and availability before booking.',
    gradient: 'from-[#EC6426] to-[#632713]'
  },
  {
    num: '04',
    icon: PartyPopper,
    title: 'Manage & Celebrate',
    desc: 'Manage everything from a smart dashboard while enjoying your event.',
    gradient: 'from-[#632713] to-[#EC6426]'
  }
];

export default function PlatformFeatures() {
  const containerRef = useRef(null);

  useGSAP(() => {
    // 1. Reveal Feature Cards
    const cards = gsap.utils.toArray('.feature-card');
    gsap.from(cards, {
      y: 60,
      opacity: 0,
      scale: 0.9,
      stagger: 0.1,
      duration: 0.8,
      ease: 'power3.out',
      scrollTrigger: {
        trigger: containerRef.current,
        start: 'top 30%', 
        toggleActions: 'play none none none'
      }
    });

    // 2. Journey Timeline Logic
    const stepElements = gsap.utils.toArray('.step-item');
    const timelinePath = document.querySelector('.timeline-line-reveal');

    // Reveal the main line with scroll
    if (timelinePath) {
      gsap.to(timelinePath, {
        scaleX: 1,
        transformOrigin: 'left center',
        ease: 'none',
        scrollTrigger: {
          trigger: '.timeline-container',
          start: 'top 80%',
          end: 'bottom 20%',
          scrub: true
        }
      });
    }

    // Reveal each step dot and content
    stepElements.forEach((step, i) => {
      gsap.from(step, {
        opacity: 0,
        y: 40,
        scale: 0.8,
        duration: 1,
        ease: 'elastic.out(1, 0.5)',
        scrollTrigger: {
          trigger: step,
          start: 'top 95%',
          toggleActions: 'play none none none'
        }
      });
    });

    // Final CTA Hover Animation (subtle glow)
    gsap.to('.cta-glow', {
      scale: 1.5,
      repeat: -1,
      yoyo: true,
      duration: 2,
      opacity: [0, 0.3, 0],
      ease: 'sine.inOut'
    });
    
    // Explicit refresh to handle dynamic rendering issues
    ScrollTrigger.refresh();
  }, { scope: containerRef });

  return (
    <section ref={containerRef} className="relative py-32 px-6 bg-[#FDE3CF] flex flex-col items-center">
      <div className="max-w-7xl mx-auto flex flex-col items-center gap-40 w-full">
        
        {/* === FEATURE CARDS SECTION === */}
        <div className="w-full flex flex-col items-center">
          <div className="max-w-3xl text-center mb-24">
            <span className="inline-block px-4 py-1.5 rounded-full bg-[#EC6426]/10 text-[#EC6426] text-xs font-black tracking-[4px] uppercase mb-6">
              Platform Features
            </span>
            <h2 className="text-4xl md:text-6xl font-['Outfit'] font-black text-[#632713] mb-8">
              Everything Needed For Perfection
            </h2>
            <p className="text-xl text-[#632713]/60 font-medium">
              A comprehensive suite of tools built for individuals and professional organizers alike.
            </p>
          </div>

          <div className="feature-grid grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-10 w-full">
            {features.map((feature, i) => (
              <div 
                key={i} 
                className="feature-card group relative bg-white/60 backdrop-blur rounded-[3rem] p-10 shadow-[0_15px_40px_rgba(99,39,19,0.02)] hover:shadow-[0_30px_70px_rgba(236,100,38,0.1)] border border-white/40 transition-all duration-500 hover:-translate-y-3 flex flex-col items-center text-center overflow-hidden"
              >
                <div className={`w-20 h-20 rounded-[2rem] bg-gradient-to-br ${feature.color} flex items-center justify-center mb-8 shadow-xl group-hover:scale-110 transition-transform`}>
                  <feature.icon size={32} className="text-white" />
                </div>
                <h3 className="text-2xl font-['Outfit'] font-black text-[#632713] mb-4">
                  {feature.title}
                </h3>
                <p className="text-[#632713]/70 leading-relaxed font-medium">
                  {feature.desc}
                </p>
                {/* Accent glow on hover */}
                <div className="absolute top-0 right-0 w-32 h-32 bg-[#EC6426]/5 rounded-full blur-3xl opacity-0 group-hover:opacity-100 transition-opacity" />
              </div>
            ))}
          </div>
        </div>

        {/* === EVENT PLANNING JOURNEY SECTION === */}
        <div className="w-full flex flex-col items-center">
          <div className="text-center mb-24">
            <h2 className="text-4xl md:text-6xl font-['Outfit'] font-black text-[#632713] mb-8">
              Your Journey To The Celebration
            </h2>
            <p className="text-xl text-[#632713]/60 max-w-2xl mx-auto">
              From the first concept to the final cheers, we guide you through every milestone.
            </p>
          </div>

          <div className="timeline-container relative w-full flex flex-col items-center max-w-6xl">
            {/* The Animated Line (Desktop only) */}
            <div className="hidden lg:block absolute top-[60px] left-[10%] right-[10%] h-[3px] bg-[#632713]/5 z-0 rounded-full">
              <div className="timeline-line-reveal absolute inset-0 bg-gradient-to-r from-[#EC6426] via-[#F8A91F] to-[#632713] scale-x-0 origin-left shadow-[0_0_15px_rgba(236,100,38,0.4)]" />
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-16 relative z-10 w-full">
              {steps.map((step, i) => (
                <div key={i} className="step-item flex flex-col items-center text-center group">
                  {/* Step Number Circle */}
                  <div className={`relative w-28 h-28 rounded-[2.8rem] bg-gradient-to-br ${step.gradient} p-1 mb-10 transition-transform duration-500 group-hover:rotate-6 group-active:scale-95 shadow-2xl`}>
                    <div className="w-full h-full bg-[#FDE3CF] rounded-[2.7rem] flex flex-col items-center justify-center">
                      <step.icon size={36} className="text-[#EC6426] mb-1" />
                      <span className="text-[10px] font-black tracking-widest text-[#632713]/40">{step.num}</span>
                    </div>
                  </div>
                  
                  <h3 className="text-2xl font-['Outfit'] font-black text-[#632713] mb-4 group-hover:text-[#EC6426] transition-colors">
                    {step.title}
                  </h3>
                  <p className="text-[#632713]/70 font-medium leading-relaxed px-4">
                    {step.desc}
                  </p>
                </div>
              ))}
            </div>
          </div>
        </div>

        {/* === FINAL CALL TO ACTION (CTA) === */}
        <div className="w-full py-20 px-8 bg-[#632713] rounded-[4rem] text-center relative overflow-hidden group shadow-[0_40px_100px_rgba(99,39,19,0.3)]">
          {/* Animated Background Glow */}
          <div className="cta-glow absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[600px] h-[600px] bg-[#EC6426] opacity-[0.1] blur-[150px] rounded-full" />
          <div className="absolute top-0 right-0 w-96 h-96 bg-[#F8A91F]/10 blur-[120px] rounded-full translate-x-1/2 -translate-y-1/2" />
          
          <div className="relative z-10 flex flex-col items-center">
            <Sparkles className="text-[#F8A91F] mb-8" size={64} />
            <h2 className="text-4xl md:text-7xl font-['Outfit'] font-black text-white mb-10 leading-tight">
              Ready to create something <br /> 
              <span className="text-[#F8A91F]">legendary</span>?
            </h2>
            <button className="px-14 py-6 rounded-full bg-[#EC6426] text-white font-black text-2xl flex items-center gap-4 hover:scale-110 active:scale-95 hover:shadow-[0_0_50px_rgba(236,100,38,0.5)] transition-all">
              Launch Your Event
              <ArrowRight size={28} />
            </button>
          </div>
        </div>

      </div>
    </section>
  );
}
