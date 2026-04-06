import { useState, useEffect, useRef } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { Sparkles, ArrowRight, Heart, Calendar, Gem, Music, MapPin, Users, CheckCircle, Star } from 'lucide-react';
import ParticleField from './ParticleField';

// Assets
import img1 from '../assets/services/Gemini_Generated_Image_wlk5c5wlk5c5wlk5.png';
import img2 from '../assets/services/Gemini_Generated_Image_as9bhfas9bhfas9b.png';
import videoSource from '../assets/Video_Generation_Based_On_User_Input.mp4';

gsap.registerPlugin(ScrollTrigger);

// Premium Floating icons using Lucide
const FloatingIcons = () => {
  const icons = [
    { Icon: Heart, top: '15%', left: '8%', color: 'text-[var(--color-gold)]' },
    { Icon: Calendar, top: '20%', right: '12%', color: 'text-[var(--color-purple)]' },
    { Icon: Gem, bottom: '30%', left: '5%', color: 'text-[var(--color-gold-light)]' },
    { Icon: Music, top: '60%', right: '8%', color: 'text-[var(--color-rose-gold)]' },
    { Icon: MapPin, top: '70%', left: '15%', color: 'text-[var(--color-gold)]' },
    { Icon: Users, top: '35%', right: '20%', color: 'text-[var(--color-purple)]' },
    { Icon: CheckCircle, bottom: '20%', right: '15%', color: 'text-[var(--color-rose-gold)]' },
    { Icon: Sparkles, top: '45%', left: '25%', color: 'text-[var(--color-gold-light)]' },
  ];

  return (
    <>
      <div className="absolute inset-0 pointer-events-none z-[2]">
        {icons.map(({ Icon, ...pos }, i) => (
          <motion.div
            key={i}
            initial={{ opacity: 0, scale: 0 }}
            animate={{ 
              opacity: [0, 0.15, 0.05],
              scale: [0.5, 1, 0.8],
              y: [0, -40, 0],
              rotate: [0, 15, -15, 0]
            }}
            transition={{ 
              duration: 8 + i, 
              repeat: Infinity, 
              delay: i * 0.5,
              ease: "easeInOut"
            }}
            className={`absolute ${pos.color} blur-[0.5px]`}
            style={{ top: pos.top, left: pos.left, right: pos.right, bottom: pos.bottom }}
          >
            <Icon size={32 + (i % 3) * 8} strokeWidth={1} />
          </motion.div>
        ))}
      </div>
      
      {/* Dynamic Mesh Orbs */}
      <div className="absolute inset-0 pointer-events-none z-[1] overflow-hidden">
        {[...Array(3)].map((_, i) => (
          <motion.div
            key={i}
            animate={{ 
              x: [0, i % 2 === 0 ? 100 : -100, 0],
              y: [0, i % 2 === 0 ? -100 : 100, 0],
              scale: [1, 1.2, 1],
            }}
            transition={{ duration: 15 + i * 5, repeat: Infinity, ease: "linear" }}
            className={`absolute w-[600px] h-[600px] rounded-full blur-[120px] opacity-[0.05] bg-gradient-to-br ${
              i === 0 ? 'from-[var(--color-gold)] to-transparent top-0 left-0' :
              i === 1 ? 'from-[var(--color-purple)] to-transparent bottom-0 right-0' :
              'from-[var(--color-rose-gold)] to-transparent top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2'
            }`}
          />
        ))}
      </div>
    </>
  );
};

const MagneticButton = ({ children, className, variant = "primary" }) => {
  const [position, setPosition] = useState({ x: 0, y: 0 });
  const buttonRef = useRef(null);

  const handleMouseMove = (e) => {
    const { clientX, clientY } = e;
    const { left, top, width, height } = buttonRef.current.getBoundingClientRect();
    const x = (clientX - (left + width / 2)) * 0.35;
    const y = (clientY - (top + height / 2)) * 0.35;
    setPosition({ x, y });
  };

  const handleMouseLeave = () => {
    setPosition({ x: 0, y: 0 });
  };

  return (
    <motion.button
      ref={buttonRef}
      onMouseMove={handleMouseMove}
      onMouseLeave={handleMouseLeave}
      animate={{ x: position.x, y: position.y }}
      transition={{ type: "spring", stiffness: 150, damping: 15, mass: 0.1 }}
      className={`${variant === "primary" ? "btn-primary" : "btn-secondary"} ${className} relative overflow-hidden`}
    >
      <span className="relative z-10 flex items-center gap-2">{children}</span>
      {variant === "primary" && (
        <motion.div 
          className="absolute inset-0 bg-white/20 blur-xl translate-y-full group-hover:translate-y-0 transition-transform duration-500"
        />
      )}
    </motion.button>
  );
};

