/* eslint-disable */
import { useRef, useEffect } from 'react';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { Users, PartyPopper, Handshake, Globe } from 'lucide-react';

gsap.registerPlugin(ScrollTrigger);

const stats = [
  { label: 'Events Managed', value: 5000, suffix: '+', icon: PartyPopper, color: 'text-[#EC6426]' },
  { label: 'Happy Clients', value: 12000, suffix: '+', icon: Users, color: 'text-[#F8A91F]' },
  { label: 'Verified Vendors', value: 850, suffix: '+', icon: Handshake, color: 'text-[#632713]' },
  { label: 'Cities Covered', value: 25, suffix: '', icon: Globe, color: 'text-[#EC6426]' },
];

export default function StatsSection() {
  const containerRef = useRef(null);

  useEffect(() => {
    const ctx = gsap.context(() => {
      const nums = document.querySelectorAll('.stat-number');
      
      nums.forEach((num) => {
        const targetValue = parseInt(num.getAttribute('data-target'));
        gsap.to(num, {
          innerText: targetValue,
          duration: 3,
          snap: { innerText: 1 },
          scrollTrigger: {
            trigger: num,
            start: 'top 90%',
            toggleActions: 'play none none none',
          },
        });
      });
    }, containerRef);

    return () => ctx.revert();
  }, []);

  return (
    <section ref={containerRef} className="py-32 px-6 w-full flex flex-col items-center bg-[#FDE3CF]">
      <div className="max-w-7xl mx-auto grid grid-cols-2 md:grid-cols-4 gap-12 w-full">
        {stats.map((stat, i) => (
          <div key={i} className="flex flex-col items-center text-center group">
            <div className={`w-16 h-16 rounded-2xl bg-white shadow-xl flex items-center justify-center mb-6 transform group-hover:scale-110 transition-transform duration-500`}>
              <stat.icon className={stat.color} size={32} />
            </div>
            <div className="flex items-baseline gap-1 justify-center">
              <span 
                className="stat-number text-4xl md:text-6xl font-['Outfit'] font-black text-[#632713]"
                data-target={stat.value}
              >
                0
              </span>
              <span className="text-2xl md:text-3xl font-bold text-[#EC6426]">{stat.suffix}</span>
            </div>
            <p className="text-lg text-[#632713]/60 font-medium mt-2">{stat.label}</p>
          </div>
        ))}
      </div>
    </section>
  );
}
