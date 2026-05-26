import React, { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Check, AlertCircle } from 'lucide-react';

// Subcomponents
import { ProfileHeader } from './ProfileHeader';
import { ProfileTabs } from './ProfileTabs';
import { PreviewProfileModal } from './modals/PreviewProfileModal';

// Sidebar Components
import { IntegrityCard } from './sidebar/IntegrityCard';
import { TierCard } from './sidebar/TierCard';
import { QuickStatsCard } from './sidebar/QuickStatsCard';
import { ProfileChecklist } from './sidebar/ProfileChecklist';

// Tab Views
import { BusinessInfoTab } from './tabs/BusinessInfoTab';
import { ServiceAreasTab } from './tabs/ServiceAreasTab';
import { PortfolioTab } from './tabs/PortfolioTab';
import { VerificationTab } from './tabs/VerificationTab';
import { SocialsTab } from './tabs/SocialsTab';

// Hooks
import { useProfileForm } from './hooks/useProfileForm';
import { useIntegrityScore } from './hooks/useIntegrityScore';

export default function ProfilePage() {
  const [activeTab, setActiveTab] = useState(0);
  const [isPreviewOpen, setIsPreviewOpen] = useState(false);
  const [toastMessage, setToastMessage] = useState<string | null>(null);

  // Form hook
  const {
    values,
    setFieldValue,
    isDirty,
    errors,
    isSaving,
    saveForm
  } = useProfileForm();

  // Integrity calculation hook
  const { score, checklistItems } = useIntegrityScore(values);

  // Handle save action
  const handleSave = () => {
    const success = saveForm(() => {
      setToastMessage('Profile saved successfully!');
      setTimeout(() => {
        setToastMessage(null);
      }, 3000);
    });

    if (!success) {
      setToastMessage('Please resolve the validation errors first.');
      setTimeout(() => {
        setToastMessage(null);
      }, 3000);
    }
  };

  return (
    <div className="space-y-6 pb-12 font-sans select-none text-slate-700 relative">
      
      {/* 1. TOAST NOTIFICATION SLIDER */}
      <AnimatePresence>
        {toastMessage && (
          <motion.div 
            initial={{ y: -100, opacity: 0, x: '-50%' }}
            animate={{ y: 0, opacity: 1, x: '-50%' }}
            exit={{ y: -100, opacity: 0, x: '-50%' }}
            className={`fixed top-6 left-1/2 z-[300] px-6 py-3.5 rounded-2xl shadow-2xl flex items-center gap-3 border backdrop-blur-md ${
              toastMessage.includes('successfully') 
                ? 'bg-emerald-500/10 border-emerald-500/30 text-emerald-700' 
                : 'bg-red-500/10 border-red-500/30 text-red-700'
            }`}
          >
            {toastMessage.includes('successfully') ? (
              <Check size={18} className="text-emerald-600 shrink-0" />
            ) : (
              <AlertCircle size={18} className="text-red-600 shrink-0" />
            )}
            <span className="font-bold text-xs uppercase tracking-wider">{toastMessage}</span>
          </motion.div>
        )}
      </AnimatePresence>

      {/* 2. PAGE HEADER ACTIONS */}
      <ProfileHeader 
        onSave={handleSave}
        onPreview={() => setIsPreviewOpen(true)}
        isSaving={isSaving}
        isDirty={isDirty}
      />

      {/* 3. CORE CONTENT GRID LAYOUT */}
      <div className="grid grid-cols-1 lg:grid-cols-[1fr_260px] gap-6 items-start">
        
        {/* Left Column: Tab list & active tab panel */}
        <div className="space-y-5 flex flex-col min-w-0">
          <ProfileTabs 
            activeTab={activeTab}
            setActiveTab={setActiveTab}
          />

          {/* Render Tab Contents with 150ms fade transition */}
          <div className="min-h-[400px]">
            <AnimatePresence mode="wait">
              <motion.div
                key={activeTab}
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -10 }}
                transition={{ duration: 0.15 }}
              >
                {activeTab === 0 && (
                  <BusinessInfoTab 
                    values={values}
                    setFieldValue={setFieldValue}
                    errors={errors}
                  />
                )}
                {activeTab === 1 && (
                  <ServiceAreasTab 
                    values={values}
                    setFieldValue={setFieldValue}
                  />
                )}
                {activeTab === 2 && (
                  <PortfolioTab 
                    values={values}
                    setFieldValue={setFieldValue}
                  />
                )}
                {activeTab === 3 && (
                  <VerificationTab 
                    values={values}
                    setFieldValue={setFieldValue}
                  />
                )}
                {activeTab === 4 && (
                  <SocialsTab />
                )}
              </motion.div>
            </AnimatePresence>
          </div>
        </div>

        {/* Right Column: Persistent Profile Sidebar info */}
        <div className="space-y-5 shrink-0 flex flex-col">
          <IntegrityCard 
            score={score}
            checklistItems={checklistItems}
            setActiveTab={setActiveTab}
          />
          <TierCard />
          <QuickStatsCard 
            views={12400}
            enquiries={45}
            bookingsCount={24}
            rating={4.8}
          />
          <ProfileChecklist 
            checklistItems={checklistItems}
            setActiveTab={setActiveTab}
          />
        </div>

      </div>

      {/* 4. MODAL: PUBLIC-FACING READ-ONLY MOCK PROFILE */}
      <AnimatePresence>
        {isPreviewOpen && (
          <PreviewProfileModal 
            isOpen={isPreviewOpen}
            onClose={() => setIsPreviewOpen(false)}
            profile={profileDataMapper(values)}
          />
        )}
      </AnimatePresence>

    </div>
  );
}

// Convert ProfileData values to match preview requirements cleanly
function profileDataMapper(values: any) {
  return {
    ...values,
    // Provide backup fields if needed
    category: values.category || 'Catering',
    city: values.city || 'Pune',
    description: values.description || '',
    email: values.email || 'rajesh@royalcaterers.com',
    phone: values.phone || '9876543210',
    phonePrefix: values.phonePrefix || '+91',
    serviceRadius: values.serviceRadius || 80,
    serviceAreas: values.serviceAreas || [],
    eventTypesCovered: values.eventTypesCovered || [],
    portfolioImages: values.portfolioImages || [],
    coverPhotoIndex: values.coverPhotoIndex || 0,
    docs: values.docs || {
      aadhaar: { status: 'Verified' },
      pan: { status: 'Verified' },
      gst: { status: 'Pending' },
      businessReg: { status: 'Not uploaded' }
    }
  };
}
