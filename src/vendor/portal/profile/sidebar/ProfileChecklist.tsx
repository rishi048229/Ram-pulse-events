import React from 'react';
import { CheckCircle2, Clock } from 'lucide-react';
import { ChecklistItem } from '../hooks/useIntegrityScore';

interface ProfileChecklistProps {
  checklistItems: ChecklistItem[];
  setActiveTab: (tabIndex: number) => void;
}

export const ProfileChecklist: React.FC<ProfileChecklistProps> = ({
  checklistItems,
  setActiveTab
}) => {
  return (
    <div className="bg-white p-5 rounded-2xl border border-slate-100 shadow-sm space-y-4">
      <span className="text-[10px] font-black text-slate-400 uppercase tracking-widest block pb-1 border-b border-slate-100">
        Profile Optimization Checklist
      </span>
      <div className="space-y-3">
        {checklistItems.map(item => (
          <button
            key={item.id}
            onClick={() => setActiveTab(item.tabIndex)}
            className="w-full flex justify-between items-center text-left py-1 hover:bg-slate-50 rounded px-1 transition-all group"
          >
            <span className={`text-[10px] font-semibold uppercase tracking-wider ${
              item.isCompleted ? 'line-through text-slate-400' : 'text-slate-600 group-hover:text-[#D85A30]'
            }`}>
              {item.label}
            </span>
            <div className="shrink-0">
              {item.isCompleted ? (
                <CheckCircle2 size={14} className="text-emerald-500 fill-emerald-50" />
              ) : (
                <Clock size={14} className="text-amber-500 fill-amber-50" />
              )}
            </div>
          </button>
        ))}
      </div>
    </div>
  );
};
