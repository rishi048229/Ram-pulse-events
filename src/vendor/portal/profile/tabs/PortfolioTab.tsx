import React, { useRef, useState, useEffect } from 'react';
import { Camera, Trash2, ShieldCheck, ArrowLeft, ArrowRight, Upload, Loader2 } from 'lucide-react';
import { ProfileData } from '../profileMockData';
import api from '../../../../utils/api';

interface PortfolioTabProps {
  values: ProfileData;
  setFieldValue: (field: keyof ProfileData, value: any) => void;
}

export const PortfolioTab: React.FC<PortfolioTabProps> = ({
  values,
  setFieldValue
}) => {
  const multiFileInputRef = useRef<HTMLInputElement>(null);
  const [uploadProgress, setUploadProgress] = useState(0);
  const [isUploading, setIsUploading] = useState(false);
  const [mediaIds, setMediaIds] = useState<string[]>([]);

  useEffect(() => {
    const loadMedia = async () => {
      try {
        const { data } = await api.get('/vendors/me/media');
        const items = data.media || data || [];
        const urls = items.map((m: { cloudinary_url: string }) => m.cloudinary_url);
        const ids = items.map((m: { id: string }) => m.id);
        if (urls.length > 0) {
          setFieldValue('portfolioImages', urls);
          setMediaIds(ids);
        }
      } catch (err) {
        console.error('Failed to load portfolio:', err);
      }
    };
    loadMedia();
  }, []);

  // Set selected photo as Cover Photo
  const handleSetCover = (index: number) => {
    setFieldValue('coverPhotoIndex', index);
  };

  // Delete specific photo
  const handleDeletePhoto = (index: number) => {
    if (confirm('Are you sure you want to delete this portfolio photo?')) {
      const updatedImages = values.portfolioImages.filter((_, idx) => idx !== index);
      setFieldValue('portfolioImages', updatedImages);
      
      // Update cover index if needed
      if (values.coverPhotoIndex === index) {
        setFieldValue('coverPhotoIndex', 0);
      } else if (values.coverPhotoIndex > index) {
        setFieldValue('coverPhotoIndex', values.coverPhotoIndex - 1);
      }
    }
  };

  // Reorder photos: move left or right in array
  const movePhoto = (index: number, direction: 'left' | 'right') => {
    const updatedImages = [...values.portfolioImages];
    const targetIndex = direction === 'left' ? index - 1 : index + 1;
    
    if (targetIndex < 0 || targetIndex >= updatedImages.length) return;
    
    // Swap items
    const temp = updatedImages[index];
    updatedImages[index] = updatedImages[targetIndex];
    updatedImages[targetIndex] = temp;

    setFieldValue('portfolioImages', updatedImages);

    // Swap cover index if it was affected
    if (values.coverPhotoIndex === index) {
      setFieldValue('coverPhotoIndex', targetIndex);
    } else if (values.coverPhotoIndex === targetIndex) {
      setFieldValue('coverPhotoIndex', index);
    }
  };

  // Handle file selections
  const handleFileSelection = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const files = Array.from(e.target.files || []);
    if (files.length === 0) return;

    const validFiles = files.filter((file) => {
      if (file.size > 10 * 1024 * 1024) {
        alert(`File ${file.name} is too large. Max allowed size is 10MB.`);
        return false;
      }
      return true;
    });

    if (validFiles.length === 0) return;

    setIsUploading(true);
    setUploadProgress(10);

    const newUrls: string[] = [];
    const newIds: string[] = [];

    try {
      for (let i = 0; i < validFiles.length; i++) {
        const file = validFiles[i];
        const formData = new FormData();
        formData.append('file', file);
        const { data } = await api.post('/vendors/me/media', formData, {
          headers: { 'Content-Type': 'multipart/form-data' },
        });
        const item = data.media || data;
        if (item?.cloudinary_url) {
          newUrls.push(item.cloudinary_url);
          if (item.id) newIds.push(item.id);
        }
        setUploadProgress(Math.round(((i + 1) / validFiles.length) * 100));
      }
      setFieldValue('portfolioImages', [...values.portfolioImages, ...newUrls]);
      setMediaIds((prev) => [...prev, ...newIds]);
    } catch (err) {
      console.error('Portfolio upload failed:', err);
      alert('Upload failed. Please try again.');
    } finally {
      setIsUploading(false);
      setUploadProgress(0);
      if (multiFileInputRef.current) multiFileInputRef.current.value = '';
    }
  };

  return (
    <div className="bg-white p-5 rounded-2xl border border-slate-100 shadow-sm space-y-6">
      
      {/* Tab Header bar */}
      <div className="pb-3 border-b border-slate-50 flex flex-col sm:flex-row justify-between items-start sm:items-center gap-3">
        <div>
          <h3 className="font-extrabold text-slate-800 text-sm tracking-tight italic">
            Portfolio Gallery
          </h3>
          <p className="text-[10px] font-bold text-slate-400 uppercase tracking-widest leading-relaxed mt-0.5">
            Display your past catering setup and decorations.
          </p>
        </div>
        
        <button
          onClick={() => multiFileInputRef.current?.click()}
          disabled={isUploading}
          className="px-4 py-2 bg-[#D85A30] hover:bg-[#c24e28] text-white text-[10px] font-black uppercase tracking-widest rounded-xl transition-all shadow-md shadow-[#D85A30]/25 flex items-center gap-1.5 hover:scale-102 active:scale-95 disabled:opacity-50"
        >
          <Upload size={13} />
          <span>Upload Photos</span>
        </button>
        <input 
          type="file" 
          ref={multiFileInputRef} 
          className="hidden" 
          multiple 
          accept="image/*"
          onChange={handleFileSelection}
        />
      </div>

      {/* Upload Progress Bar Overlay */}
      {isUploading && (
        <div className="bg-slate-50 p-4 rounded-xl border border-slate-100 space-y-2">
          <div className="flex justify-between items-center text-[10px] font-bold text-slate-500 uppercase tracking-widest">
            <span>Uploading portfolio assets...</span>
            <span className="text-[#D85A30]">{uploadProgress}%</span>
          </div>
          <div className="w-full h-1.5 bg-slate-200 rounded-full overflow-hidden">
            <div 
              className="h-full bg-[#D85A30] rounded-full transition-all duration-300"
              style={{ width: `${uploadProgress}%` }}
            />
          </div>
        </div>
      )}

      {/* Masonry-like 3-Column Portfolio Images Grid */}
      <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-4">
        {values.portfolioImages && values.portfolioImages.length > 0 ? (
          values.portfolioImages.map((img, index) => {
            const isCover = index === values.coverPhotoIndex;
            return (
              <div 
                key={index} 
                className="aspect-square bg-slate-50 border border-slate-200/50 rounded-2xl overflow-hidden relative group shadow-sm transition-all hover:shadow-md"
              >
                <img 
                  src={img} 
                  alt={`Portfolio ${index}`}
                  className="w-full h-full object-cover transition-transform duration-500 group-hover:scale-105"
                />

                {/* Top Cover badge */}
                {isCover && (
                  <span className="absolute top-2.5 left-2.5 bg-[#D85A30] text-white text-[8px] font-black uppercase tracking-wider px-2 py-0.5 rounded shadow-sm z-10">
                    Cover Photo
                  </span>
                )}

                {/* Floating Reordering buttons (Always accessible or on hover) */}
                <div className="absolute top-2.5 right-2.5 flex items-center gap-1 opacity-0 group-hover:opacity-100 transition-opacity z-10">
                  {index > 0 && (
                    <button 
                      onClick={() => movePhoto(index, 'left')}
                      className="p-1 bg-black/60 hover:bg-black text-white rounded transition-colors"
                      title="Move Left/Up"
                    >
                      <ArrowLeft size={11} />
                    </button>
                  )}
                  {index < values.portfolioImages.length - 1 && (
                    <button 
                      onClick={() => movePhoto(index, 'right')}
                      className="p-1 bg-black/60 hover:bg-black text-white rounded transition-colors"
                      title="Move Right/Down"
                    >
                      <ArrowRight size={11} />
                    </button>
                  )}
                </div>

                {/* HOVER OVERLAY BUTTON ACTIONS */}
                <div className="absolute inset-0 bg-slate-950/60 opacity-0 group-hover:opacity-100 transition-opacity flex flex-col items-center justify-center gap-2">
                  {!isCover && (
                    <button
                      onClick={() => handleSetCover(index)}
                      className="px-3 py-1.5 bg-white text-slate-800 hover:bg-slate-50 text-[9px] font-black uppercase tracking-wider rounded-lg transition-colors shadow-sm"
                    >
                      Set as Cover
                    </button>
                  )}
                  
                  <button
                    onClick={() => handleDeletePhoto(index)}
                    className="p-2 bg-red-500 hover:bg-red-600 text-white rounded-xl hover:scale-105 active:scale-95 transition-transform"
                    title="Delete Image"
                  >
                    <Trash2 size={13} />
                  </button>
                </div>
              </div>
            );
          })
        ) : (
          <div className="col-span-full py-16 text-center border-2 border-dashed border-slate-200 rounded-3xl text-slate-400 space-y-3">
            <div className="w-14 h-14 bg-slate-100 text-slate-300 rounded-full flex items-center justify-center mx-auto">
              <Camera size={26} />
            </div>
            <div>
              <p className="text-xs font-black uppercase tracking-wider">No photos uploaded yet</p>
              <p className="text-[10px] font-semibold text-slate-400 max-w-xs mx-auto mt-0.5 leading-relaxed">
                Add beautiful high-quality snapshots of your catering, decoration, or wedding events to attract customers.
              </p>
            </div>
          </div>
        )}
      </div>

    </div>
  );
};
