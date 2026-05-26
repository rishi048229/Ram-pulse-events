import React, { useRef, useState } from 'react';
import { ShieldCheck, Upload, Eye, RefreshCw, FileText, X } from 'lucide-react';
import { ProfileData } from '../profileMockData';

interface VerificationTabProps {
  values: ProfileData;
  setFieldValue: (field: keyof ProfileData, value: any) => void;
}

export const VerificationTab: React.FC<VerificationTabProps> = ({
  values,
  setFieldValue
}) => {
  const [activeUploadDocType, setActiveUploadDocType] = useState<string | null>(null);
  const filePickerRef = useRef<HTMLInputElement>(null);

  // Trigger file browsing
  const handleUploadTrigger = (docType: string) => {
    setActiveUploadDocType(docType);
    setTimeout(() => {
      filePickerRef.current?.click();
    }, 50);
  };

  // Process mock document uploading
  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file && activeUploadDocType) {
      const updatedDocs = { ...values.docs };
      updatedDocs[activeUploadDocType as keyof typeof values.docs] = {
        status: 'Pending', // Newly uploaded files go to 'Pending' review state
        url: file.name
      };
      setFieldValue('docs', updatedDocs);
      setActiveUploadDocType(null);
    }
  };

  const deleteDocument = (docType: string) => {
    if (confirm('Are you sure you want to remove this verification document?')) {
      const updatedDocs = { ...values.docs };
      updatedDocs[docType as keyof typeof values.docs] = {
        status: 'Not uploaded'
      };
      setFieldValue('docs', updatedDocs);
    }
  };

  const getStatusPillStyles = (status: string) => {
    switch (status) {
      case 'Verified':
        return 'bg-emerald-50 text-emerald-700 border-emerald-100';
      case 'Pending':
        return 'bg-amber-50 text-amber-700 border-amber-100';
      case 'Not uploaded':
      default:
        return 'bg-red-50/50 text-red-500 border-red-100';
    }
  };

  return (
    <div className="bg-white p-5 rounded-2xl border border-slate-100 shadow-sm space-y-6">
      
      {/* Tab Header bar */}
      <div className="pb-3 border-b border-slate-50">
        <h3 className="font-extrabold text-slate-800 text-sm tracking-tight italic">
          Verification Documents
        </h3>
        <p className="text-[10px] font-bold text-slate-400 uppercase tracking-widest leading-relaxed mt-0.5">
          Verify credentials to earn elite partner badges.
        </p>
      </div>

      {/* Trust Optimization Info Banner */}
      <div className="bg-gradient-to-r from-orange-50 to-orange-100/50 border border-orange-100 p-4 rounded-xl flex items-center gap-3">
        <div className="w-10 h-10 bg-[#D85A30]/10 text-[#D85A30] rounded-xl flex items-center justify-center shrink-0">
          <ShieldCheck size={20} className="animate-pulse" />
        </div>
        <div className="text-xs">
          <h4 className="font-extrabold text-slate-800 mb-0.5">Verified Badge Optimization</h4>
          <p className="text-slate-500 font-medium">
            Verified Infiesta partners receive up to <span className="text-[#D85A30] font-black">3× more customer enquiries</span> and rank higher in local catering searches.
          </p>
        </div>
      </div>

      {/* Document row listing */}
      <div className="divide-y divide-slate-100">
        {[
          { id: 'aadhaar', label: 'Aadhaar Identification Card', doc: values.docs.aadhaar },
          { id: 'pan', label: 'Commercial PAN Registration Card', doc: values.docs.pan },
          { id: 'gst', label: 'GST Tax Registration Certificate', doc: values.docs.gst },
          { id: 'businessReg', label: 'Local Municipal Business Registration Certificate', doc: values.docs.businessReg }
        ].map(row => (
          <div 
            key={row.id} 
            className="py-4 flex flex-col sm:flex-row sm:items-center justify-between gap-4 text-xs font-semibold"
          >
            {/* Left: Document details */}
            <div className="flex items-start gap-3 min-w-0">
              <div className="w-8 h-8 rounded bg-slate-50 border border-slate-200 flex items-center justify-center text-[#D85A30] shrink-0 mt-0.5">
                <FileText size={16} />
              </div>
              <div className="min-w-0">
                <p className="text-slate-800 font-bold leading-tight truncate">
                  {row.label}
                </p>
                <div className="flex items-center gap-2 mt-1">
                  <span className={`px-2 py-0.5 rounded border text-[8px] font-black uppercase tracking-wider ${
                    getStatusPillStyles(row.doc.status)
                  }`}>
                    {row.doc.status}
                  </span>
                  {row.doc.url && (
                    <span className="text-[10px] text-slate-400 font-medium truncate max-w-[120px]">
                      {row.doc.url}
                    </span>
                  )}
                </div>
              </div>
            </div>

            {/* Right: Upload controls */}
            <div className="flex items-center gap-1.5 shrink-0 self-end sm:self-center">
              {row.doc.status !== 'Not uploaded' ? (
                <>
                  <button
                    onClick={() => alert(`Opening preview of uploaded document: ${row.doc.url}`)}
                    className="px-3 py-1.5 bg-white border border-slate-200 text-slate-600 hover:text-[#D85A30] hover:border-[#D85A30]/50 rounded-lg text-[9px] font-black uppercase tracking-wider transition-all flex items-center gap-1 shadow-sm"
                  >
                    <Eye size={12} />
                    <span>View</span>
                  </button>
                  <button
                    onClick={() => handleUploadTrigger(row.id)}
                    className="px-3 py-1.5 bg-white border border-slate-200 text-slate-500 hover:text-slate-800 rounded-lg text-[9px] font-black uppercase tracking-wider transition-all flex items-center gap-1 shadow-sm"
                    title="Replace file"
                  >
                    <RefreshCw size={12} />
                    <span>Replace</span>
                  </button>
                  <button
                    onClick={() => deleteDocument(row.id)}
                    className="p-1.5 hover:bg-red-50 text-slate-400 hover:text-red-500 rounded border border-transparent hover:border-red-200 transition-all"
                    title="Delete document"
                  >
                    <X size={13} />
                  </button>
                </>
              ) : (
                <button
                  onClick={() => handleUploadTrigger(row.id)}
                  className="px-4 py-2 bg-slate-50 hover:bg-[#D85A30]/5 text-slate-600 hover:text-[#D85A30] border border-slate-200 hover:border-[#D85A30]/30 text-[9px] font-black uppercase tracking-wider rounded-xl transition-all flex items-center gap-1 shadow-sm"
                >
                  <Upload size={12} />
                  <span>Upload Doc</span>
                </button>
              )}
            </div>
          </div>
        ))}
      </div>

      {/* Hidden file input for document selection */}
      <input 
        type="file" 
        ref={filePickerRef} 
        className="hidden" 
        accept=".pdf,image/*"
        onChange={handleFileChange}
      />

    </div>
  );
};
