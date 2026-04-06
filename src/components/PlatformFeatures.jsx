import { useRef } from 'react';
import { motion, useInView } from 'framer-motion';
import { 
  Users, Wallet, Handshake, CalendarClock, LayoutDashboard, Bell,
  Target, Search, CreditCard, PartyPopper, ArrowRight, Sparkles 
} from 'lucide-react';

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
  
  return (
    <section className="relative pt-32 pb-32 md:pt-48 md:pb-48 px-6 bg-[#FDE3CF] flex flex-col items-center z-20">
      {/* Background Decor */}
      <div className="absolute top-0 left-0 w-full h-40 bg-gradient-to-b from-black/5 to-transparent pointer-events-none" />
      <div className="absolute top-1/4 -left-20 w-96 h-96 bg-[#EC6426]/10 blur-[100px] rounded-full" />
      <div className="absolute bottom-1/4 -right-20 w-96 h-96 bg-[#F8A91F]/10 blur-[100px] rounded-full" />

      <div className="section-container relative z-10 flex flex-col items-center gap-32">
        
        {/* === FEATURE CARDS SECTION === */}
        <div className="w-full">
          <motion.div
            initial={{ opacity: 0, y: 30 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            transition={{ duration: 0.8 }}
            className="max-w-3xl mx-auto text-center mb-24 md:mb-32"
          >
            <span className="inline-block px-4 py-1.5 rounded-full bg-[#EC6426]/10 text-[#EC6426] text-[0.75rem] tracking-[4px] uppercase font-bold mb-6">
              Platform Features
            </span>
            <h2 className="font-['Outfit'] text-4xl md:text-5xl lg:text-6xl font-bold text-[#632713] mb-6 leading-tight">
              Everything You Need To Plan The Perfect Event
            </h2>
            <p className="text-lg md:text-xl text-[#632713]/70 font-light leading-relaxed">
              From discovering vendors to managing guests and budgets — Ram Pulse Events helps you plan every detail effortlessly.
            </p>
          </motion.div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8 md:gap-10">
            {features.map(({ icon: Icon, title, desc, color }, i) => (
              <motion.div
                key={title}
                initial={{ opacity: 0, y: 40 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true }}
                transition={{ duration: 0.6, delay: i * 0.1 }}
                whileHover={{ y: -12, scale: 1.02 }}
                className="bg-white/40 backdrop-blur-sm border border-white/60 p-10 md:p-12 rounded-[3.5rem] shadow-[0_20px_40px_rgba(99,39,19,0.08)] group relative overflow-hidden transition-all duration-500 flex flex-col items-center text-center"
              >
                {/* Glowing accent highlight */}
                <div className="absolute inset-x-0 top-0 h-1.5 bg-gradient-to-r opacity-0 group-hover:opacity-100 transition-opacity duration-500 rounded-t-[3.5rem] bg-[#EC6426]" />
                
                <div className={`w-18 h-18 rounded-3xl bg-gradient-to-br ${color} flex items-center justify-center mb-10 shadow-lg group-hover:shadow-[0_0_30px_rgba(236,100,38,0.3)] transition-all duration-500`}>
                  <Icon size={32} className="text-white" strokeWidth={1.5} />
                </div>
                
                <h3 className="font-['Outfit'] font-bold text-[1.4rem] text-[#632713] mb-6 whitespace-pre-line leading-tight">
                  {title}
                </h3>
                <p className="text-[#632713]/80 leading-relaxed font-normal text-[0.95rem]">
                  {desc}
                </p>
                
                {/* Hover UI Preview Element (Subtle) */}
                <div className="absolute -bottom-10 -right-10 w-32 h-32 bg-[#EC6426]/5 rounded-full blur-3xl group-hover:bg-[#EC6426]/10 transition-colors" />
              </motion.div>
            ))}
          </div>
        </div>


        {/* === EVENT PLANNING FLOW SECTION === */}
        <div className="w-full pt-16 border-t border-[#632713]/10">
          <motion.div
            initial={{ opacity: 0, y: 30 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            transition={{ duration: 0.8 }}
            className="text-center mb-24 md:mb-32"
          >
            <h2 className="font-['Outfit'] text-4xl md:text-5xl lg:text-6xl font-bold text-[#632713] mb-8">
              Plan Your Event In Four Simple Steps
            </h2>
            <p className="text-lg md:text-xl text-[#632713]/60 max-w-2xl mx-auto font-light">
              We've refined the journey from the first spark of an idea to the final celebratory moments.
            </p>
          </motion.div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-12 relative max-w-6xl mx-auto">
            {/* Connecting lines for desktop */}
            <div className="hidden lg:block absolute top-[60px] left-[10%] right-[10%] h-[2px] bg-[#632713]/5 z-0">
              <motion.div 
                initial={{ width: 0 }}
                whileInView={{ width: '100%' }}
                viewport={{ once: true }}
                transition={{ duration: 2, delay: 0.5 }}
                className="h-full bg-gradient-to-r from-[#EC6426] via-[#F8A91F] to-[#632713] shadow-[0_0_10px_rgba(236,100,38,0.3)]"
              />
            </div>

            {steps.map((step, i) => (
              <motion.div
                key={step.num}
                initial={{ opacity: 0, scale: 0.9 }}
                whileInView={{ opacity: 1, scale: 1 }}
                viewport={{ once: true }}
                transition={{ duration: 0.6, delay: i * 0.2 }}
                className="flex flex-col items-center text-center relative z-10 group"
              >
                <div className={`w-28 h-28 rounded-[2.5rem] bg-gradient-to-br ${step.gradient} p-[2px] mb-10 transition-transform duration-500 group-hover:scale-110 shadow-xl`}>
                  <div className="w-full h-full bg-[#FDE3CF] rounded-[2.4rem] flex flex-col items-center justify-center gap-1">
                    <step.icon size={36} className="text-[#EC6426]" strokeWidth={1.5} />
                    <span className="text-[0.7rem] font-bold text-[#632713]/40 tracking-widest">{step.num}</span>
                  </div>
                </div>
                
                <h3 className="font-['Outfit'] font-bold text-xl text-[#632713] mb-4">
                  {step.title}
                </h3>
                <p className="text-[#632713]/70 text-sm leading-relaxed px-4">
                  {step.desc}
                </p>
                
                {/* Glow for active step */}
                <div className="absolute inset-0 bg-[#EC6426]/5 blur-[40px] opacity-0 group-hover:opacity-100 transition-opacity rounded-full -z-10" />
              </motion.div>
            ))}
          </div>
        </div>


        {/* === FINAL CTA === */}
        <motion.div
          initial={{ opacity: 0, y: 50 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          transition={{ duration: 1 }}
          className="w-full mt-20 md:mt-32 pb-20"
        >
          <div className="bg-[#632713] py-20 px-10 md:py-32 md:px-24 rounded-[3rem] md:rounded-[5rem] text-center relative overflow-hidden group shadow-[0_40px_80px_rgba(99,39,19,0.3)]">
            {/* Visual Accents */}
            <div className="absolute top-0 right-0 w-96 h-96 bg-[#EC6426]/20 blur-[100px] rounded-full -translate-y-1/2 translate-x-1/2" />
            <div className="absolute bottom-0 left-0 w-96 h-96 bg-[#F8A91F]/10 blur-[100px] rounded-full translate-y-1/2 -translate-x-1/2" />
            
            <motion.div
              animate={{ rotate: 360 }}
              transition={{ duration: 20, repeat: Infinity, ease: "linear" }}
              className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[600px] h-[600px] border border-white/5 rounded-full pointer-events-none"
            />

            <div className="relative z-10 flex flex-col items-center">
              <h2 className="font-['Outfit'] text-3xl md:text-5xl lg:text-7xl font-bold text-white mb-12 leading-tight">
                From planning to celebration —<br />
                <span className="text-transparent bg-clip-text bg-gradient-to-r from-[#EC6426] to-[#F8A91F]">
                  everything happens in one place.
                </span>
              </h2>
              
              <motion.button
                whileHover={{ scale: 1.05, boxShadow: '0 0 40px rgba(236, 100, 38, 0.4)' }}
                whileTap={{ scale: 0.98 }}
                className="bg-[#EC6426] text-white px-10 py-4 md:px-12 md:py-5 rounded-full font-['Outfit'] font-bold text-lg md:text-xl flex items-center gap-4 transition-all"
              >
                Start Planning Your Event
                <ArrowRight size={24} />
              </motion.button>
            </div>
          </div>
        </motion.div>

      </div>
    </section>
  );
}
