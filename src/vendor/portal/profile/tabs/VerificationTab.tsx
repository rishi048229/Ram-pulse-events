import React, { useRef, useState } from 'react';
import { ShieldCheck, Upload, Eye, RefreshCw, FileText, X, Loader2 } from 'lucide-react';
import { ProfileData } from '../profileMockData';
import api from '../../../../utils/api';

interface VerificationTabProps {
  values: ProfileData;
  setFieldValue: (field: keyof ProfileData, value: any) => void;
}

const DOC_CONFIG: Record<string, { document_type: string; profile_field: string; label: string }> = {
  aadhaar: { document_type: 'id_proof', profile_field: 'aadhaar_url', label: 'Aadhaar Identification Card' },
  pan: { document_type: 'id_proof', profile_field: 'pan_card_url', label: 'Commercial PAN Registration Card' },
  gst: { document_type: 'business_license', profile_field: 'business_proof_url', label: 'GST Tax Registration Certificate' },
  businessReg: { document_type: 'business_license', profile_field: 'itr_url', label: 'Local Municipal Business Registration Certificate' },
};

export const VerificationTab: React.FC<VerificationTabProps> = ({
  values,
  setFieldValue,
}) => {
  const [activeUploadDocType, setActiveUploadDocType] = useState<string | null>(null);
  const [uploading, setUploading] = useState<string | null>(null);
  const filePickerRef = useRef<HTMLInputElement>(null);

  const handleUploadTrigger = (docType: string) => {
    setActiveUploadDocType(docType);
    setTimeout(() => filePickerRef.current?.click(), 50);
  };

  const handleFileChange = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file || !activeUploadDocType) return;

    const config = DOC_CONFIG[activeUploadDocType];
    if (!config) return;

    setUploading(activeUploadDocType);
    try {
      const formData = new FormData();
      formData.append('file', file);
      formData.append('document_type', config.document_type);
      formData.append('profile_field', config.profile_field);

      const { data } = await api.post('/vendors/me/documents', formData, {
        headers: { 'Content-Type': 'multipart/form-data' },
      });

      const url = data.document?.url || data.document?.document_url || file.name;
      const updatedDocs = { ...values.docs };
      updatedDocs[activeUploadDocType as keyof typeof values.docs] = {
        status: 'Pending',
        url,
      };
      setFieldValue('docs', updatedDocs);
    } catch (err) {
      console.error('Document upload failed:', err);
      alert('Upload failed. Please try again.');
    } finally {
      setUploading(null);
      setActiveUploadDocType(null);
      if (filePickerRef.current) filePickerRef.current.value = '';
    }
  };

  const deleteDocument = (docType: string) => {
    if (confirm('Are you sure you want to remove this verification document?')) {
      const updatedDocs = { ...values.docs };
      updatedDocs[docType as keyof typeof values.docs] = { status: 'Not uploaded' };
      setFieldValue('docs', updatedDocs);
    }
  };

  const getStatusPillStyles = (status: string) => {
    switch (status) {
      case 'Verified':
        return 'bg-emerald-50 text-emerald-700 border-emerald-100';
      case 'Pending':
        return 'bg-amber-50 text-amber-700 border-amber-100';
      default:
        return 'bg-red-50/50 text-red-500 border-red-100';
    }
  };

  return (
    <div className="bg-white p-5 rounded-2xl border border-slate-100 shadow-sm space-y-6">
      <div className="pb-3 border-b border-slate-50">
        <h3 className="font-extrabold text-slate-800 text-sm tracking-tight italic">Verification Documents</h3>
        <p className="text-[10px] font-bold text-slate-400 uppercase tracking-widest leading-relaxed mt-0.5">
          Verify credentials to earn elite partner badges.
        </p>
      </div>

      <div className="bg-gradient-to-r from-orange-50 to-orange-100/50 border border-orange-100 p-4 rounded-xl flex items-center gap-3">
        <div className="w-10 h-10 bg-[#D85A30]/10 text-[#D85A30] rounded-xl flex items-center justify-center shrink-0">
          <ShieldCheck size={20} className="animate-pulse" />
        </div>
        <div className="text-xs">
          <h4 className="font-extrabold text-slate-800 mb-0.5">Verified Badge Optimization</h4>
          <p className="text-slate-500 font-medium">
            Verified partners receive up to <span className="text-[#D85A30] font-black">3× more enquiries</span>.
          </p>
        </div>
      </div>

      <div className="divide-y divide-slate-100">
        {Object.entries(DOC_CONFIG).map(([id, config]) => {
          const doc = values.docs[id as keyof typeof values.docs];
          return (
            <div key={id} className="py-4 flex flex-col sm:flex-row sm:items-center justify-between gap-4 text-xs font-semibold">
              <div className="flex items-start gap-3 min-w-0">
                <div className="w-8 h-8 rounded bg-slate-50 border border-slate-200 flex items-center justify-center text-[#D85A30] shrink-0 mt-0.5">
                  <FileText size={16} />
                </div>
                <div className="min-w-0">
                  <p className="text-slate-800 font-bold leading-tight truncate">{config.label}</p>
                  <div className="flex items-center gap-2 mt-1">
                    <span className={`px-2 py-0.5 rounded border text-[8px] font-black uppercase tracking-wider ${getStatusPillStyles(doc.status)}`}>
                      {uploading === id ? 'Uploading...' : doc.status}
                    </span>
                    {doc.url && (
                      <a href={doc.url.startsWith('http') ? doc.url : '#'} target="_blank" rel="noreferrer" className="text-[10px] text-[#D85A30] font-medium truncate max-w-[120px]">
                        View file
                      </a>
                    )}
                  </div>
                </div>
              </div>

              <div className="flex items-center gap-1.5 shrink-0 self-end sm:self-center">
                {uploading === id ? (
                  <Loader2 size={16} className="animate-spin text-[#D85A30]" />
                ) : doc.status !== 'Not uploaded' ? (
                  <>
                    {doc.url?.startsWith('http') && (
                      <a
                        href={doc.url}
                        target="_blank"
                        rel="noreferrer"
                        className="px-3 py-1.5 bg-white border border-slate-200 text-slate-600 hover:text-[#D85A30] rounded-lg text-[9px] font-black uppercase tracking-wider transition-all flex items-center gap-1 shadow-sm"
                      >
                        <Eye size={12} />
                        <span>View</span>
                      </a>
                    )}
                    <button
                      onClick={() => handleUploadTrigger(id)}
                      className="px-3 py-1.5 bg-white border border-slate-200 text-slate-500 hover:text-slate-800 rounded-lg text-[9px] font-black uppercase tracking-wider transition-all flex items-center gap-1 shadow-sm"
                    >
                      <RefreshCw size={12} />
                      <span>Replace</span>
                    </button>
                    <button
                      onClick={() => deleteDocument(id)}
                      className="p-1.5 hover:bg-red-50 text-slate-400 hover:text-red-500 rounded border border-transparent hover:border-red-200 transition-all"
                    >
                      <X size={13} />
                    </button>
                  </>
                ) : (
                  <button
                    onClick={() => handleUploadTrigger(id)}
                    className="px-4 py-2 bg-slate-50 hover:bg-[#D85A30]/5 text-slate-600 hover:text-[#D85A30] border border-slate-200 hover:border-[#D85A30]/30 text-[9px] font-black uppercase tracking-wider rounded-xl transition-all flex items-center gap-1 shadow-sm"
                  >
                    <Upload size={12} />
                    <span>Upload Doc</span>
                  </button>
                )}
              </div>
            </div>
          );
        })}
      </div>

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
