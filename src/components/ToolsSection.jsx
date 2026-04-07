/* eslint-disable */
import { useRef } from 'react';
import { motion, useInView } from 'framer-motion';
import {
  Users, Calculator, Handshake, CalendarClock, LayoutDashboard, BellRing
} from 'lucide-react';

const tools = [
  {
    icon: Users,
    title: 'Guest Management',
    desc: 'Track RSVPs, manage guest lists, and send personalized invitations with ease.',
    gradient: 'from-[#d4a853] to-[#b76e79]',
  },
  {
    icon: Calculator,
    title: 'Budget Planner',
    desc: 'Set budgets, track expenses, and get smart spending recommendations.',
    gradient: 'from-[#8b5cf6] to-[#a78bfa]',
  },
  {
    icon: Handshake,
    title: 'Vendor Coordination',
    desc: 'Communicate with vendors, manage contracts, and track deliverables.',
    gradient: 'from-[#b76e79] to-[#d4a853]',
  },
  {
    icon: CalendarClock,
    title: 'Timeline Scheduling',
    desc: 'Build detailed event timelines with automated reminders and checkpoints.',
    gradient: 'from-[#a78bfa] to-[#8b5cf6]',
  },
  {
    icon: LayoutDashboard,
    title: 'Event Dashboard',
    desc: 'A centralized hub to monitor all aspects of your event in real time.',
    gradient: 'from-[#d4a853] to-[#8b5cf6]',
  },
  {
    icon: BellRing,
    title: 'Real Time Notifications',
    desc: 'Stay updated with instant notifications for bookings, changes, and updates.',
    gradient: 'from-[#b76e79] to-[#a78bfa]',
  },
];

export default function ToolsSection() {
  const sectionRef = useRef(null);

  return (
    <section
      ref={sectionRef}
      id="tools"
      className="relative py-40 md:py-64 px-6 overflow-hidden"
    >
      <div className="ambient-orb w-[500px] h-[500px] bg-[var(--color-purple)] top-[5%] right-[-12%]" />
      <div className="ambient-orb w-[350px] h-[350px] bg-[var(--color-gold)] bottom-[10%] left-[-10%]" />

      <div className="section-container relative z-10">
        <motion.div
          initial={{ opacity: 0, y: 50, filter: 'blur(10px)' }}
          whileInView={{ opacity: 1, y: 0, filter: 'blur(0px)' }}
          viewport={{ once: true, margin: '-50px' }}
          transition={{ duration: 0.8, ease: [0.25, 0.46, 0.45, 0.94] }}
          className="mb-16 text-center"
        >
          <span className="text-[0.75rem] tracking-[4px] uppercase text-[var(--color-gold)] font-['Outfit'] font-semibold mb-4 block">
            Platform Features
          </span>
          <h2 className="section-title gradient-text mb-5">
            Powerful Tools For Effortless Planning
          </h2>
          <p className="section-subtitle">
            Everything you need to plan, manage, and execute flawless events.
          </p>
        </motion.div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {tools.map(({ icon: Icon, title, desc, gradient }, i) => (
            <motion.div
              key={title}
              initial={{ opacity: 0, y: 40, scale: 0.95, filter: 'blur(10px)' }}
              whileInView={{ opacity: 1, y: 0, scale: 1, filter: 'blur(0px)' }}
              viewport={{ once: true, margin: '-50px' }}
              transition={{ duration: 0.7, delay: i * 0.1, ease: [0.25, 0.46, 0.45, 0.94] }}
              className="glass-card p-8 group cursor-default relative overflow-hidden flex flex-col items-center text-center"
            >
              {/* Gradient accent line at top */}
              <div className={`absolute top-0 left-0 right-0 h-[2px] bg-gradient-to-r ${gradient} opacity-0 group-hover:opacity-60 transition-opacity duration-500`} />

              <motion.div
                whileHover={{ rotate: [0, -5, 5, 0], scale: 1.1 }}
                transition={{ duration: 0.5 }}
                className={`w-14 h-14 rounded-2xl bg-gradient-to-br ${gradient} flex items-center justify-center mb-6`}
                style={{ boxShadow: '0 8px 25px rgba(0,0,0,0.2)' }}
              >
                <Icon size={24} strokeWidth={1.5} className="text-white" />
              </motion.div>

              <h3 className="font-['Outfit'] font-bold text-[1.1rem] text-[var(--color-text-primary)] mb-3">
                {title}
              </h3>
              <p className="text-[0.9rem] text-[var(--color-text-secondary)] leading-relaxed">
                {desc}
              </p>
            </motion.div>
          ))}
        </div>
      </div>
    </section>
  );
}

