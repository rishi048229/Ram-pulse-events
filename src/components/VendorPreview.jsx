/* eslint-disable */
import { useRef } from 'react';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { useGSAP } from '@gsap/react';
import { MapPin, Star, ShieldCheck, Heart, ArrowRight, ChefHat, Diamond, Music, Camera } from 'lucide-react';

gsap.registerPlugin(ScrollTrigger);

const vendors = [
  {
    name: 'Gourmet Delights',
    category: 'Catering',
    rating: 4.9,
    reviews: 128,
    price: '₹₹₹',
    location: 'Baner, Pune',
    icon: ChefHat,
    image: 'https://images.unsplash.com/photo-1555244162-803834f70033?w=800&auto=format&fit=crop&q=60'
  },
  {
    name: 'Floral Dreams',
    category: 'Decoration',
    rating: 4.8,
    reviews: 95,
    price: '₹₹',
    location: 'Koregaon Park, Pune',
    icon: Diamond,
    image: 'https://images.unsplash.com/photo-1519741497674-611481863552?w=800&auto=format&fit=crop&q=60'
  },
  {
    name: 'Beat Masters',
    category: 'Music & DJ',
    rating: 5.0,
    reviews: 210,
    price: '₹₹₹',
    location: 'Viman Nagar, Pune',
    icon: Music,
    image: 'https://images.unsplash.com/photo-1470225620780-dba8ba36b745?w=800&auto=format&fit=crop&q=60'
  },
  {
    name: 'Candid Shots',
    category: 'Photography',
    rating: 4.9,
    reviews: 156,
    price: '₹₹',
    location: 'Hinjewadi, Pune',
    icon: Camera,
    image: 'https://images.unsplash.com/photo-1516035069371-29a1b244cc32?w=800&auto=format&fit=crop&q=60'
  }
];

