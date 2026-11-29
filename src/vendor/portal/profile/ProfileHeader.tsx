import React from 'react';
import { Eye, Save, Loader2 } from 'lucide-react';

interface ProfileHeaderProps {
  onSave: () => void;
  onPreview: () => void;
  isSaving: boolean;
  isDirty: boolean;
}

export const ProfileHeader: React.FC<ProfileHeaderProps> = ({
  onSave,
  onPreview,
  isSaving,
  isDirty
}) => {
  return (
    <header className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4 pb-4 border-b border-slate-200/50">
      <div>
        <h1 className="text-xl font-bold text-slate-900 tracking-tight mb-0.5">
          My profile
        </h1>
        <p className="text-xs text-slate-400 font-semibold uppercase tracking-wider">
          Control how your business appears to potential customers.
        </p>
      </div>

      <div className="flex items-center gap-2.5 w-full sm:w-auto">
        {/* Unsaved changes dot warning */}
        {isDirty && !isSaving && (
          <span className="flex h-2 w-2 relative shrink-0">
            <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-[#D85A30] opacity-75"></span>
            <span className="relative inline-flex rounded-full h-2 w-2 bg-[#D85A30]" title="Unsaved changes"></span>
          </span>
        )}

        <button 
          onClick={onPreview}
          className="flex-1 sm:flex-none justify-center px-4 py-2.5 bg-white border border-slate-200 hover:border-[#D85A30]/50 text-slate-600 hover:text-[#D85A30] rounded-xl text-[10px] font-black uppercase tracking-widest transition-all flex items-center gap-1.5 shadow-sm"
          title="Preview public visual card"
        >
          <Eye size={14} />
          <span>Preview profile</span>
        </button>

        <button 
          onClick={onSave}
          disabled={isSaving}
          className="flex-1 sm:flex-none justify-center px-5 py-2.5 bg-[#D85A30] hover:bg-[#c24e28] text-white rounded-xl text-[10px] font-black uppercase tracking-widest transition-all shadow-md shadow-[#D85A30]/25 flex items-center gap-1.5 disabled:opacity-50"
        >
          {isSaving ? (
            <Loader2 size={13} className="animate-spin" />
          ) : (
            <Save size={13} />
          )}
          <span>{isSaving ? 'Saving...' : 'Save profile'}</span>
        </button>
      </div>
    </header>
  );
};
