import { ProfileData } from '../profileMockData';

export interface ChecklistItem {
  id: string;
  label: string;
  isCompleted: boolean;
  tabIndex: number; // The tab index this task is on (0: Business info, 1: Service areas, 2: Portfolio, 3: Docs, 4: Reviews)
}

export const useIntegrityScore = (values: ProfileData) => {
  const items: ChecklistItem[] = [
    {
      id: 'businessName',
      label: 'Set business name',
      isCompleted: !!values.businessName && !!values.businessName.trim(),
      tabIndex: 0
    },
    {
      id: 'contactDetails',
      label: 'Add contact details',
      isCompleted: !!values.phone && !!values.phone.trim() && !!values.email && !!values.email.trim(),
      tabIndex: 0
    },
    {
      id: 'description',
      label: 'Add business bio (min 50 chars)',
      isCompleted: !!values.description && values.description.trim().length >= 50,
      tabIndex: 0
    },
    {
      id: 'portfolioPhotos',
      label: 'Upload portfolio photos (min 5)',
      isCompleted: !!values.portfolioImages && values.portfolioImages.length >= 5,
      tabIndex: 2
    },
    {
      id: 'instagram',
      label: 'Connect Instagram presence',
      isCompleted: values.instagramConnected,
      tabIndex: 0
    },
    {
      id: 'verificationDocs',
      label: 'Verify official identification documents',
      isCompleted: values?.docs?.aadhaar?.status === 'Verified' || values?.docs?.pan?.status === 'Verified',
      tabIndex: 3
    }
  ];

  // Calculate score based on percentage of completed items
  const completedCount = items.filter(i => i.isCompleted).length;
  const score = Math.round((completedCount / items.length) * 100);

  return {
    score,
    checklistItems: items
  };
};
