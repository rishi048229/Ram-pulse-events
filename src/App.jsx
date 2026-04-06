import Header from './components/Header';
import HeroSection from './components/HeroSection';
import BenefitsSection from './components/BenefitsSection';
import PlatformFeatures from './components/PlatformFeatures';
import FloatingQuotes from './components/FloatingQuotes';
import ServicesSection from './components/ServicesSection';
import VisionSection from './components/VisionSection';
import CountdownSection from './components/CountdownSection';
import Footer from './components/Footer';

export default function App() {
  return (
    <div className="relative">
      <Header />
      <main className="w-full">
        <HeroSection />
        <div className="relative w-full">
          <BenefitsSection />
          
          <div className="h-20 md:h-32 w-full" />
          
          {/* New Unified Platform Section */}
          <PlatformFeatures />
          
          <div className="h-20 md:h-32 w-full" />
          
          <FloatingQuotes />
          
          <ServicesSection />
          
          <div className="h-20 md:h-32 w-full" />
          <VisionSection />
          
          <div className="h-20 md:h-32 w-full" />
          <CountdownSection />
          
          {/* Large gap before footer */}
          <div className="h-40 md:h-64 w-full" />
        </div>
      </main>
      <Footer />
    </div>
  );
}
