import React, { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { 
  Check, ChevronRight, ChevronLeft, Building2, User, Phone, 
  Mail, MapPin, Briefcase, Camera, Image, Video, ShieldCheck, 
  Info, CreditCard, Upload, Minus, Plus, Search
} from 'lucide-react';
import { useNavigate } from 'react-router-dom';
import { useVendor } from '../VendorContext';

const CATEGORIES = [
  'Caterers', 'Decorators', 'Photographers', 'Videographers', 
  'Makeup Artists', 'Pandits / Religious Services', 'DJ / Sound', 
  'Event Managers', 'Jewelry Rental', 'Event Rentals', 
  'Hotels / Venues', 'Marriage Lawns', 'Bulk Food Providers', 
  'Premium Event Planners'
];

export default function JoinAsVendor() {
  const navigate = useNavigate();
  const { login } = useVendor();
  const [step, setStep] = useState(1);
  const totalSteps = 5;

  // Form State
  const [formData, setFormData] = useState({
    fullName: '', businessName: '', phone: '', email: '', city: '', experience: '',
    selectedServices: [],
    startingPrice: '', negotiable: 'No',
    packages: [{ id: Date.now(), name: 'Basic', price: '', desc: '' }],
    portfolioDocs: [], verificationDocs: []
  });

  const nextStep = () => setStep(prev => Math.min(prev + 1, totalSteps));
  const prevStep = () => setStep(prev => Math.max(prev - 1, 1));

  const updateFormData = (key, value) => setFormData(prev => ({ ...prev, [key]: value }));

  const toggleService = (service) => {
    const current = formData.selectedServices;
    if (current.includes(service)) {
      updateFormData('selectedServices', current.filter(s => s !== service));
    } else {
      updateFormData('selectedServices', [...current, service]);
    }
  };

  const addPackage = () => {
    updateFormData('packages', [...formData.packages, { id: Date.now(), name: '', price: '', desc: '' }]);
  };

  const removePackage = (id) => {
    if (formData.packages.length > 1) {
      updateFormData('packages', formData.packages.filter(p => p.id !== id));
    }
  };

  const handleFinish = () => {
    // Mock finish - login and go to dashboard
    login();
    navigate('/portal/dashboard');
  };

  const progress = (step / totalSteps) * 100;

  return (
    <div className="min-h-screen bg-[#FBFAF9] pt-28 pb-20 px-6">
      <div className="max-w-4xl mx-auto">
        {/* Progress Header */}
        <div className="mb-12">
          <div className="flex justify-between items-end mb-4">
            <div>
              <p className="text-[10px] font-black uppercase tracking-[0.2em] text-brand-orange mb-1">Onboarding Process</p>
              <h1 className="text-3xl font-black text-brand-brown">Create Your Partner Profile</h1>
            </div>
            <div className="text-right">
               <span className="text-2xl font-black text-brand-brown">{step}</span>
               <span className="text-brand-brown/30 font-bold ml-1">/ {totalSteps}</span>
            </div>
          </div>
          <div className="w-full h-2 bg-brand-cream rounded-full overflow-hidden">
            <motion.div 
              initial={{ width: 0 }}
              animate={{ width: `${progress}%` }}
              className="h-full bg-brand-orange" 
            />
          </div>
        </div>

        <div className="bg-white rounded-[3rem] p-8 lg:p-12 shadow-2xl shadow-brand-brown/5 border border-brand-cream/50 min-h-[500px] flex flex-col">
          <AnimatePresence mode="wait">
            <motion.div
              key={step}
              initial={{ opacity: 0, x: 20 }}
              animate={{ opacity: 1, x: 0 }}
              exit={{ opacity: 0, x: -20 }}
              className="flex-1"
            >
              {/* STEP 1: BASIC DETAILS */}
              {step === 1 && (
                <div className="space-y-8">
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                    <Field label="Full Name" icon={<User size={18}/>}>
                      <input 
                        className="input-field" 
                        placeholder="e.g. Rajesh Sharma" 
                        value={formData.fullName}
                        onChange={(e) => updateFormData('fullName', e.target.value)}
                      />
                    </Field>
                    <Field label="Business Name" icon={<Building2 size={18}/>}>
                      <input 
                        className="input-field" 
                        placeholder="e.g. Royal Caterers" 
                        value={formData.businessName}
                        onChange={(e) => updateFormData('businessName', e.target.value)}
                      />
                    </Field>
                    <Field label="Phone Number" icon={<Phone size={18}/>}>
                      <input 
                        className="input-field" 
                        placeholder="+91 98765 43210" 
                        value={formData.phone}
                        onChange={(e) => updateFormData('phone', e.target.value)}
                      />
                    </Field>
                    <Field label="Email Address" icon={<Mail size={18}/>}>
                      <input 
                        className="input-field" 
                        placeholder="rajesh@example.com" 
                        value={formData.email}
                        onChange={(e) => updateFormData('email', e.target.value)}
                      />
                    </Field>
                    <Field label="City" icon={<MapPin size={18}/>}>
                      <input 
                        className="input-field" 
                        placeholder="Pune, Maharashtra" 
                        value={formData.city}
                        onChange={(e) => updateFormData('city', e.target.value)}
                      />
                    </Field>
                    <Field label="Years of Experience" icon={<Briefcase size={18}/>}>
                      <input 
                        type="number" 
                        className="input-field" 
                        placeholder="e.g. 5" 
                        value={formData.experience}
                        onChange={(e) => updateFormData('experience', e.target.value)}
                      />
                    </Field>
                  </div>
                </div>
              )}

              {/* STEP 2: SERVICE SELECTION */}
              {step === 2 && (
                <div className="space-y-6">
                  <div className="flex justify-between items-center mb-4">
                    <h3 className="font-black text-brand-brown text-lg">Select Your Services</h3>
                    <span className="text-xs font-bold text-brand-orange bg-brand-orange/10 px-3 py-1 rounded-full">{formData.selectedServices.length} Selected</span>
                  </div>
                  <div className="grid grid-cols-2 md:grid-cols-3 gap-4">
                    {CATEGORIES.map(service => (
                      <button
                        key={service}
                        onClick={() => toggleService(service)}
                        className={`p-4 rounded-2xl text-sm font-bold border-2 transition-all flex items-center justify-between group ${
                          formData.selectedServices.includes(service)
                          ? 'border-brand-orange bg-brand-orange/5 text-brand-orange shadow-lg shadow-brand-orange/5'
                          : 'border-brand-cream/50 text-brand-brown/60 hover:border-brand-orange/30'
                        }`}
                      >
                        <span className="text-left leading-tight">{service}</span>
                        <div className={`w-5 h-5 min-w-[20px] rounded-full flex items-center justify-center border-2 transition-all ${
                          formData.selectedServices.includes(service) ? 'bg-brand-orange border-brand-orange text-white' : 'border-brand-cream group-hover:border-brand-orange/30'
                        }`}>
                          {formData.selectedServices.includes(service) && <Check size={12} />}
                        </div>
                      </button>
                    ))}
                  </div>
                </div>
              )}

              {/* STEP 3: PRICING & PACKAGES */}
              {step === 3 && (
                <div className="space-y-10">
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-8 mb-10 pb-10 border-b border-brand-cream/30">
                     <Field label="Starting Price (₹)" icon={<CreditCard size={18}/>}>
                        <input 
                          type="number" 
                          className="input-field" 
                          placeholder="e.g. 500" 
                          value={formData.startingPrice}
                          onChange={(e) => updateFormData('startingPrice', e.target.value)}
                        />
                     </Field>
                     <div>
                       <label className="text-[10px] uppercase font-black tracking-widest text-brand-brown/40 ml-2 block mb-2 font-black">Negotiable Pricing</label>
                       <div className="flex gap-4">
                         {['Yes', 'No'].map(opt => (
                           <button
                             key={opt}
                             onClick={() => updateFormData('negotiable', opt)}
                             className={`flex-1 py-4 px-6 rounded-xl font-bold border-2 transition-all ${
                               formData.negotiable === opt ? 'border-brand-orange bg-brand-orange/5 text-brand-orange' : 'border-brand-cream/50 text-brand-brown/40'
                             }`}
                           >
                             {opt}
                           </button>
                         ))}
                       </div>
                     </div>
                  </div>

                  <div className="space-y-6">
                    <div className="flex justify-between items-center">
                      <h3 className="font-black text-brand-brown text-lg">Service Packages</h3>
                      <button onClick={addPackage} className="text-brand-orange font-bold text-xs uppercase tracking-widest flex items-center gap-2 hover:bg-brand-orange/5 px-4 py-2 rounded-xl transition-all">
                        <Plus size={16} /> Add Package
                      </button>
                    </div>
                    
                    {formData.packages.map((pkg, idx) => (
                      <div key={pkg.id} className="p-6 bg-[#FAF9F6] rounded-3xl relative border border-brand-cream/50 group">
                        <button 
                          onClick={() => removePackage(pkg.id)}
                          className="absolute -top-3 -right-3 w-8 h-8 bg-white text-red-500 rounded-full shadow-lg flex items-center justify-center hover:bg-red-50 opacity-0 group-hover:opacity-100 transition-opacity border border-red-100"
                        >
                          <Minus size={14} />
                        </button>
                        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                           <input 
                             placeholder="Package Name (e.g. Gold Wedding)" 
                             className="bg-white border-2 border-brand-cream/50 rounded-xl px-4 py-3 text-sm font-bold focus:border-brand-orange outline-none transition-all"
                             value={pkg.name}
                             onChange={(e) => {
                               const newPkgs = [...formData.packages];
                               newPkgs[idx].name = e.target.value;
                               updateFormData('packages', newPkgs);
                             }}
                           />
                           <input 
                             placeholder="Price (₹)" 
                             type="number"
                             className="bg-white border-2 border-brand-cream/50 rounded-xl px-4 py-3 text-sm font-bold focus:border-brand-orange outline-none transition-all"
                             value={pkg.price}
                             onChange={(e) => {
                               const newPkgs = [...formData.packages];
                               newPkgs[idx].price = e.target.value;
                               updateFormData('packages', newPkgs);
                             }}
                           />
                           <textarea 
                             placeholder="Package Description & Features" 
                             className="md:col-span-2 bg-white border-2 border-brand-cream/50 rounded-xl px-4 py-3 text-sm font-medium focus:border-brand-orange outline-none transition-all resize-none h-24"
                             value={pkg.desc}
                             onChange={(e) => {
                               const newPkgs = [...formData.packages];
                               newPkgs[idx].desc = e.target.value;
                               updateFormData('packages', newPkgs);
                             }}
                           />
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
              )}

              {/* STEP 4: PORTFOLIO UPLOAD */}
              {step === 4 && (
                <div className="space-y-10">
                  <div>
                    <h3 className="font-black text-brand-brown text-lg mb-2">Showcase Your Work</h3>
                    <p className="text-sm text-brand-brown/50 font-medium">Upload high-quality images of your previous successful events.</p>
                  </div>

                  <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
                    <div className="space-y-6">
                       <label className="flex flex-col items-center justify-center gap-4 w-full h-64 border-2 border-dashed border-brand-cream/50 rounded-[2.5rem] bg-brand-cream/5 cursor-pointer hover:bg-brand-cream/10 transition-all hover:border-brand-orange/50">
                         <div className="w-16 h-16 bg-brand-orange/10 rounded-2xl flex items-center justify-center text-brand-orange">
                           <Image size={32} />
                         </div>
                         <div className="text-center">
                           <p className="text-sm font-black text-brand-brown">Drop photos here</p>
                           <p className="text-xs text-brand-brown/40 font-bold uppercase tracking-widest mt-1">or click to browse</p>
                         </div>
                         <input type="file" multiple className="hidden" />
                       </label>
                       
                       <div className="bg-brand-yellow/5 p-6 rounded-2xl border border-brand-yellow/20 flex items-start gap-4">
                         <Info className="text-brand-yellow shrink-0" size={20} />
                         <div className="text-xs font-bold text-brand-brown/70 leading-relaxed uppercase tracking-wider font-black">
                           Images must represent real work. No stock images allowed. Minimum resolution: 1080p.
                         </div>
                       </div>
                    </div>

                    <div className="space-y-6">
                       <label className="flex flex-col items-center justify-center gap-4 w-full h-64 border-2 border-dashed border-brand-cream/50 rounded-[2.5rem] bg-brand-cream/5 cursor-pointer hover:bg-brand-cream/10 transition-all hover:border-brand-orange/50">
                         <div className="w-16 h-16 bg-blue-100/50 rounded-2xl flex items-center justify-center text-blue-600">
                           <Video size={32} />
                         </div>
                         <div className="text-center">
                           <p className="text-sm font-black text-brand-brown">Drop videos here</p>
                           <p className="text-xs text-brand-brown/40 font-bold uppercase tracking-widest mt-1">Max size: 50MB</p>
                         </div>
                         <input type="file" multiple className="hidden" />
                       </label>
                       
                       <div className="grid grid-cols-4 gap-2">
                         {[1,2,3,4].map(i => (
                           <div key={i} className="aspect-square bg-brand-cream/10 rounded-xl border border-brand-cream/30 flex items-center justify-center text-brand-cream/40">
                             <Image size={16} />
                           </div>
                         ))}
                       </div>
                    </div>
                  </div>
                </div>
              )}

              {/* STEP 5: IDENTITY VERIFICATION */}
              {step === 5 && (
                <div className="space-y-10">
                   <div className="text-center max-w-lg mx-auto mb-10">
                     <div className="w-20 h-20 bg-emerald-50 text-emerald-500 rounded-3xl flex items-center justify-center mx-auto mb-6 shadow-xl shadow-emerald-500/10">
                       <ShieldCheck size={40} />
                     </div>
                     <h3 className="text-3xl font-black text-brand-brown mb-4 tracking-tight leading-tight">One Last Step!</h3>
                     <p className="text-brand-brown/50 font-medium">Verify your business to receive the <span className="text-emerald-600 font-bold">Verified Partner Badge</span> and increase your trust.</p>
                   </div>

                   <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                     <div className="p-8 border-2 border-brand-cream/50 rounded-[2.5rem] bg-[#FAF9F6] group hover:border-brand-orange transition-all">
                        <div className="w-12 h-12 bg-white rounded-2xl flex items-center justify-center text-brand-orange mb-6 shadow-sm border border-brand-cream/30">
                           <User size={24} />
                        </div>
                        <h4 className="font-black text-brand-brown mb-2 text-lg">Government ID</h4>
                        <p className="text-xs font-bold text-brand-brown/40 uppercase tracking-widest mb-6 leading-relaxed">Aadhar Card, PAN, or Voter ID</p>
                        <button className="w-full py-4 bg-white border border-brand-cream/50 rounded-xl text-brand-brown font-black text-[10px] uppercase tracking-[0.2em] shadow-sm hover:bg-brand-orange hover:text-white transition-all">
                           Upload Document
                        </button>
                     </div>

                     <div className="p-8 border-2 border-brand-cream/50 rounded-[2.5rem] bg-[#FAF9F6] group hover:border-brand-orange transition-all">
                        <div className="w-12 h-12 bg-white rounded-2xl flex items-center justify-center text-brand-orange mb-6 shadow-sm border border-brand-cream/30">
                           <Building2 size={24} />
                        </div>
                        <h4 className="font-black text-brand-brown mb-2 text-lg">Business Proof</h4>
                        <p className="text-xs font-bold text-brand-brown/40 uppercase tracking-widest mb-6 leading-relaxed">Shop Act, GST, or Rent Agreement</p>
                        <button className="w-full py-4 bg-white border border-brand-cream/50 rounded-xl text-brand-brown font-black text-[10px] uppercase tracking-[0.2em] shadow-sm hover:bg-brand-orange hover:text-white transition-all">
                           Upload Document
                        </button>
                     </div>
                   </div>

                   <div className="flex items-center gap-4 p-6 bg-brand-cream/10 rounded-[2rem] border border-brand-cream/30">
                     <div className="w-12 h-12 bg-brand-orange text-white rounded-2xl flex items-center justify-center shrink-0 shadow-lg shadow-brand-orange/20">
                       <Phone size={20} />
                     </div>
                     <div className="flex-1">
                       <h5 className="font-black text-xs text-brand-brown uppercase tracking-widest mb-1">Phone Verification</h5>
                       <p className="text-[10px] font-bold text-brand-brown/50 uppercase tracking-widest leading-relaxed">We will send an OTP to your registered mobile number.</p>
                     </div>
                     <button className="px-6 py-3 bg-white border border-brand-cream/50 rounded-xl text-brand-orange font-black text-[10px] uppercase tracking-widest shadow-sm hover:border-brand-orange hover:bg-brand-orange/5 transition-all">
                       Send OTP
                     </button>
                   </div>
                </div>
              )}
            </motion.div>
          </AnimatePresence>

          {/* Navigation Buttons */}
          <div className="mt-12 pt-10 border-t border-brand-cream/30 flex justify-between gap-4">
             <button 
               onClick={prevStep}
               disabled={step === 1}
               className={`flex items-center gap-2 px-8 py-4 rounded-xl font-black uppercase text-xs tracking-widest transition-all ${
                 step === 1 ? 'opacity-0 pointer-events-none' : 'text-brand-brown hover:bg-brand-cream/50'
               }`}
             >
               <ChevronLeft size={18} /> Back
             </button>
             
             {step < totalSteps ? (
               <button 
                 onClick={nextStep}
                 className="flex items-center gap-2 px-10 py-4 bg-brand-orange text-white rounded-xl font-black uppercase text-xs tracking-[0.2em] shadow-xl shadow-brand-orange/20 hover:scale-[1.05] active:scale-[0.98] transition-all"
               >
                 Continue <ChevronRight size={18} />
               </button>
             ) : (
               <button 
                 onClick={handleFinish}
                 className="flex items-center gap-2 px-10 py-4 bg-emerald-600 text-white rounded-xl font-black uppercase text-xs tracking-[0.2em] shadow-xl shadow-emerald-500/20 hover:scale-[1.05] active:scale-[0.98] transition-all"
               >
                 Submit Application <ShieldCheck size={18} />
               </button>
             )}
          </div>
        </div>

        {/* Support Link */}
        <div className="mt-12 text-center">
           <p className="text-sm font-bold text-brand-brown/40 uppercase tracking-widest">Need help with registration? <span className="text-brand-orange cursor-pointer hover:underline">Chat with Partner Support</span></p>
        </div>
      </div>

      <style>{`
        .input-field {
          width: 100%;
          background: #FAF9F6;
          border: 2px solid #FDE3CF;
          padding: 1rem 1.2rem;
          border-radius: 1rem;
          font-weight: 700;
          color: #632713;
          outline: none;
          transition: all 0.3s ease;
          font-size: 0.95rem;
        }
        .input-field:focus {
          border-color: #EC6426;
          background: #fff;
          box-shadow: 0 10px 15px -10px rgba(236,100,38,0.1);
        }
        .input-field::placeholder {
          color: rgba(99, 39, 19, 0.3);
        }
      `}</style>
    </div>
  );
}

function Field({ label, icon, children }) {
  return (
    <div className="space-y-2">
      <label className="text-[10px] uppercase font-black tracking-widest text-brand-brown/40 ml-2 flex items-center gap-2">
        {icon} {label}
      </label>
      {children}
    </div>
  );
}
