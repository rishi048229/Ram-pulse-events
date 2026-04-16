import React from 'react';
import { motion } from 'framer-motion';
import { HelpCircle, ChevronDown, Mail, Phone, MapPin, Send } from 'lucide-react';

const faqs = [
  {
    question: "How much does it cost to list my services?",
    answer: "Listing your services on Infiesta is currently free! We offer a 'Free Listing' program where you can showcase your portfolio and receive booking requests. We only charge a small platform fee once you successfully complete a booking."
  },
  {
    question: "How do I get paid?",
    answer: "Payments are processed securely through our platform. Once an event is completed, the funds are released to your registered bank account according to your payout schedule (Weekly or Monthly)."
  },
  {
    question: "Is there a limit to how many packages I can create?",
    answer: "No! You can create as many packages (Silver, Gold, Platinum, Custom) as you need to cater to different event scales and customer budgets."
  },
  {
    question: "How does the identity verification work?",
    answer: "To ensure trust in our marketplace, we verify all vendors using official documents like GSTIN, Aadhaar, or Pan Card. The process is quick and handled securely during onboarding."
  }
];

export default function PublicSupportPages() {
  return (
    <div className="pt-24 pb-32 space-y-32">
      {/* FAQ Section */}
      <section className="container mx-auto px-6 max-w-4xl">
        <div className="text-center mb-16">
          <h2 className="text-5xl font-black text-brand-brown mb-6">Frequently Asked <span className="text-brand-orange italic">Questions</span></h2>
          <p className="text-brand-brown/60 font-medium">Everything you need to know about partnering with Infiesta.</p>
        </div>
        
        <div className="space-y-4">
          {faqs.map((faq, i) => (
            <motion.details 
              key={i}
              initial={{ opacity: 0, y: 10 }}
              whileInView={{ opacity: 1, y: 0 }}
              transition={{ delay: i * 0.1 }}
              viewport={{ once: true }}
              className="group bg-white rounded-[2rem] border border-brand-cream/50 overflow-hidden cursor-pointer"
            >
              <summary className="list-none p-8 flex justify-between items-center bg-[#FAF9F6] group-open:bg-brand-orange group-open:text-white transition-all">
                <span className="text-lg font-black">{faq.question}</span>
                <ChevronDown className="group-open:rotate-180 transition-transform" />
              </summary>
              <div className="p-8 text-brand-brown/70 font-medium leading-relaxed bg-white">
                {faq.answer}
              </div>
            </motion.details>
          ))}
        </div>
      </section>

      {/* Contact Section */}
      <section className="container mx-auto px-6">
        <div className="bg-brand-brown rounded-[4rem] overflow-hidden relative shadow-2xl">
          <div className="absolute top-0 right-0 w-1/2 h-full bg-brand-orange/10 blur-[120px] rounded-full translate-x-1/2" />
          
          <div className="grid grid-cols-1 lg:grid-cols-2">
            <div className="p-12 lg:p-24 space-y-12 relative z-10">
              <div>
                <h2 className="text-5xl font-black text-white mb-6 italic">Let's grow <span className="text-brand-yellow">Together.</span></h2>
                <p className="text-white/60 font-medium text-lg leading-relaxed">
                  Have specific questions or need help with onboarding? Our partner support team is here for you 24/7.
                </p>
              </div>

              <div className="space-y-8">
                <div className="flex items-center gap-6 group">
                  <div className="w-14 h-14 bg-white/10 rounded-2xl flex items-center justify-center text-brand-yellow group-hover:bg-brand-yellow group-hover:text-brand-brown transition-all">
                    <Mail size={24} />
                  </div>
                  <div>
                    <p className="text-[10px] font-black uppercase tracking-widest text-white/40">Email Us</p>
                    <p className="text-lg font-bold text-white">partners@infiesta.com</p>
                  </div>
                </div>
                <div className="flex items-center gap-6 group">
                  <div className="w-14 h-14 bg-white/10 rounded-2xl flex items-center justify-center text-brand-yellow group-hover:bg-brand-yellow group-hover:text-brand-brown transition-all">
                    <Phone size={24} />
                  </div>
                  <div>
                    <p className="text-[10px] font-black uppercase tracking-widest text-white/40">Technical Support</p>
                    <p className="text-lg font-bold text-white">+91 1800-INFIESTA</p>
                  </div>
                </div>
                <div className="flex items-center gap-6 group">
                  <div className="w-14 h-14 bg-white/10 rounded-2xl flex items-center justify-center text-brand-yellow group-hover:bg-brand-yellow group-hover:text-brand-brown transition-all">
                    <MapPin size={24} />
                  </div>
                  <div>
                    <p className="text-[10px] font-black uppercase tracking-widest text-white/40">Headquarters</p>
                    <p className="text-lg font-bold text-white">Kalyani Nagar, Pune, MH</p>
                  </div>
                </div>
              </div>
            </div>

            <div className="bg-white/5 p-12 lg:p-24 backdrop-blur-sm relative border-l border-white/5">
              <form className="space-y-6" onSubmit={(e) => e.preventDefault()}>
                <div className="grid grid-cols-2 gap-6">
                  <div className="space-y-2">
                    <label className="text-[10px] font-black uppercase tracking-widest text-white/40 ml-4">Full Name</label>
                    <input type="text" className="w-full bg-white/5 border border-white/10 rounded-2xl px-6 py-4 text-white text-sm font-bold focus:border-brand-yellow outline-none" />
                  </div>
                  <div className="space-y-2">
                    <label className="text-[10px] font-black uppercase tracking-widest text-white/40 ml-4">Phone</label>
                    <input type="tel" className="w-full bg-white/5 border border-white/10 rounded-2xl px-6 py-4 text-white text-sm font-bold focus:border-yellow-400 outline-none" />
                  </div>
                </div>
                <div className="space-y-2">
                  <label className="text-[10px] font-black uppercase tracking-widest text-white/40 ml-4">Business Category</label>
                  <select className="w-full bg-white/5 border border-white/10 rounded-2xl px-6 py-4 text-white text-sm font-bold focus:border-brand-yellow outline-none appearance-none">
                    <option className="text-brand-brown">Catering</option>
                    <option className="text-brand-brown">Photography</option>
                    <option className="text-brand-brown">Decor</option>
                  </select>
                </div>
                <div className="space-y-2">
                  <label className="text-[10px] font-black uppercase tracking-widest text-white/40 ml-4">Your Message</label>
                  <textarea rows="4" className="w-full bg-white/5 border border-white/10 rounded-2xl px-6 py-4 text-white text-sm font-bold focus:border-brand-yellow outline-none resize-none" />
                </div>
                <button className="w-full py-5 bg-brand-yellow text-brand-brown rounded-3xl text-sm font-black uppercase tracking-widest hover:bg-white transition-all transform active:scale-95 flex items-center justify-center gap-3">
                  <Send size={20} /> Send Inquiry
                </button>
              </form>
            </div>
          </div>
        </div>
      </section>
    </div>
  );
}
