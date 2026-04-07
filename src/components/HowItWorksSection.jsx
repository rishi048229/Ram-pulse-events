/* eslint-disable */
import { useRef, useEffect } from 'react';
import { motion, useInView } from 'framer-motion';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { Search, ShieldCheck, CalendarCheck, PartyPopper, ArrowRight, Sparkles } from 'lucide-react';

const AnimatedIcon = ({ icon: Icon, gradient, index }) => (
  <motion.div
    initial={{ scale: 0.8, opacity: 0 }}
    whileInView={{ scale: 1, opacity: 1 }}
    viewport={{ once: true }}
    transition={{ duration: 0.6, delay: index * 0.2 }}
    className={`relative w-16 h-16 rounded-2xl bg-gradient-to-br ${gradient} flex items-center justify-center shadow-lg z-10 group`}
  >
    <Icon size={24} strokeWidth={1.5} className="text-white relative z-10" />
    
    {/* Specialized animations based on index/type */}
    {index === 0 && ( /* Search Scan Effect */
      <motion.div 
        animate={{ top: ['0%', '100%', '0%'] }}
        transition={{ duration: 2, repeat: Infinity, ease: "linear" }}
        className="absolute left-0 right-0 h-px bg-white/40 blur-[1px] z-20 pointer-events-none"
      />
    )}
    {index === 1 && ( /* Shield Pulse Effect */
      <motion.div 
        animate={{ scale: [1, 1.4, 1], opacity: [0.3, 0, 0.3] }}
        transition={{ duration: 2, repeat: Infinity }}
        className="absolute inset-0 rounded-2xl bg-white blur-md z-0"
      />
    )}
    {index === 2 && ( /* Success Checkmark drawing - subtle scale pulse */
      <motion.div 
        animate={{ scale: [1, 1.1, 1] }}
        transition={{ duration: 3, repeat: Infinity }}
        className="absolute inset-0 rounded-2xl bg-[var(--color-gold)]/20 blur-lg z-0"
      />
    )}
    {index === 3 && ( /* Sparkle effect */
      <>
        {[...Array(4)].map((_, i) => (
          <motion.div
            key={i}
            animate={{ 
              scale: [0, 1, 0],
              opacity: [0, 1, 0],
              x: [0, (i % 2 === 0 ? 30 : -30)],
              y: [0, (i < 2 ? 30 : -30)]
            }}
            transition={{ duration: 1.5, repeat: Infinity, delay: i * 0.4 }}
            className="absolute w-1 h-1 bg-white rounded-full"
          />
        ))}
      </>
    )}

    <div className={`absolute inset-0 rounded-2xl bg-gradient-to-br ${gradient} opacity-40 blur-xl group-hover:opacity-70 transition-opacity -z-10`} />
    
    {/* Permanent Active Glow if in view */}
    <motion.div 
      initial={{ opacity: 0 }}
      whileInView={{ opacity: 1 }}
      className="absolute inset-0 rounded-2xl bg-white/20 blur-md -z-10"
    />
  </motion.div>
);

const Confetti = () => (
  <div className="absolute inset-0 pointer-events-none overflow-hidden h-full w-full">
    {[...Array(50)].map((_, i) => (
      <motion.div
        key={i}
        initial={{ 
          opacity: 1, 
          y: -20, 
          x: '50%', 
          scale: Math.random() * 0.5 + 0.5,
          rotate: Math.random() * 360 
        }}
        animate={{ 
          y: ['0vh', '100vh'],
          x: [`${Math.random() * 100}%`, `${Math.random() * 100}%`],
          rotate: Math.random() * 1000,
          opacity: [0, 1, 1, 0]
        }}
        transition={{ 
          duration: Math.random() * 3 + 2, 
          repeat: Infinity,
          ease: "linear",
          delay: Math.random() * 5
        }}
        className={`absolute w-3 h-3 rounded-sm ${
          ['bg-[var(--color-gold)]', 'bg-[var(--color-purple)]', 'bg-[var(--color-rose-gold)]', 'bg-white'][Math.floor(Math.random() * 4)]
        }`}
      />
    ))}
  </div>
);

gsap.registerPlugin(ScrollTrigger);

