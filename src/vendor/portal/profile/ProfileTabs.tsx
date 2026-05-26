import React from 'react';
import { motion } from 'framer-motion';
import { User, Briefcase, Camera, ShieldCheck, MessageSquare } from 'lucide-react';

interface ProfileTabsProps {
  activeTab: number;
  setActiveTab: (index: number) => void;
}

export const ProfileTabs: React.FC<ProfileTabsProps> = ({
  activeTab,
  setActiveTab
}) => {
  const tabItems = [
    { label: 'Business info', icon: User },
    { label: 'Service areas', icon: Briefcase },
    { label: 'Portfolio gallery', icon: Camera },
    { label: 'Verification docs', icon: ShieldCheck },
    { label: 'Socials & reviews', icon: MessageSquare },
  ];

  return (
    <div className="flex gap-1.5 p-1 bg-white rounded-xl border border-slate-200/50 shadow-inner-sm w-fit overflow-x-auto max-w-full no-scrollbar shrink-0 z-10">
      {tabItems.map((tab, index) => {
        const Icon = tab.icon;
        const isActive = activeTab === index;
        return (
          <button
            key={index}
            onClick={() => setActiveTab(index)}
            className={`relative px-5 py-2.5 rounded-lg flex items-center gap-2 text-[10px] font-black uppercase tracking-wider transition-all whitespace-nowrap ${
              isActive ? 'text-[#D85A30]' : 'text-slate-400 hover:text-slate-700'
            }`}
          >
            {/* Animated Tab Background Pill */}
            {isActive && (
              <motion.div 
                layoutId="profileTabBg" 
                className="absolute inset-0 bg-[#D85A30]/5 rounded-lg border border-[#D85A30]/10 -z-10" 
                transition={{ type: 'spring', stiffness: 380, damping: 30 }}
              />
            )}
            
            <Icon size={14} className="shrink-0" />
            <span>{tab.label}</span>
          </button>
        );
      })}
    </div>
  );
};
