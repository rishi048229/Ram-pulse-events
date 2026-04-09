import React, { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Check, ChevronRight, ChevronLeft, Calendar, DollarSign, Clock, PartyPopper } from 'lucide-react';

const STEPS = [
  { id: 1, title: 'Event Type', icon: <PartyPopper size={20} /> },
  { id: 2, title: 'Set Budget', icon: <DollarSign size={20} /> },
  { id: 3, title: 'Select Providers', icon: <Check size={20} /> },
  { id: 4, title: 'Timeline', icon: <Clock size={20} /> },
  { id: 5, title: 'Finalize', icon: <Calendar size={20} /> }
];

export default function EventPlanning() {
  const [currentStep, setCurrentStep] = useState(1);
  const [eventData, setEventData] = useState({
    type: '',
    budget: 50000,
    guests: 100,
    vendorsSelected: [],
    date: ''
  });

  const nextStep = () => setCurrentStep(prev => Math.min(prev + 1, STEPS.length));
  const prevStep = () => setCurrentStep(prev => Math.max(prev - 1, 1));

  const renderStepContent = () => {
    switch (currentStep) {
      case 1:
        return (
          <motion.div 
            key="step1"
            className="space-y-8"
            initial={{ opacity: 0, x: 20 }} animate={{ opacity: 1, x: 0 }} exit={{ opacity: 0, x: -20 }}
          >
            <h2 className="text-3xl font-black text-brand-brown">What kind of event are you planning?</h2>
            <div className="grid grid-cols-2 md:grid-cols-3 gap-4">
              {['Wedding', 'Birthday', 'Corporate', 'Baby Shower', 'Anniversary', 'Other'].map(type => (
                <button 
                  key={type}
                  className={`p-6 rounded-2xl border-2 font-bold transition-all ${
                    eventData.type === type 
                      ? 'border-brand-orange bg-brand-orange/5 text-brand-orange ring-4 ring-brand-orange/10' 
                      : 'border-brand-cream bg-white text-brand-brown-light hover:border-brand-orange/30'
                  }`}
                  onClick={() => setEventData({...eventData, type})}
                >
                  {type}
                </button>
              ))}
            </div>
          </motion.div>
        );
      case 2:
        return (
          <motion.div 
            key="step2"
            className="space-y-8"
            initial={{ opacity: 0, x: 20 }} animate={{ opacity: 1, x: 0 }} exit={{ opacity: 0, x: -20 }}
          >
            <h2 className="text-3xl font-black text-brand-brown">Set your preferences</h2>
            <div className="space-y-6">
              <div className="space-y-2">
                <label className="text-sm font-black text-brand-brown/70 uppercase tracking-widest">Estimated Budget (₹)</label>
                <input 
                  type="number" 
                  className="w-full bg-brand-cream/20 border-2 border-brand-cream rounded-2xl p-4 font-bold text-xl focus:outline-none focus:border-brand-orange transition-all" 
                  value={eventData.budget}
                  onChange={e => setEventData({...eventData, budget: e.target.value})}
                />
              </div>
              <div className="space-y-2">
                <label className="text-sm font-black text-brand-brown/70 uppercase tracking-widest">Estimated Guest Count</label>
                <input 
                  type="number" 
                  className="w-full bg-brand-cream/20 border-2 border-brand-cream rounded-2xl p-4 font-bold text-xl focus:outline-none focus:border-brand-orange transition-all" 
                  value={eventData.guests}
                  onChange={e => setEventData({...eventData, guests: e.target.value})}
                />
              </div>
            </div>
          </motion.div>
        );
      case 3:
      case 4:
      case 5:
        return (
          <motion.div 
            key={`step${currentStep}`}
            className="space-y-6 text-center py-12"
            initial={{ opacity: 0, x: 20 }} animate={{ opacity: 1, x: 0 }} exit={{ opacity: 0, x: -20 }}
          >
            <div className="w-20 h-20 rounded-full bg-brand-cream flex items-center justify-center mx-auto mb-6 text-brand-orange">
              {STEPS[currentStep-1].icon}
            </div>
            <h2 className="text-3xl font-black text-brand-brown">{STEPS[currentStep-1].title} Details</h2>
            <p className="text-brand-brown-light text-lg max-w-md mx-auto">This section is currently under development. Soon you will be able to customize your {STEPS[currentStep-1].title.toLowerCase()} selections here.</p>
          </motion.div>
        );
      default:
        return null;
    }
  };

  return (
    <div className="container mx-auto px-6 py-12">
      <div className="text-center mb-16">
        <h1 className="text-4xl md:text-6xl font-black text-brand-brown mb-4">
          Plan Your <span className="bg-gradient-to-r from-brand-orange to-brand-yellow bg-clip-text text-transparent italic">Event</span>
        </h1>
        <p className="text-brand-brown-light text-lg">Let's map out the perfect celebration step-by-step.</p>
      </div>

      <div className="flex flex-col lg:flex-row gap-12">
        {/* Progress Tracker */}
        <div className="lg:w-64 flex lg:flex-col gap-6 overflow-x-auto lg:overflow-visible pb-4 lg:pb-0 scrollbar-hide">
          {STEPS.map((step, index) => (
            <div key={step.id} className="flex relative group">
              <div className="flex items-center lg:items-start gap-4 z-10">
                <div className={`w-12 h-12 rounded-2xl flex items-center justify-center transition-all duration-500 shadow-sm shrink-0 font-bold ${
                  currentStep === step.id 
                    ? 'bg-brand-orange text-white scale-110 shadow-lg shadow-brand-orange/20' 
                    : currentStep > step.id 
                    ? 'bg-emerald-500 text-white' 
                    : 'bg-white border-2 border-brand-cream text-brand-brown-light'
                }`}>
                  {currentStep > step.id ? <Check size={20} fontWeight="900" /> : step.icon}
                </div>
                <div className="hidden lg:block pt-1">
                  <p className={`text-[10px] font-black uppercase tracking-widest ${currentStep >= step.id ? 'text-brand-orange' : 'text-brand-brown-light/60'}`}>Step 0{step.id}</p>
                  <p className={`font-black whitespace-nowrap ${currentStep >= step.id ? 'text-brand-brown' : 'text-brand-brown-light'}`}>{step.title}</p>
                </div>
              </div>
              
              {index < STEPS.length - 1 && (
                <div className={`hidden lg:block absolute left-6 top-12 w-0.5 h-6 -ml-[1px] ${currentStep > step.id ? 'bg-emerald-500' : 'bg-brand-cream'}`} />
              )}
            </div>
          ))}
        </div>

        {/* Main Content Area */}
        <div className="flex-1">
          <div className="bg-white rounded-[2.5rem] p-8 md:p-16 border border-brand-cream/50 shadow-card min-h-[550px] flex flex-col justify-between">
            <AnimatePresence mode="wait">
              {renderStepContent()}
            </AnimatePresence>

            <div className="flex items-center justify-between pt-12 border-t border-brand-cream mt-12">
              <button 
                className={`flex items-center gap-2 px-8 py-4 rounded-2xl font-black text-brand-brown-light hover:bg-brand-cream/30 transition-all ${currentStep === 1 ? 'opacity-0 pointer-events-none' : 'opacity-100'}`}
                onClick={prevStep}
              >
                <ChevronLeft size={20} /> Back
              </button>
              
              {currentStep < STEPS.length ? (
                <button 
                  className="flex items-center gap-2 bg-brand-orange text-white px-10 py-4 rounded-2xl font-black shadow-xl shadow-brand-orange/20 hover:bg-brand-orange-dark transition-all active:scale-95" 
                  onClick={nextStep}
                >
                  Next Step <ChevronRight size={20} />
                </button>
              ) : (
                <button 
                  className="flex items-center gap-2 bg-emerald-600 text-white px-10 py-4 rounded-2xl font-black shadow-xl shadow-emerald-600/20 hover:bg-emerald-700 transition-all active:scale-95" 
                  onClick={() => alert('Event Planning Saved!')}
                >
                  Finalize Event <Check size={20} />
                </button>
              )}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
