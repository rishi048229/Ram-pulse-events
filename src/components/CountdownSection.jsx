/* eslint-disable */
import { useState, useRef } from 'react';
import { motion } from 'framer-motion';
import { Sparkles, Send, ArrowRight } from 'lucide-react';
import { useCountdown } from '../hooks/useCountdown';

// Launch date â€” adjust as needed
const LAUNCH_DATE = '2026-07-01T00:00:00';

export default function CountdownSection() {
  const [email, setEmail] = useState('');
  const [submitted, setSubmitted] = useState(false);
  const timeLeft = useCountdown(LAUNCH_DATE);
  const sectionRef = useRef(null);

  const handleSubmit = (e) => {
    e.preventDefault();
    if (email.trim()) {
      setSubmitted(true);
      setEmail('');
      setTimeout(() => setSubmitted(false), 4000);
    }
  };

  const digits = [
    { value: timeLeft.days, label: 'Days' },
    { value: timeLeft.hours, label: 'Hours' },
    { value: timeLeft.minutes, label: 'Minutes' },
    { value: timeLeft.seconds, label: 'Seconds' },
  ];

  return (
    <section
      ref={sectionRef}
      id="countdown"
      className="relative py-32 md:py-48 px-6 overflow-hidden bg-[#FDE3CF]"
    >
      <div className="ambient-orb w-[500px] h-[500px] bg-[var(--color-gold)] top-[20%] left-[50%] -translate-x-1/2" style={{ opacity: 0.1 }} />
      <div className="ambient-orb w-[400px] h-[400px] bg-[var(--color-purple)] bottom-[5%] right-[-10%]" />

      <div className="section-container relative z-10 text-center">
        <motion.div
          initial={{ opacity: 0, y: 50, filter: 'blur(10px)' }}
          whileInView={{ opacity: 1, y: 0, filter: 'blur(0px)' }}
          viewport={{ once: true, margin: '-50px' }}
          transition={{ duration: 0.8, ease: [0.25, 0.46, 0.45, 0.94] }}
          className="mb-24"
        >
          <span className="text-[0.75rem] tracking-[4px] uppercase text-[var(--color-gold)] font-['Outfit'] font-semibold mb-4 block">
            Mark Your Calendar
          </span>
          <h2 className="section-title gradient-text mb-5">
            Launching Soon
          </h2>
          <p className="section-subtitle">
            Be the first to experience the future of event planning. Join our launch list for exclusive early access.
          </p>
        </motion.div>

        {/* Countdown Timer */}
        <motion.div
          initial={{ opacity: 0, y: 40, filter: 'blur(10px)' }}
          whileInView={{ opacity: 1, y: 0, filter: 'blur(0px)' }}
          viewport={{ once: true, margin: '-50px' }}
          transition={{ duration: 0.8, delay: 0.2, ease: [0.25, 0.46, 0.45, 0.94] }}
          className="flex justify-center gap-4 sm:gap-8 mb-14"
        >
          {digits.map(({ value, label }, i) => (
            <motion.div
              key={label}
              initial={{ opacity: 0, y: 30, scale: 0.95, filter: 'blur(10px)' }}
              whileInView={{ opacity: 1, y: 0, scale: 1, filter: 'blur(0px)' }}
              viewport={{ once: true, margin: '-50px' }}
              transition={{ duration: 0.6, delay: 0.3 + i * 0.1, ease: [0.25, 0.46, 0.45, 0.94] }}
              className="glass-card px-5 sm:px-8 py-6 sm:py-8 min-w-[80px] sm:min-w-[110px]"
            >
              <div className="countdown-digit">
                {String(value).padStart(2, '0')}
              </div>
              <div className="countdown-label">{label}</div>
            </motion.div>
          ))}
        </motion.div>

        {/* Email signup */}
        <motion.div
          initial={{ opacity: 0, y: 40, filter: 'blur(10px)' }}
          whileInView={{ opacity: 1, y: 0, filter: 'blur(0px)' }}
          viewport={{ once: true, margin: '-50px' }}
          transition={{ duration: 0.8, delay: 0.4, ease: [0.25, 0.46, 0.45, 0.94] }}
        >
          <form onSubmit={handleSubmit} className="flex flex-col sm:flex-row items-center justify-center gap-3 w-full max-w-[600px] mx-auto">
            <div className="w-full sm:flex-1 relative">
              <input
                type="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="Enter your email address"
                className="w-full h-14 px-5 rounded-2xl bg-white/[0.04] border border-white/[0.08] text-[var(--color-text-primary)] placeholder:text-[var(--color-text-muted)] focus:outline-none focus:border-[var(--color-gold)]/30 focus:bg-white/[0.06] transition-all duration-300 font-['Inter'] text-[0.9rem] text-ellipsis overflow-hidden whitespace-nowrap leading-normal"
                required
              />
            </div>
            <motion.button
              type="submit"
              whileHover={{ scale: 1.03 }}
              whileTap={{ scale: 0.97 }}
              className="btn-primary !rounded-2xl whitespace-nowrap h-14 px-8 flex items-center justify-center gap-2"
            >
              {submitted ? (
                <>
                  <Sparkles size={16} />
                  You're In!
                </>
              ) : (
                <>
                  <Send size={16} />
                  Join The Launch List
                </>
              )}
            </motion.button>
          </form>
          {submitted && (
            <motion.p
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              className="text-[var(--color-gold-light)] text-[0.85rem] mt-4 font-['Outfit']"
            >
              ðŸŽ‰ Welcome aboard! We'll notify you before launch.
            </motion.p>
          )}
        </motion.div>
      </div>
    </section>
  );
}

