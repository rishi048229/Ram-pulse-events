/* eslint-disable */
import { motion } from 'framer-motion';
import { Quote } from 'lucide-react';

const quotes = [
  { text: "Events are not just dates; they are memories in the making.", author: "Ram Pulse Philosophy" },
  { text: "Precision meets passion in every detail of your celebration.", author: "Expert Planning" }
];

export default function FloatingQuotes() {
  return (
    <section className="relative py-24 md:py-32 overflow-hidden bg-[#FDE3CF]">
      <div className="section-container relative z-10 flex flex-col items-center gap-16">
        {quotes.map((quote, i) => (
          <motion.div
            key={i}
            initial={{ opacity: 0, y: 30, filter: 'blur(10px)' }}
            whileInView={{ opacity: 1, y: 0, filter: 'blur(0px)' }}
            viewport={{ once: true }}
            transition={{ duration: 1, delay: i * 0.3 }}
            className="flex flex-col items-center text-center max-w-3xl mx-auto px-6"
          >
            <div className="relative group">
              <Quote 
                size={48} 
                className={`text-[var(--color-gold)]/20 absolute -top-8 -left-8 group-hover:text-[var(--color-gold)]/40 transition-colors duration-500`}
                strokeWidth={1}
              />
              <p className="font-['Outfit'] text-[clamp(1.4rem,4vw,2.2rem)] font-light italic leading-tight text-[var(--color-text-primary)] mb-6 tracking-tight relative z-10">
                "{quote.text}"
              </p>
            </div>
            <div className="flex items-center gap-4">
              <div className="w-8 h-px bg-[var(--color-gold)]/30" />
              <span className="text-[0.75rem] tracking-[4px] uppercase text-[var(--color-gold)] font-bold">
                {quote.author}
              </span>
            </div>
          </motion.div>
        ))}
      </div>

      {/* Decorative background elements */}
      <div className="absolute top-1/2 left-1/4 w-[400px] h-[400px] bg-[var(--color-gold)]/5 blur-[100px] rounded-full -translate-y-1/2 -z-10" />
      <div className="absolute top-1/2 right-1/4 w-[300px] h-[300px] bg-[var(--color-purple)]/5 blur-[80px] rounded-full -translate-y-1/2 -z-10" />
    </section>
  );
}