export default function VendorPreview() {
  const containerRef = useRef(null);

  useGSAP(() => {
    const cards = gsap.utils.toArray('.vendor-card');
    
    gsap.fromTo(cards, 
      { y: 60, opacity: 0 },
      {
        y: 0,
        opacity: 1,
        scale: 1,
        stagger: 0.1,
        duration: 0.8,
        ease: 'power2.out',
        scrollTrigger: {
          trigger: containerRef.current,
          start: 'top 95%', 
          toggleActions: 'play none none none'
        }
      }
    );

    // Final refresh to ensure positions are correct
    setTimeout(() => ScrollTrigger.refresh(), 1000);
  }, { scope: containerRef });

  return (
    <section ref={containerRef} className="py-32 px-6 w-full bg-[#FDE3CF] overflow-hidden">
      <style>{`
        @keyframes rotate-border {
          0% { transform: rotate(0deg); }
          100% { transform: rotate(360deg); }
        }
        .running-border {
          position: relative;
          padding: 3px;
          border-radius: 2.8rem;
          overflow: hidden;
          background: rgba(255, 255, 255, 0.4);
          transition: all 0.5s ease;
        }
        .running-border::before {
          content: '';
          position: absolute;
          top: -50%;
          left: -50%;
          width: 200%;
          height: 200%;
          background: conic-gradient(
            transparent, 
            transparent, 
            transparent, 
            #F8A91F, 
            #EC6426, 
            #F8A91F
          );
          animation: rotate-border 4s linear infinite;
          opacity: 0;
          transition: opacity 0.5s ease;
        }
        .running-border:hover::before {
          opacity: 1;
        }
        .card-inner {
          position: relative;
          z-index: 10;
          background: white;
          border-radius: 2.5rem;
          height: 100%;
          width: 100%;
          overflow: hidden;
        }
      `}</style>

      <div className="max-w-7xl mx-auto flex flex-col items-center">
        <div className="text-center mb-20">
          <span className="inline-block px-4 py-1.5 rounded-full bg-[#EC6426]/10 text-[#EC6426] text-xs font-black tracking-[4px] uppercase mb-6">
            Marketplace Preview
          </span>
          <h2 className="text-4xl md:text-6xl font-['Outfit'] font-black text-[#632713] mb-6">
            Find Your Perfect Partners
          </h2>
          <p className="text-xl text-[#632713]/60 max-w-2xl mx-auto">
            Get access to hundreds of verified vendors, from niche decorators to world-class caterers.
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-10 w-full">
          {vendors.map((vendor, i) => (
            <div key={i} className="vendor-card group running-border transition-all duration-500 hover:-translate-y-4 opacity-0">
              <div className="card-inner shadow-[0_20px_50px_rgba(99,39,19,0.08)]">
                {/* Image & Badge Area */}
                <div className="relative h-64 overflow-hidden">
                  <img 
                    src={vendor.image} 
                    alt={vendor.name} 
                    className="w-full h-full object-cover transition-transform duration-700 group-hover:scale-110" 
                  />
                  {/* Dark overlay for text visibility */}
                  <div className="absolute inset-x-0 top-0 h-1/2 bg-gradient-to-b from-black/40 to-transparent p-6">
                    <div className="px-5 py-2 bg-white/20 backdrop-blur-md rounded-full text-[10px] font-black text-white shadow-sm border border-white/20 inline-block">
                      {vendor.category}
                    </div>
                  </div>
                  <div className="absolute top-6 right-6 h-12 w-12 bg-white/20 backdrop-blur-md rounded-full flex items-center justify-center text-white cursor-pointer hover:bg-[#EC6426] transition-colors border border-white/20">
                    <Heart size={22} className={i % 2 === 0 ? 'fill-red-500 text-red-500' : ''} />
                  </div>
                  {/* Price Tag Overlay */}
                  <div className="absolute bottom-4 left-6 px-4 py-1.5 bg-[#632713] text-[#F8A91F] font-black rounded-lg text-sm shadow-xl">
                    {vendor.price}
                  </div>
                </div>

                {/* Content Area */}
                <div className="p-10">
                  <div className="flex items-center gap-2 mb-4">
                    <div className="flex items-center gap-1">
                      {[...Array(5)].map((_, j) => (
                        <Star key={j} size={12} className={j < Math.floor(vendor.rating) ? 'text-[#F8A91F] fill-[#F8A91F]' : 'text-gray-200'} />
                      ))}
                    </div>
                    <span className="text-sm font-black text-[#632713] ml-1">{vendor.rating}</span>
                    <span className="text-xs text-[#632713]/40 font-bold uppercase tracking-tighter">({vendor.reviews} Reviews)</span>
                  </div>

                  <h3 className="text-2xl font-['Outfit'] font-black text-[#632713] mb-4 group-hover:text-[#EC6426] transition-colors leading-tight">
                    {vendor.name}
                  </h3>

                  <div className="flex flex-col gap-3 mb-10">
                    <div className="flex items-center gap-3 text-sm text-[#632713]/70 font-bold">
                      <div className="w-8 h-8 rounded-lg bg-[#EC6426]/10 flex items-center justify-center text-[#EC6426]">
                        <MapPin size={16} />
                      </div>
                      {vendor.location}
                    </div>
                    <div className="flex items-center gap-3 text-sm text-green-600 font-black">
                      <div className="w-8 h-8 rounded-lg bg-green-100 flex items-center justify-center">
                        <ShieldCheck size={16} />
                      </div>
                      VERIFIED PARTNER
                    </div>
                  </div>
                  
                  <button className="w-full flex items-center justify-center gap-3 py-5 px-6 rounded-2xl bg-[#632713] group-hover:bg-[#EC6426] text-white font-black text-sm transition-all shadow-xl hover:shadow-[0_15px_30px_rgba(236,100,38,0.3)]">
                    View Full Profile
                    <ArrowRight size={20} className="transition-transform group-hover:translate-x-2" />
                  </button>
                </div>
              </div>
            </div>
          ))}
        </div>

        <button className="mt-20 px-16 py-6 rounded-full bg-[#632713] text-white font-['Outfit'] font-black text-2xl shadow-2xl hover:scale-105 active:scale-95 transition-all flex items-center gap-4 hover:shadow-[0_20px_60px_rgba(99,39,19,0.3)]">
          Explore All Marketplace
          <ArrowRight size={28} />
        </button>
      </div>
    </section>
  );
}
