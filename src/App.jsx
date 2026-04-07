import { useEffect } from 'react';
import Lenis from 'lenis';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import Header from './components/Header';
import HeroSection from './components/HeroSection';
import BenefitsSection from './components/BenefitsSection';
import PlatformFeatures from './components/PlatformFeatures';
import FloatingQuotes from './components/FloatingQuotes';
import StorytellingSection from './components/StorytellingSection';
import PuneMapSection from './components/PuneMapSection';
import StatsSection from './components/StatsSection';
import VendorPreview from './components/VendorPreview';
import VisionSection from './components/VisionSection';
import CountdownSection from './components/CountdownSection';
import Footer from './components/Footer';

gsap.registerPlugin(ScrollTrigger);

export default function App() {
  useEffect(() => {
    const lenis = new Lenis({
      duration: 1.2,
      easing: (t) => Math.min(1, 1.001 - Math.pow(2, -10 * t)),
      smoothWheel: true,
      wheelMultiplier: 1,
      touchMultiplier: 2,
    });

    lenis.on('scroll', ScrollTrigger.update);

    gsap.ticker.add((time) => {
      lenis.raf(time * 1000);
    });

    gsap.ticker.lagSmoothing(0);
    
    // Robust refresh intervals to fix height calculations across pinned sections
    const refresh = () => ScrollTrigger.refresh();
    
    // Refresh at key intervals
    const timers = [
      setTimeout(refresh, 250),
      setTimeout(refresh, 1000),
      setTimeout(refresh, 3000),
    ];

    window.addEventListener('load', refresh);
    
    return () => {
      lenis.destroy();
      gsap.ticker.remove(lenis.raf);
      timers.forEach(clearTimeout);
      window.removeEventListener('load', refresh);
    };
  }, []);

  return (
    <div className="relative bg-black selection:bg-[#EC6426] selection:text-white">
      <Header />
      <main className="w-full">
        <HeroSection />
        <BenefitsSection />
        <PlatformFeatures />
        <FloatingQuotes />
        <StorytellingSection />
        <PuneMapSection />
        <StatsSection />
        <VendorPreview />
        <VisionSection />
        <CountdownSection />
      </main>
      <Footer />
    </div>
  );
}