const steps = [
  {
    num: '01',
    icon: Search,
    title: 'Discover Local Vendors',
    desc: 'Browse verified vendors such as caterers, decorators, photographers, makeup artists, pandits, venues, and event planners based on your location.',
    gradient: 'from-[var(--color-gold-light)] to-[var(--color-gold)]',
    categories: ['Catering', 'Decoration', 'Venues', 'Pandit', 'Photography'],
  },
  {
    num: '02',
    icon: ShieldCheck,
    title: 'Compare & Customize',
    desc: 'Compare vendors based on price, ratings, packages, and availability. Select services that match your unique budget and event needs.',
    gradient: 'from-[var(--color-rose-gold)] to-[var(--color-purple)]',
    categories: ['Pricing', 'Ratings', 'Packages', 'Availability'],
  },
  {
    num: '03',
    icon: CalendarCheck,
    title: 'Book & Plan',
    desc: 'Book vendors and manage everything from a smart event dashboard including budget tracking, vendor coordination, and scheduling.',
    gradient: 'from-[var(--color-purple)] to-[var(--color-rose-gold)]',
    categories: ['Dashboard', 'Budgeting', 'Coordination', 'Scheduling'],
  },
  {
    num: '04',
    icon: PartyPopper,
    title: 'Enjoy Stress-Free Events',
    desc: 'Verified vendors deliver seamless experiences while customers enjoy their celebrations. We handle the hard work so you can live the moment.',
    gradient: 'from-[var(--color-gold)] to-[var(--color-gold-light)]',
    categories: ['Delivery', 'Quality', 'Experience', 'Celebration'],
  },
];

