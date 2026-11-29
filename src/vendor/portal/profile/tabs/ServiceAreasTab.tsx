import React, { useState } from 'react';
import { MapPin, Plus, X, ShieldAlert, Award } from 'lucide-react';
import { ProfileData } from '../profileMockData';

interface ServiceAreasTabProps {
  values: ProfileData;
  setFieldValue: (field: keyof ProfileData, value: any) => void;
}

export const ServiceAreasTab: React.FC<ServiceAreasTabProps> = ({
  values,
  setFieldValue
}) => {
  const [newAreaInput, setNewAreaInput] = useState('');

  // Default options for covered event types
  const eventTypesOptions = ['Wedding', 'Corporate', 'Birthday', 'Engagement', 'Anniversary', 'Social Gathering'];

  const addAreaTag = () => {
    if (!newAreaInput.trim()) return;
    const areas = values.serviceAreas || [];
    if (areas.includes(newAreaInput.trim())) {
      setNewAreaInput('');
      return;
    }
    setFieldValue('serviceAreas', [...(values.serviceAreas || []), newAreaInput.trim()]);
    setNewAreaInput('');
  };

  const removeAreaTag = (tag: string) => {
    setFieldValue('serviceAreas', (values.serviceAreas || []).filter(a => a !== tag));
  };

  const handleCheckboxChange = (eventOption: string) => {
    const currentList = [...values.eventTypesCovered];
    if (currentList.includes(eventOption)) {
      setFieldValue('eventTypesCovered', currentList.filter(e => e !== eventOption));
    } else {
      setFieldValue('eventTypesCovered', [...currentList, eventOption]);
    }
  };

  return (
    <div className="bg-white p-5 rounded-2xl border border-slate-100 shadow-sm space-y-6">
      <div className="pb-3 border-b border-slate-50">
        <h3 className="font-extrabold text-slate-800 text-sm tracking-tight italic">
          Service Areas & Scope
        </h3>
        <p className="text-[10px] font-bold text-slate-400 uppercase tracking-widest leading-relaxed mt-0.5">
          Define your geographical reach and event categories.
        </p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        
        {/* Left column: Tag input & Coverage Radiuses */}
        <div className="space-y-5 text-xs font-semibold text-slate-700">
          
          {/* Geographical Area Tag pills */}
          <div className="space-y-2">
            <label className="text-[9px] font-black text-slate-400 uppercase tracking-wider block ml-1">
              Geographical Covered Cities / Localities
            </label>
            <div className="flex gap-1.5">
              <input 
                type="text" 
                className="w-full bg-slate-50/70 border border-slate-200/70 rounded-xl px-3.5 py-2.5 text-xs font-semibold placeholder:text-slate-400 focus:bg-white focus:outline-none focus:ring-2 focus:ring-orange-400 transition-all"
                value={newAreaInput}
                onChange={(e) => setNewAreaInput(e.target.value)}
                onKeyDown={(e) => {
                  if (e.key === 'Enter') {
                    e.preventDefault();
                    addAreaTag();
                  }
                }}
                placeholder="Type a city or locality and press Enter..."
              />
              <button
                onClick={addAreaTag}
                className="px-3.5 bg-[#D85A30] hover:bg-[#c24e28] text-white rounded-xl shadow-sm hover:scale-103 active:scale-95 transition-all flex items-center justify-center"
              >
                <Plus size={15} />
              </button>
            </div>

            {/* Removable tag lists */}
            <div className="flex flex-wrap gap-1.5 pt-2">
              { (values.serviceAreas || []).map((area, idx) => (
                <span 
                  key={idx} 
                  className="inline-flex items-center gap-1 px-2.5 py-1 bg-slate-50 border border-slate-200/50 rounded-lg text-slate-600 font-bold uppercase tracking-wider text-[9px] hover:border-red-300 hover:bg-red-50 hover:text-red-500 transition-all group"
                >
                  {area}
                  <button 
                    onClick={() => removeAreaTag(area)}
                    className="text-slate-400 hover:text-red-500 group-hover:text-red-500 transition-colors"
                  >
                    <X size={10} />
                  </button>
                </span>
              ))}
            </div>
          </div>

          {/* Travel Radius Slider */}
          <div className="space-y-3 pt-2">
            <div className="flex justify-between items-center px-1">
              <label className="text-[9px] font-black text-slate-400 uppercase tracking-wider block">
                Travel Radius Cap
              </label>
              <span className="text-[10px] font-black text-[#D85A30] uppercase tracking-wider bg-orange-50 px-2 py-0.5 rounded border border-orange-100">
                Up to {values.serviceRadius} KM
              </span>
            </div>
            
            <div className="space-y-1 bg-slate-50 p-4 rounded-xl border border-slate-200/40">
              <input 
                type="range" 
                min={0}
                max={500}
                step={10}
                className="w-full h-1.5 bg-slate-200 rounded-lg appearance-none cursor-pointer accent-[#D85A30]"
                value={values.serviceRadius}
                onChange={(e) => setFieldValue('serviceRadius', parseInt(e.target.value) || 0)}
              />
              <div className="flex justify-between text-[9px] font-bold uppercase tracking-widest text-slate-400 pt-1.5 px-1">
                <span>0 KM (Base)</span>
                <span>250 KM</span>
                <span>500 KM (Max)</span>
              </div>
            </div>
          </div>

        </div>

        {/* Right column: static map SVG and Checkbox Event lists */}
        <div className="space-y-5 text-xs font-semibold text-slate-700">
          
          {/* Checkboxes: Covered Event types */}
          <div className="space-y-2">
            <label className="text-[9px] font-black text-slate-400 uppercase tracking-wider block ml-1">
              Event Categories Covered
            </label>
            <div className="grid grid-cols-2 gap-2 bg-slate-50 p-3 rounded-xl border border-slate-200/40">
              {eventTypesOptions.map((evt, idx) => {
                const isChecked = values.eventTypesCovered.includes(evt);
                return (
                  <label 
                    key={idx} 
                    className="flex items-center gap-2 px-2 py-1.5 rounded-lg hover:bg-slate-100/50 cursor-pointer select-none transition-colors"
                  >
                    <input 
                      type="checkbox" 
                      className="rounded border-slate-300 text-[#D85A30] focus:ring-orange-400 h-3.5 w-3.5 cursor-pointer"
                      checked={isChecked}
                      onChange={() => handleCheckboxChange(evt)}
                    />
                    <span className="text-[10px] font-bold text-slate-600 uppercase tracking-wider">{evt}</span>
                  </label>
                );
              })}
            </div>
          </div>

          {/* Static SVG India Map highlighting selected region */}
          <div className="space-y-2">
            <label className="text-[9px] font-black text-slate-400 uppercase tracking-wider block ml-1">
              Visual State Target
            </label>
            <div className="bg-slate-50 border border-slate-200/40 rounded-xl p-4 flex items-center justify-center relative overflow-hidden group">
              <svg className="w-24 h-24 text-slate-300 group-hover:scale-105 transition-transform" viewBox="0 0 100 100" fill="currentColor">
                {/* Simplified placeholder path for India outline Map */}
                <path d="M50 5 L75 25 L80 40 L90 55 L70 70 L60 90 L50 95 L40 90 L30 70 L10 55 L20 40 L25 25 Z" fill="#F1F5F9" stroke="#CBD5E1" strokeWidth="1.5" />
                {/* Highlighted core state for Pune: Maharashtra location dot */}
                <circle cx="45" cy="55" r="7" className="fill-[#D85A30] stroke-white stroke-2 animate-pulse" />
                <circle cx="45" cy="55" r="3.5" fill="white" />
              </svg>
              <div className="absolute bottom-2 left-3 text-[8px] font-bold uppercase tracking-widest text-[#D85A30] flex items-center gap-1">
                <MapPin size={9} /> Region active: Pune, Maharashtra
              </div>
            </div>
          </div>

        </div>

      </div>

    </div>
  );
};
