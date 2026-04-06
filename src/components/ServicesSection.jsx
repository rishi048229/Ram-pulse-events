import { useState, useRef, useLayoutEffect, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { ScrollToPlugin } from 'gsap/ScrollToPlugin';
import {
  Heart, Building2, Cake, Gem, Music, Wine, Plane, Sparkles, ArrowRight, ChevronRight, Info
} from 'lucide-react';

import ImgWedding from '../assets/services/wedding.png';
import ImgCorporate from '../assets/services/corporate.png';
import ImgBirthday from '../assets/services/birthday.png';
import ImgEngagement from '../assets/services/engagement.png';
import ImgMusic from '../assets/services/music.png';
import ImgGala from '../assets/services/gala.png';
import ImgDestination from '../assets/services/destination.png';

gsap.registerPlugin(ScrollTrigger, ScrollToPlugin);

const services = [
  {
    icon: Heart,
    image: ImgWedding,
    title: 'Wedding Planning',
    desc: 'Bespoke ceremonies and verified vendors.',
    details: 'From venue selection to decoration, catering to photography — we handle every detail of your dream wedding with curated vendor partnerships.',
    offer: '20% Early Access',
    gradient: 'from-[var(--color-gold-light)] to-[var(--color-gold)]',
    packages: ['Essential', 'Premium', 'Royal'],
  },
  {
    icon: Building2,
    image: ImgCorporate,
    title: 'Corporate Events',
    desc: 'Expert conference & seminar management.',
    details: 'Impress stakeholders with flawlessly executed corporate events, from technical setup to premium catering and entertainment.',
    offer: '15% Corp Package',
    gradient: 'from-[var(--color-purple)] to-[var(--color-gold)]',
    packages: ['Starter', 'Business', 'Enterprise'],
  },
  {
    icon: Cake,
    image: ImgBirthday,
    title: 'Birthday Parties',
    desc: 'Themed celebrations for all ages.',
    details: 'Create magical birthday experiences with themed decorations, entertainment, custom cakes, and personalized party favors.',
    offer: '10% First Event',
    gradient: 'from-[var(--color-rose-gold)] to-[var(--color-gold-light)]',
    packages: ['Mini', 'Classic', 'Grand'],
  },
  {
    icon: Gem,
    image: ImgEngagement,
    title: 'Engagements',
    desc: 'Elegant ceremonies with curated vendors.',
    details: 'Mark the beginning of your journey with a beautifully orchestrated engagement ceremony featuring premium photography and decor.',
    offer: '20% Launch Special',
    gradient: 'from-[var(--color-purple)] to-[var(--color-rose-gold)]',
    packages: ['Intimate', 'Classic', 'Luxe'],
  },
  {
    icon: Music,
    image: ImgMusic,
    title: 'Music Events',
    desc: 'Festival planning and production.',
    details: 'From sound engineering to stage design, artist management to crowd logistics — we deliver unforgettable musical experiences.',
    offer: '15% Early Bird',
    gradient: 'from-[var(--color-gold)] to-[var(--color-purple)]',
    packages: ['Acoustic', 'Live', 'Festival'],
  },
  {
    icon: Wine,
    image: ImgGala,
    title: 'Private Galas',
    desc: 'Intimate celebrations for milestones.',
    details: 'Whether it\'s an anniversary, reunion, or milestone celebration, we create intimate experiences that leave lasting memories.',
    offer: '10% Welcome Offer',
    gradient: 'from-[var(--color-gold-light)] to-[var(--color-rose-gold)]',
    packages: ['Cozy', 'Elegant', 'Premium'],
  },
  {
    icon: Plane,
    image: ImgDestination,
    title: 'Destinations',
    desc: 'Dream weddings with travel coordination.',
    details: 'Say "I do" in paradise. We manage everything from travel logistics to venue coordination, ensuring a magical destination wedding.',
    offer: '25% Exclusive',
    gradient: 'from-[var(--color-rose-gold)] to-[var(--color-purple)]',
    packages: ['Escape', 'Paradise', 'Ultimate'],
  },
];

function ServiceCard({ service, isActive, isFlipped, onClickFlip }) {
  const { icon: Icon, image, title, desc, details, offer, gradient, packages } = service;

  return (
    <div 
      className={`relative w-[300px] h-[440px] ${isActive ? 'cursor-pointer' : ''}`}
      style={{ perspective: '2000px' }}
    >
      <div 
        className="w-full h-full relative transition-transform duration-700"
        style={{ 
          transformStyle: 'preserve-3d', 
          transform: isFlipped ? 'rotateY(180deg)' : 'rotateY(0deg)'
        }}
      >
        {/* FRONT FACE */}
        <div 
          className="absolute inset-0 w-full h-full bg-[var(--color-bg-primary)] rounded-3xl flex flex-col items-center shadow-[0_15px_40px_rgba(0,0,0,0.2)] overflow-hidden"
          style={{ backfaceVisibility: 'hidden', WebkitBackfaceVisibility: 'hidden' }}
          onClick={(e) => {
            if (isActive && !isFlipped) {
              e.stopPropagation();
              onClickFlip();
            }
          }}
        >
          {/* Elegant Image Background, Fully Visible with Dark Gradient Overlay */}
          {image && (
            <div className="absolute inset-0 w-full h-full pointer-events-none z-0">
              <img src={image} alt={title} className="w-full h-full object-cover" />
              <div className="absolute inset-0 bg-gradient-to-b from-black/20 via-black/60 to-[#2A0800]" />
            </div>
          )}

          {/* Centered Click to Flip Tag (Appears Only on Focus) */}
          <div className={`absolute top-1/2 left-1/2 transform -translate-x-1/2 -translate-y-1/2 z-30 transition-all duration-500 ease-out ${isActive && !isFlipped ? 'opacity-100 scale-100' : 'opacity-0 scale-50 pointer-events-none'}`}>
            <div className="flex items-center justify-center gap-2 px-5 py-3 rounded-full bg-[var(--color-gold)] text-[var(--color-bg-primary)] shadow-[0_10px_30px_rgba(236,100,38,0.4)] animate-pulse">
              <span className="font-['Outfit'] font-black text-[0.85rem] tracking-widest uppercase whitespace-nowrap">
                Click to Flip
              </span>
            </div>
          </div>

          {/* Content Wrapper */}
          <div className="relative z-10 flex flex-col items-center h-full w-full p-10 text-center pt-14">
            <div className={`w-20 h-20 rounded-2xl bg-gradient-to-br ${gradient} flex items-center justify-center mb-6 shadow-2xl relative`}>
              <Icon size={36} strokeWidth={1.5} className="text-white" />
            </div>

            <div className="flex-grow flex flex-col items-center">
              <h3 className="font-['Outfit'] font-extrabold text-2xl text-white mb-3 leading-tight tracking-tight drop-shadow-md">
                {title}
              </h3>
              <p className="text-[0.95rem] text-white/80 leading-relaxed font-medium line-clamp-3">
                {desc}
              </p>
            </div>
          </div>
        </div>

        {/* BACK FACE (Premium Dark Maroon Theme) */}
        <div 
          className="absolute inset-0 w-full h-full bg-gradient-to-b from-[#3a150a] to-[var(--color-text-primary)] rounded-3xl p-8 flex flex-col shadow-[0_20px_50px_rgba(99,39,19,0.35)] overflow-hidden"
          style={{ 
            backfaceVisibility: 'hidden',
            WebkitBackfaceVisibility: 'hidden',
            transform: 'rotateY(180deg)',
          }}
          onClick={(e) => {
            if (isActive && isFlipped) {
              e.stopPropagation();
              onClickFlip();
            }
          }}
        >
          <div className="relative z-10 flex flex-col h-full items-center text-center">
            <h3 className="font-['Outfit'] font-bold text-xl text-[var(--color-gold)] mb-3 pb-3 border-b border-[var(--color-gold)]/20 w-full">
              {title}
            </h3>
            
            <p className="text-white/90 text-[0.85rem] leading-relaxed mb-6 flex-grow">
              {details}
            </p>

            <div className="mb-6 w-full">
              <h4 className="text-[0.65rem] tracking-[3px] uppercase text-[var(--color-gold-light)] font-['Outfit'] font-bold mb-3">
                Packages
              </h4>
              <div className="flex flex-wrap justify-center gap-2">
                {packages.map((pkg) => (
                  <span key={pkg} className="py-1.5 px-3 rounded-lg bg-white/10 border border-white/20 text-[0.75rem] text-white font-semibold shadow-inner">
                    {pkg}
                  </span>
                ))}
              </div>
            </div>

            <div className="p-3 mb-4 rounded-xl bg-[var(--color-gold)]/20 border border-[var(--color-gold)]/40 flex items-center justify-center gap-2 w-full">
              <Sparkles size={14} className="text-[var(--color-gold-light)]" />
              <span className="text-[0.8rem] text-[var(--color-gold-light)] font-bold">{offer}</span>
            </div>

            <button className="w-full bg-white/10 text-[var(--color-gold)] hover:bg-white/20 border border-[var(--color-gold)]/30 py-3 rounded-xl font-['Outfit'] font-bold text-[0.85rem] flex items-center justify-center gap-2 transition-all shadow-md">
              Request Info <ArrowRight size={16} />
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}

export default function ServicesSection() {
  const [activeIndex, setActiveIndex] = useState(0);
  const [flippedIndex, setFlippedIndex] = useState(null);
  const sectionRef = useRef(null);
  const carouselContainerRef = useRef(null);
  const scrollTriggerRef = useRef(null);
  
  // Close any flipped card if the active card changes
  useEffect(() => {
    setFlippedIndex(null);
  }, [activeIndex]);

  useLayoutEffect(() => {
    const ctx = gsap.context(() => {
      const wrappers = gsap.utils.toArray('.service-carousel-item');
      if (wrappers.length === 0) return;

      const carouselContainer = carouselContainerRef.current;
      const totalScrollWidth = carouselContainer.scrollWidth - window.innerWidth;
      
      const scrollTween = gsap.to(carouselContainer, {
        x: -totalScrollWidth,
        ease: "none",
        scrollTrigger: {
          trigger: sectionRef.current,
          pin: true,
          scrub: 1,
          id: "servicesPremiumScroll",
          end: () => "+=" + (totalScrollWidth + 800)
        }
      });

      scrollTriggerRef.current = scrollTween.scrollTrigger;

      wrappers.forEach((wrapper, i) => {
        // Initial setup for cards off-center
        gsap.set(wrapper, { 
          scale: 0.8, 
          opacity: 0.4, 
          rotateY: 45, 
          z: -500,
          y: 20
        });

        const tl = gsap.timeline({
          scrollTrigger: {
            trigger: wrapper,
            containerAnimation: scrollTween,
            start: "left 110%",
            end: "right -10%",
            scrub: true,
            onUpdate: (self) => {
              // Active window is when progress is perfectly centered
              if (self.progress > 0.46 && self.progress < 0.54) {
                setActiveIndex(i);
              }
            }
          }
        });

        // 3D Fisheye Arc
        tl.to(wrapper, { 
          scale: 1.05, 
          opacity: 1, 
          rotateY: 0, 
          z: 0, 
          y: 0,
          ease: "power2.out",
          duration: 1
        })
        .to(wrapper, { 
          scale: 0.8, 
          opacity: 0.4, 
          rotateY: -45, 
          z: -500, 
          y: 20,
          ease: "power2.in", 
          duration: 1 
        });
      });

    }, sectionRef);

    return () => ctx.revert();
  }, []);

  const scrollToCard = (index) => {
    if (!scrollTriggerRef.current) return;
    const st = scrollTriggerRef.current;
    const totalDist = st.end - st.start;
    const targetProgress = index / (services.length - 1);
    
    // Exactly map the progress of the timeline to the scroll position
    const targetScroll = st.start + (targetProgress * totalDist); 

    gsap.to(window, {
      scrollTo: { y: targetScroll, autoKill: false },
      duration: 1.2,
      ease: "power3.inOut"
    });
  };

  const handleNext = () => {
    const nextIdx = (activeIndex + 1) % services.length;
    scrollToCard(nextIdx);
  };

  return (
    <section
      ref={sectionRef}
      id="services"
      className="relative min-h-screen py-32 overflow-hidden flex flex-col justify-center bg-[var(--color-bg-primary)]"
    >
      {/* Ambient Backdrop */}
      <div className="ambient-orb w-[600px] h-[600px] bg-[var(--color-gold)] top-[-5%] right-[-5%]" style={{ opacity: 0.08 }} />
      <div className="ambient-orb w-[600px] h-[600px] bg-[var(--color-purple)] bottom-[-5%] left-[-5%]" style={{ opacity: 0.05 }} />

      <div className="w-full relative z-10 flex flex-col h-full">
        <div className="section-container relative px-6 mb-16 text-center">
          <motion.div
            initial={{ opacity: 0, y: 30 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            className="flex flex-col items-center gap-4"
          >
            <span className="text-[0.7rem] tracking-[5px] uppercase text-[var(--color-gold)] font-['Outfit'] font-black">
              Elite Experiences
            </span>
            <h2 className="section-title gradient-text text-4xl md:text-5xl leading-tight">
              Our Signature Services.
            </h2>
            <p className="text-[var(--color-text-secondary)] text-[1.05rem] opacity-80 max-w-xl font-medium">
              Scroll through our premium offerings. Click the center card to reveal exclusive details.
            </p>
          </motion.div>
        </div>

        {/* 300px 3D Carousel Fisheye */}
        <div className="relative w-full h-[500px] flex items-center overflow-visible z-10">
          <div className="overflow-visible w-full h-full flex items-center fisheye-reel-container">
            <div 
              ref={carouselContainerRef} 
              className="flex flex-nowrap items-center w-fit h-full gap-8 pl-[50vw] pr-[50vw]"
              style={{ transformStyle: 'preserve-3d' }}
            >
              {services.map((service, i) => (
                <div 
                  key={service.title}
                  className="service-carousel-item flex-shrink-0 cursor-pointer"
                  onClick={() => {
                    if (activeIndex !== i) scrollToCard(i);
                  }}
                >
                  <ServiceCard 
                    service={service} 
                    isActive={activeIndex === i} 
                    isFlipped={flippedIndex === i}
                    onClickFlip={() => setFlippedIndex(flippedIndex === i ? null : i)}
                  />
                </div>
              ))}
            </div>
          </div>
        </div>

        <div className="flex flex-col items-center mt-12 gap-4 relative z-50 pointer-events-auto">
          <motion.button
            whileHover={{ scale: 1.1, backgroundColor: 'rgba(236, 100, 38, 0.1)' }}
            whileTap={{ scale: 0.95 }}
            onClick={handleNext}
            className="flex items-center justify-center w-16 h-16 rounded-full bg-white/20 backdrop-blur-md border border-[var(--color-gold)]/20 shadow-[0_10px_30px_rgba(99,39,19,0.1)] overflow-hidden cursor-pointer transition-colors"
          >
            <ArrowRight className="text-[var(--color-gold)]" size={28} />
          </motion.button>
          <span className="text-[0.7rem] tracking-[4px] uppercase text-[var(--color-text-primary)] font-bold opacity-50">
            Next service
          </span>
        </div>
      </div>
    </section>
  );
}