export default function HowItWorksSection() {
  const sectionRef = useRef(null);
  const lineRef = useRef(null);

  useEffect(() => {
    const ctx = gsap.context(() => {
      if (lineRef.current) {
        gsap.fromTo(
          lineRef.current,
          { height: '0%' },
          {
            height: '100%',
            ease: 'none',
            scrollTrigger: {
              trigger: sectionRef.current,
              start: 'top 50%',
              end: 'bottom 80%',
              scrub: 0.5,
            },
          }
        );
      }
    }, sectionRef);
    return () => ctx.revert();
  }, []);

  return (
    <section
      ref={sectionRef}
      id="how-it-works"
      className="relative py-32 md:py-48 px-6 overflow-hidden flex flex-col items-center"
    >
      {/* Ambient */}
      <div className="ambient-orb w-[500px] h-[500px] bg-[var(--color-gold)] top-[20%] left-[-15%]" />
      <div className="ambient-orb w-[400px] h-[400px] bg-[var(--color-purple)] bottom-[10%] right-[-10%]" />

      <div className="section-container flex flex-col items-center">
        {/* Header */}
        <motion.div
          initial={{ opacity: 0, y: 40 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          transition={{ duration: 0.8 }}
          className="mb-20 text-center"
        >
          <span className="text-[0.75rem] tracking-[4px] uppercase text-[var(--color-gold)] font-['Outfit'] font-semibold mb-4 block">
            The Process
          </span>
          <h2 className="section-title gradient-text mb-5">
            How Ram Pulse Events Works
          </h2>
          <p className="section-subtitle">
            A seamless four-step journey from discovery to celebration.
          </p>
        </motion.div>

        {/* Steps */}
        <div className="relative">
          {/* Animated connecting line */}
          <div className="hidden md:block absolute left-[50%] top-0 bottom-0 w-[2px] -translate-x-1/2 bg-white/5">
            <div
              ref={lineRef}
              className="w-full h-0 shadow-[0_0_15px_rgba(212,168,83,0.3)]"
              style={{
                background: 'linear-gradient(180deg, var(--color-gold) 0%, var(--color-purple) 100%)',
              }}
            />
          </div>

          <div className="space-y-20 md:space-y-0 relative">
            {/* Step 4 Celebration Trigger */}
            <div className="absolute bottom-40 left-0 right-0 h-20 pointer-events-none">
              <motion.div 
                onViewportEnter={() => console.log('Celebration triggered')}
                className="w-full h-full"
              >
                <Confetti />
              </motion.div>
            </div>
            {steps.map(({ num, title, desc, gradient, categories }, i) => (
              <motion.div
                key={num}
                initial={{ opacity: 0, x: i % 2 === 0 ? -60 : 60, filter: 'blur(10px)' }}
                whileInView={{ opacity: 1, x: 0, filter: 'blur(0px)' }}
                viewport={{ once: true, margin: '-100px' }}
                transition={{ duration: 0.8, delay: i * 0.1, ease: [0.25, 0.46, 0.45, 0.94] }}
                className={`relative flex flex-col md:flex-row items-center justify-center gap-8 md:gap-0 md:py-24 ${
                  i % 2 === 0 ? 'md:flex-row' : 'md:flex-row-reverse'
                }`}
              >
                {/* Content card */}
                <div className={`w-full md:w-[45%] flex ${i % 2 === 0 ? 'md:justify-end' : 'md:justify-start'}`}>
                  <motion.div 
                    whileHover={{ y: -10 }}
                    transition={{ duration: 0.4 }}
                    className="glass-card p-8 md:p-12 w-full max-w-[480px] group cursor-default relative flex flex-col items-center md:items-start text-center md:text-left shadow-2xl"
                  >
                    <div className="flex items-center gap-3 mb-6">
                      <div className={`px-3 py-1 rounded-full text-[0.65rem] tracking-[2px] uppercase font-bold bg-white/5 border border-white/10 text-[var(--color-gold)]`}>
                        Step {num}
                      </div>
                    </div>
                    
                    <h3 className="section-title !text-[1.5rem] !mb-4 leading-tight">
                      {title}
                    </h3>
                    
                    <p className="text-[0.95rem] text-[var(--color-text-secondary)] leading-relaxed mb-8">
                      {desc}
                    </p>

                    {/* Category Tags */}
                    <div className="flex flex-wrap justify-center md:justify-start gap-2">
                      {categories.map((cat) => (
                        <span key={cat} className="px-3 py-1.5 rounded-lg bg-white/[0.03] border border-white/[0.06] text-[0.7rem] text-[var(--color-text-muted)] font-['Inter'] shadow-sm">
                          {cat}
                        </span>
                      ))}
                    </div>
                    
                    {/* Decorative backdrop glow */}
                    <div className={`absolute -bottom-20 -right-20 w-40 h-40 bg-gradient-to-r ${gradient} opacity-[0.03] blur-[60px] group-hover:opacity-[0.08] transition-opacity`} />
                  </motion.div>
                </div>

                {/* Center icon node */}
                <div className="w-[10%] flex justify-center">
                  <div className="hidden md:flex items-center justify-center">
                    <AnimatedIcon icon={steps[i].icon} gradient={gradient} index={i} />
                  </div>
                </div>
                
                {/* Mobile icon node */}
                <div className="md:hidden flex justify-center -mb-4 mt-2">
                  <AnimatedIcon icon={steps[i].icon} gradient={gradient} index={i} />
                </div>

                {/* Spacer for opposite side */}
                <div className="w-full md:w-[45%] hidden md:block" />
              </motion.div>
            ))}
          </div>
        </div>

        {/* Final CTA */}
        <motion.div
          initial={{ opacity: 0, y: 50 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          transition={{ duration: 1 }}
          className="mt-56 md:mt-80 text-center pb-24"
        >
          <div className="glass-card p-12 md:p-16 relative overflow-hidden max-w-4xl mx-auto flex flex-col items-center">
            <div className="absolute inset-0 bg-gradient-to-b from-transparent via-[var(--color-gold)]/5 to-transparent pointer-events-none" />
            
            <motion.div
              animate={{ 
                scale: [1, 1.1, 1],
                rotate: [0, 5, -5, 0]
              }}
              transition={{ duration: 10, repeat: Infinity }}
              className="absolute -top-10 -right-10 w-40 h-40 bg-[var(--color-gold)]/10 blur-[60px] rounded-full"
            />

            <h2 className="section-title !text-[2rem] md:!text-[2.5rem] mb-6 gradient-text">
              From Planning to Celebration â€”<br />Everything Happens in One Place.
            </h2>
            <p className="section-subtitle !mb-10 max-w-2xl mx-auto">
              Ready to create your next unforgettable moment? Start exploring our curated vendor ecosystem today.
            </p>
            
            <motion.button
              whileHover={{ scale: 1.05, boxShadow: '0 0 30px rgba(236, 100, 38, 0.3)' }}
              whileTap={{ scale: 0.98 }}
              className="btn-primary !px-10 !py-4 !rounded-full !text-lg flex items-center gap-3 mx-auto mt-4"
            >
              Explore Our Services
              <ArrowRight size={20} />
            </motion.button>
          </div>
        </motion.div>
        
        {/* Extra bottom spacer to ensure section boundary is respected */}
        <div className="h-24 md:h-32" />
      </div>
    </section>
  );
}

