/* eslint-disable */
import { useRef } from 'react';
import { motion } from 'framer-motion';
import { Brain, Zap, TrendingUp, Store, Rocket } from 'lucide-react';

const visionItems = [
  { icon: Brain, title: 'AI Event Planning', desc: 'Smart suggestions powered by AI to plan your perfect event.' },
  { icon: Zap, title: 'Smart Vendor Matching', desc: 'Algorithm-driven matching based on your preferences and budget.' },
  { icon: TrendingUp, title: 'Budget Optimization', desc: 'Automated tools to maximize value while staying within budget.' },
  { icon: Store, title: 'Vendor Marketplace', desc: 'A comprehensive marketplace with thousands of verified vendors.' },
];

export default function VisionSection() {
  const sectionRef = useRef(null);

  return (
    <section
      ref={sectionRef}
      id="vision"
      className="relative py-40 md:py-64 px-6 overflow-hidden bg-[#FDE3CF]"
    >
      {/* Glow particles background */}
      <div className="ambient-orb w-[600px] h-[600px] bg-[var(--color-purple)] top-[30%] left-[50%] -translate-x-1/2" style={{ opacity: 0.08 }} />
      <div className="ambient-orb w-[300px] h-[300px] bg-[var(--color-gold)] top-[10%] right-[-5%]" />
      <div className="ambient-orb w-[300px] h-[300px] bg-[var(--color-rose-gold)] bottom-[10%] left-[-5%]" />

      <div className="section-container relative">
        <motion.div
          initial={{ opacity: 0, y: 50, filter: 'blur(10px)' }}
          whileInView={{ opacity: 1, y: 0, filter: 'blur(0px)' }}
          viewport={{ once: true, margin: '-50px' }}
          transition={{ duration: 0.8, ease: [0.25, 0.46, 0.45, 0.94] }}
          className="mb-16 text-center"
        >
          <span className="text-[0.75rem] tracking-[4px] uppercase text-[var(--color-gold)] font-['Outfit'] font-semibold mb-4 block">
            The Future
          </span>
          <h2 className="section-title gradient-text mb-5">
            Our Vision
          </h2>
          <p className="section-subtitle">
            Ram Pulse Events aims to become the complete ecosystem for event planning,
            powered by technology and driven by passion.
          </p>
        </motion.div>

        {/* Vision cards */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-10 mb-24">
          {visionItems.map(({ icon: Icon, title, desc }, i) => (
            <motion.div
              key={title}
              initial={{ opacity: 0, y: 40, scale: 0.95, filter: 'blur(10px)' }}
              whileInView={{ opacity: 1, y: 0, scale: 1, filter: 'blur(0px)' }}
              viewport={{ once: true, margin: '-50px' }}
              transition={{ duration: 0.7, delay: i * 0.12, ease: [0.25, 0.46, 0.45, 0.94] }}
              className="glass-card p-10 group cursor-default flex flex-col items-center text-center gap-6"
            >
              <div className="w-14 h-14 rounded-2xl bg-gradient-to-br from-[var(--color-gold)]/10 to-[var(--color-purple)]/10 flex items-center justify-center flex-shrink-0 group-hover:from-[var(--color-gold)]/20 group-hover:to-[var(--color-purple)]/20 transition-all duration-400">
                <Icon
                  size={26}
                  strokeWidth={1.5}
                  className="text-[var(--color-gold)] group-hover:text-[var(--color-gold-light)] transition-colors"
                />
              </div>
              <div className="flex flex-col items-center">
                <h3 className="font-['Outfit'] font-bold text-xl text-[var(--color-text-primary)] mb-3">{title}</h3>
                <p className="text-[1rem] text-[var(--color-text-secondary)] leading-relaxed max-w-[320px]">{desc}</p>
              </div>
            </motion.div>
          ))}
        </div>

        {/* Mission statement */}
        <motion.div
          initial={{ opacity: 0, y: 40, filter: 'blur(10px)' }}
          whileInView={{ opacity: 1, y: 0, filter: 'blur(0px)' }}
          viewport={{ once: true, margin: '-50px' }}
          transition={{ duration: 0.8, delay: 0.2, ease: [0.25, 0.46, 0.45, 0.94] }}
          className="text-center mt-32"
        >
          <div className="glass-card p-12 md:p-20 relative overflow-hidden flex flex-col items-center">
            <div className="absolute inset-0 bg-gradient-to-br from-[var(--color-gold)]/3 to-[var(--color-purple)]/3" />
            <div className="relative z-10 w-full flex flex-col items-center">
              <Rocket size={40} className="text-[var(--color-gold)] mb-10" />
              <blockquote className="font-['Outfit'] text-[clamp(1.3rem,4vw,2rem)] font-semibold leading-relaxed text-[var(--color-text-primary)] mb-8 max-w-4xl mx-auto px-4 md:px-12 text-center">
                "We believe every celebration deserves perfection. Ram Pulse Events is where
                technology meets tradition to create unforgettable moments."
              </blockquote>
              <cite className="text-[0.85rem] text-[var(--color-text-muted)] not-italic">
                â€” The Ram Pulse Events Team
              </cite>
            </div>
          </div>
        </motion.div>
      </div>
    </section>
  );
}

