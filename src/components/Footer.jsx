import { motion } from 'framer-motion';
import { Heart, Globe, MessageCircle, Link, Mail, X, ArrowRight, MapPin, Phone } from 'lucide-react';
import logo from '../assets/logo.png';

const footerLinks = {
  company: [
    { label: 'About Us', href: '#vision' },
    { label: 'Our Story', href: '#' },
    { label: 'Careers', href: '#' },
    { label: 'Contact', href: '#countdown' },
  ],
  services: [
    { label: 'Wedding Planning', href: '#services' },
    { label: 'Corporate Events', href: '#services' },
    { label: 'Birthdays', href: '#services' },
    { label: 'Music Festivals', href: '#services' },
  ],
  resources: [
    { label: 'Vendor Guide', href: '#' },
    { label: 'Pricing Plan', href: '#' },
    { label: 'Privacy Policy', href: '#' },
    { label: 'Terms of Service', href: '#' },
  ]
};

const socials = [
  { Icon: MessageCircle, href: '#', label: 'Instagram' },
  { Icon: X, href: '#', label: 'X (Twitter)' },
  { Icon: Globe, href: '#', label: 'Facebook' },
  { Icon: Mail, href: 'mailto:hello@rampulseevents.com', label: 'Email' },
];

export default function Footer() {
  return (
    <footer className="relative footer-dark-gradient pt-24 pb-12 px-6 overflow-hidden border-t border-white/5">
      {/* Decorative Orbs */}
      <div className="ambient-orb w-[600px] h-[600px] bg-[var(--color-purple)] -bottom-48 -left-24 opacity-10" />
      <div className="ambient-orb w-[500px] h-[500px] bg-[var(--color-gold)] -bottom-32 -right-24 opacity-10" />

      <div className="w-full max-w-[1200px] mx-auto relative z-10">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-12 lg:gap-8 mb-20">
          
          {/* Brand Column */}
          <div className="lg:col-span-4">
            <motion.div
              initial={{ opacity: 0, y: 40, filter: 'blur(10px)' }}
              whileInView={{ opacity: 1, y: 0, filter: 'blur(0px)' }}
              viewport={{ once: true, margin: '-50px' }}
              transition={{ duration: 0.8, ease: [0.25, 0.46, 0.45, 0.94] }}
              className="mb-8"
            >
              <a href="#" className="flex items-center gap-3 no-underline mb-6 group">
                <img 
                  src={logo} 
                  alt="Ram Pulse Events Logo" 
                  className="h-16 w-auto object-contain rounded-xl bg-white/95 p-2 shadow-[0_0_20px_rgba(255,255,255,0.05)] group-hover:shadow-[0_0_25px_rgba(212,168,83,0.15)] transition-all duration-300"
                />
              </a>
              <p className="text-[#EED9B9]/60 text-[0.95rem] leading-relaxed max-w-[320px] mb-8">
                Building the future of celebration through technology and passion. 
                Your one-stop ecosystem for effortless event coordination.
              </p>
              <div className="space-y-4">
                <div className="flex items-center gap-3 text-[#EED9B9]/70 group">
                  <div className="w-10 h-10 rounded-xl bg-white/5 flex items-center justify-center group-hover:bg-[var(--color-gold)]/10 transition-colors">
                    <MapPin size={18} className="text-[var(--color-gold)]" />
                  </div>
                  <span className="text-sm">Lucknow, Uttar Pradesh, India</span>
                </div>
                <div className="flex items-center gap-3 text-[#EED9B9]/70 group">
                  <div className="w-10 h-10 rounded-xl bg-white/5 flex items-center justify-center group-hover:bg-[var(--color-gold)]/10 transition-colors">
                    <Phone size={18} className="text-[var(--color-gold)]" />
                  </div>
                  <span className="text-sm">+91 98765 43210</span>
                </div>
              </div>
            </motion.div>
          </div>

          {/* Links Columns */}
          <div className="lg:col-span-1" /> {/* Spacer */}
          
          <div className="lg:col-span-4 grid grid-cols-2 sm:grid-cols-3 gap-8">
            <div className="flex flex-col gap-6">
              <h4 className="font-['Outfit'] font-bold text-[#EED9B9] text-sm uppercase tracking-widest">Company</h4>
              <nav className="flex flex-col gap-4">
                {footerLinks.company.map(link => (
                  <a key={link.label} href={link.href} className="footer-link w-fit">{link.label}</a>
                ))}
              </nav>
            </div>
            
            <div className="flex flex-col gap-6">
              <h4 className="font-['Outfit'] font-bold text-[#EED9B9] text-sm uppercase tracking-widest">Services</h4>
              <nav className="flex flex-col gap-4">
                {footerLinks.services.map(link => (
                  <a key={link.label} href={link.href} className="footer-link w-fit">{link.label}</a>
                ))}
              </nav>
            </div>

            <div className="flex flex-col gap-6 col-span-2 sm:col-span-1">
              <h4 className="font-['Outfit'] font-bold text-[#EED9B9] text-sm uppercase tracking-widest">Resources</h4>
              <nav className="flex flex-col gap-4">
                {footerLinks.resources.map(link => (
                  <a key={link.label} href={link.href} className="footer-link w-fit">{link.label}</a>
                ))}
              </nav>
            </div>
          </div>

          {/* Newsletter Column */}
          <div className="lg:col-span-3">
            <div className="flex flex-col gap-6">
              <h4 className="font-['Outfit'] font-bold text-[#EED9B9] text-sm uppercase tracking-widest">Stay Updated</h4>
              <p className="text-[#EED9B9]/60 text-sm leading-relaxed">
                Join our newsletter to get latest event trends and verified vendor alerts.
              </p>
              <form className="relative group" onSubmit={(e) => e.preventDefault()}>
                <input 
                  type="email" 
                  placeholder="Your Email" 
                  className="w-full bg-white/5 border border-white/10 rounded-2xl py-4 pl-5 pr-14 text-sm text-[#EED9B9] focus:outline-none focus:border-[var(--color-gold)]/40 transition-all"
                />
                <button className="absolute right-2 top-2 w-10 h-10 rounded-xl bg-gradient-to-br from-[var(--color-gold)] to-[var(--color-rose-gold)] flex items-center justify-center text-[#0a0a12] hover:scale-105 transition-transform">
                  <ArrowRight size={18} />
                </button>
              </form>
              
              <div className="flex gap-4 mt-2">
                {socials.map(({ Icon, href, label }) => (
                  <motion.a
                    key={label}
                    href={href}
                    aria-label={label}
                    whileHover={{ scale: 1.1, y: -2 }}
                    whileTap={{ scale: 0.95 }}
                    className="w-10 h-10 rounded-xl border border-white/10 bg-white/5 flex items-center justify-center hover:border-[var(--color-gold)]/30 hover:bg-[var(--color-gold)]/5 group transition-all"
                  >
                    <Icon size={18} className="text-[#EED9B9]/60 group-hover:text-[var(--color-gold-light)]" />
                  </motion.a>
                ))}
              </div>
            </div>
          </div>
        </div>

        {/* Bottom Bar */}
        <div className="pt-10 border-t border-white/5 flex flex-col md:flex-row justify-between items-center gap-6">
          <p className="text-[0.8rem] text-[#EED9B9]/40 font-['Inter']">
            © 2026 Ram Pulse Events. All rights reserved. Professional Event Management Ecosystem.
          </p>
          <div className="flex items-center gap-4">
            <p className="text-[0.8rem] text-[#EED9B9]/40 flex items-center gap-2">
              Made with <Heart size={14} className="text-[var(--color-rose-gold)] fill-[var(--color-rose-gold)]" /> by Ram Pulse Team
            </p>
          </div>
        </div>
      </div>
    </footer>
  );
}