export default function HeroSection() {
  const [activeSlide, setActiveSlide] = useState(0);
  const heroRef = useRef(null);
  const contentRef = useRef(null);

  const slides = [
    { type: 'video', src: videoSource },
    { type: 'image', src: img1 },
    { type: 'image', src: img2 },
    { type: 'content' } // The "Coming Soon" Text Slide
  ];

  useEffect(() => {
    const timer = setInterval(() => {
      setActiveSlide((prev) => (prev + 1) % slides.length);
    }, activeSlide === 3 ? 8000 : 5000); // Stay longer on the text slide

    return () => clearInterval(timer);
  }, [activeSlide, slides.length]);

  return (
    <section
      ref={heroRef}
      id="hero"
      className="relative min-h-screen w-full flex items-center justify-center overflow-hidden bg-black"
    >
      {/* Background Carousel */}
      <div className="absolute inset-0 z-0">
        <AnimatePresence mode="wait">
          {activeSlide < 3 ? (
            <motion.div
              key={activeSlide}
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              transition={{ duration: 1.5, ease: "easeInOut" }}
              className="absolute inset-0 w-full h-full"
            >
              {slides[activeSlide].type === 'image' ? (
                <img 
                  src={slides[activeSlide].src} 
                  className="w-full h-full object-cover opacity-60 scale-105" 
                  alt="Atmospheric Event" 
                />
              ) : (
                <video
                  src={slides[activeSlide].src}
                  autoPlay
                  muted
                  loop
                  playsInline
                  className="w-full h-full object-cover opacity-50 scale-105"
                />
              )}
              {/* Overlay Gradient for depth */}
              <div className="absolute inset-0 bg-gradient-to-b from-black/60 via-transparent to-black/80" />
            </motion.div>
          ) : (
            <motion.div
              key="particle-bg"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              className="absolute inset-0 bg-[var(--color-bg-primary)]"
            >
              <ParticleField />
              <FloatingIcons />
            </motion.div>
          )}
        </AnimatePresence>
      </div>

      <AnimatePresence>
        {activeSlide === 3 && (
          <div ref={contentRef} className="relative z-20 text-center px-6 w-full flex flex-col items-center justify-center min-h-screen">
            
            {/* Sparkles effect for Coming Soon */}
            <div className="absolute inset-0 pointer-events-none">
              {[...Array(12)].map((_, i) => (
                <motion.div
                  key={i}
                  initial={{ opacity: 0, scale: 0 }}
                  animate={{ 
                    opacity: [0, 1, 0],
                    scale: [0, 1.5, 0],
                    x: [0, (Math.random() - 0.5) * 600],
                    y: [0, (Math.random() - 0.5) * 600]
                  }}
                  transition={{ 
                    duration: 3, 
                    repeat: Infinity, 
                    delay: i * 0.2 
                  }}
                  className="absolute left-1/2 top-1/2 text-[var(--color-gold-light)]"
                >
                  <Star size={24} fill="currentColor" />
                </motion.div>
              ))}
            </div>

            {/* Readability Backdrop */}
            <div className="absolute inset-0 top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[80%] h-[80%] bg-white/40 blur-[120px] -z-10 rounded-full" />

            {/* Coming Soon Text in Cursive */}
            <motion.div
              initial={{ opacity: 0, scale: 0.8 }}
              animate={{ opacity: 1, scale: 1 }}
              transition={{ duration: 1.2, ease: "easeOut" }}
              className="relative z-10 py-8"
            >
              <span 
                data-text="Coming Soon"
                className="cursive-text shimmer-gold-text text-6xl md:text-9xl font-bold block glow-gold"
              >
                Coming Soon
              </span>
            </motion.div>
          </div>
        )}
      </AnimatePresence>
    </section>
  );
}
