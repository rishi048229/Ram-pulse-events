/* eslint-disable */
import { motion } from 'framer-motion';
import { Heart, Globe, MessageCircle, Link, Mail, X, ArrowRight, MapPin, Phone } from 'lucide-react';
import logo from '../assets/services/logo1.png';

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
    <footer className="relative footer-dark-gradient pt-32 pb-16 px-6 overflow-hidden border-t border-white/5 bg-[#0a0a0f]">
      {/* Decorative Orbs */}
      <div className="absolute -bottom-24 -left-24 w-96 h-96 bg-[#EC6426]/10 blur-[120px] rounded-full pointer-events-none" />
      <div className="absolute -top-24 -right-24 w-96 h-96 bg-[#F8A91F]/10 blur-[120px] rounded-full pointer-events-none" />

      <div className="max-w-7xl mx-auto relative z-10">
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-16 mb-24">
          
          {/* Brand Column */}
          <div className="flex flex-col items-start gap-8">
            <a href="#" className="inline-block transition-transform hover:scale-105">
              <img 
                src={logo} 
                alt="Ram Pulse Events" 
                className="h-16 w-auto object-contain"
              />
            </a>
            <p className="text-white/50 text-[1.1rem] leading-relaxed font-medium">
              Revolutionizing the art of celebration through cutting-edge technology and curated experiences.
            </p>
            <div className="flex gap-4">
              {socials.map(({ Icon, href, label }) => (
                <a
                  key={label}
                  href={href}
                  className="w-12 h-12 rounded-2xl bg-white/5 border border-white/10 flex items-center justify-center text-white/40 hover:text-[#F8A91F] hover:border-[#F8A91F]/30 hover:bg-[#F8A91F]/5 transition-all"
                >
                  <Icon size={20} />
                </a>
              ))}
            </div>
          </div>

          {/* Navigation Columns */}
          <div className="lg:pl-10">
            <h4 className="text-white font-['Outfit'] font-black text-sm uppercase tracking-[3px] mb-10">Company</h4>
            <nav className="flex flex-col gap-5">
              {footerLinks.company.map(link => (
                <a key={link.label} href={link.href} className="text-white/40 hover:text-[#EC6426] transition-colors font-bold text-base">
                  {link.label}
                </a>
              ))}
            </nav>
          </div>

          <div>
            <h4 className="text-white font-['Outfit'] font-black text-sm uppercase tracking-[3px] mb-10">Services</h4>
            <nav className="flex flex-col gap-5">
              {footerLinks.services.map(link => (
                <a key={link.label} href={link.href} className="text-white/40 hover:text-[#EC6426] transition-colors font-bold text-base">
                  {link.label}
                </a>
              ))}
            </nav>
          </div>

          {/* Newsletter / Contact Column */}
          <div className="flex flex-col gap-8">
            <h4 className="text-white font-['Outfit'] font-black text-sm uppercase tracking-[3px] mb-2">Newsletter</h4>
            <p className="text-white/40 text-sm font-medium">
              Get the latest updates on vendors and exclusive event tips.
            </p>
            <div className="relative w-full group">
              <input 
                type="email" 
                placeholder="Enter your email" 
                className="w-full bg-white/5 border border-white/10 rounded-2xl py-5 pl-6 pr-16 text-white focus:outline-none focus:border-[#F8A91F]/50 transition-all font-medium"
              />
              <button className="absolute right-2 top-2 bottom-2 w-12 rounded-xl bg-[#EC6426] text-white flex items-center justify-center hover:scale-105 transition-transform shadow-lg shadow-[#EC6426]/20">
                <ArrowRight size={20} />
              </button>
            </div>
            
            <div className="pt-4 flex flex-col gap-3">
              <div className="flex items-center gap-3 text-white/40 text-sm">
                <MapPin size={16} className="text-[#F8A91F]" />
                Lucknow, Uttar Pradesh
              </div>
              <div className="flex items-center gap-3 text-white/40 text-sm">
                <Mail size={16} className="text-[#F8A91F]" />
                hello@rampulse.com
              </div>
            </div>
          </div>
        </div>

        {/* Bottom Bar */}
        <div className="pt-12 border-t border-white/5 flex flex-col md:flex-row justify-between items-center gap-8">
          <p className="text-white/20 text-sm font-['Outfit'] font-medium">
            &copy; 2026 Ram Pulse Events. Shaping better celebrations.
          </p>
          <div className="flex items-center gap-6">
            <div className="flex items-center gap-2 text-white/20 text-sm">
              Crafted with <Heart size={14} className="text-[#EC6426] fill-[#EC6426]" /> for India
            </div>
            <a href="#" className="text-white/20 hover:text-white transition-colors text-sm underline decoration-white/10">Privacy Policy</a>
            <a href="#" className="text-white/20 hover:text-white transition-colors text-sm underline decoration-white/10">Terms</a>
          </div>
        </div>
      </div>
    </footer>
  );
}

