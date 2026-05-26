import React from 'react';
import { ShieldCheck, CheckCircle2 } from 'lucide-react';
import { ChecklistItem } from '../hooks/useIntegrityScore';

interface IntegrityCardProps {
  score: number;
  checklistItems: ChecklistItem[];
  setActiveTab: (tabIndex: number) => void;
}

export const IntegrityCard: React.FC<IntegrityCardProps> = ({
  score,
  checklistItems,
  setActiveTab
}) => {
  const recommendations = checklistItems.filter(item => !item.isCompleted).slice(0, 2);

  return (
    <div className="bg-[#712B13] text-white p-6 rounded-2xl shadow-lg relative overflow-hidden">
      {/* Decorative Blur Background Blob */}
      <div className="absolute top-0 right-0 w-32 h-32 bg-orange-500/10 rounded-full -translate-y-1/2 translate-x-1/2 blur-2xl opacity-50 pointer-events-none" />
      
      <div className="relative z-10 space-y-5">
        <div className="flex items-center gap-1.5 text-orange-300 font-bold text-[10px] uppercase tracking-[0.2em] mb-4">
          <ShieldCheck size={14} /> Profile Integrity
        </div>
        
        <div className="flex items-end gap-2.5 mb-2">
          <span className="text-4xl font-extrabold italic leading-none">{score}%</span>
          <span className="text-[10px] font-bold opacity-50 pb-1.5 uppercase tracking-widest">strength</span>
        </div>
        
        <div className="space-y-4">
          <div className="space-y-2">
            <div className="w-full h-2 bg-white/10 rounded-full overflow-hidden">
              <div 
                className="h-full bg-[#D85A30] rounded-full transition-all duration-700 ease-out" 
                style={{ width: `${score}%` }}
              />
            </div>
            <p className="text-[10px] text-white/50 font-bold uppercase tracking-widest">
              {score >= 80 ? 'Profile is highly optimized for reach.' : 'Fill in more details to boost reach.'}
            </p>
          </div>

          {recommendations.length > 0 && (
            <div className="pt-4 border-t border-white/10 space-y-2.5">
              <h4 className="text-[10px] font-bold uppercase tracking-[0.2em] text-orange-300">Recommendations</h4>
              <ul className="space-y-2 text-[10px] font-semibold tracking-wider">
                {recommendations.map(rec => (
                  <li key={rec.id} className="flex items-start gap-2.5">
                    <div className="mt-1 w-1.5 h-1.5 bg-orange-400 rounded-full shrink-0" />
                    <button
                      onClick={() => setActiveTab(rec.tabIndex)}
                      className="text-left text-white/70 hover:text-white hover:underline transition-colors uppercase tracking-widest leading-normal text-[9px]"
                    >
                      {rec.label}
                    </button>
                  </li>
                ))}
              </ul>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};
