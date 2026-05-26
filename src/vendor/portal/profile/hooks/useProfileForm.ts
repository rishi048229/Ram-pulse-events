import { useState, useEffect } from 'react';
import { ProfileData, INITIAL_PROFILE_MOCK } from '../profileMockData';

export const useProfileForm = () => {
  const [values, setValues] = useState<ProfileData>(() => {
    const saved = localStorage.getItem('infiesta_vendor_profile');
    return saved ? JSON.parse(saved) : INITIAL_PROFILE_MOCK;
  });

  const [initialValues, setInitialValues] = useState<ProfileData>(() => {
    const saved = localStorage.getItem('infiesta_vendor_profile');
    return saved ? JSON.parse(saved) : INITIAL_PROFILE_MOCK;
  });

  const [isDirty, setIsDirty] = useState(false);
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [isSaving, setIsSaving] = useState(false);

  // Sync isDirty when values change
  useEffect(() => {
    const valuesStr = JSON.stringify(values);
    const initialStr = JSON.stringify(initialValues);
    setIsDirty(valuesStr !== initialStr);
  }, [values, initialValues]);

  // Setup un-saved changes window warning
  useEffect(() => {
    const handleBeforeUnload = (e: BeforeUnloadEvent) => {
      if (isDirty) {
        e.preventDefault();
        e.returnValue = 'You have unsaved changes. Are you sure you want to leave?';
        return e.returnValue;
      }
    };
    window.addEventListener('beforeunload', handleBeforeUnload);
    return () => {
      window.removeEventListener('beforeunload', handleBeforeUnload);
    };
  }, [isDirty]);

  const validate = () => {
    const newErrors: Record<string, string> = {};
    
    if (!values.businessName || !values.businessName.trim()) {
      newErrors.businessName = 'Business name is required';
    }
    
    if (!values.phone || !values.phone.trim()) {
      newErrors.phone = 'Contact phone is required';
    } else if (!/^\d{10}$/.test(values.phone.trim())) {
      newErrors.phone = 'Phone number must be exactly 10 digits';
    }
    
    if (!values.email || !values.email.trim()) {
      newErrors.email = 'Business email is required';
    } else if (!/\S+@\S+\.\S+/.test(values.email)) {
      newErrors.email = 'Invalid email format';
    }
    
    if (!values.city || !values.city.trim()) {
      newErrors.city = 'City/Location is required';
    }
    
    if (values.panNumber && values.panNumber.trim() && !/^[A-Z]{5}[0-9]{4}[A-Z]{1}$/.test(values.panNumber.trim().toUpperCase())) {
      newErrors.panNumber = 'Invalid PAN format (e.g. ABCDE1234F)';
    }
    
    if (values.aadhaarNumber && values.aadhaarNumber.trim() && !/^\d{12}$/.test(values.aadhaarNumber.trim())) {
      newErrors.aadhaarNumber = 'Aadhaar must be exactly 12 digits';
    }

    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const setFieldValue = (field: keyof ProfileData, value: any) => {
    setValues(prev => ({
      ...prev,
      [field]: value
    }));
    
    // Clear error for that field if it exists
    if (errors[field]) {
      setErrors(prev => {
        const copy = { ...prev };
        delete copy[field];
        return copy;
      });
    }
  };

  const saveForm = (onSuccess: () => void) => {
    if (!validate()) {
      return false;
    }
    setIsSaving(true);
    // Simulate saving process
    setTimeout(() => {
      localStorage.setItem('infiesta_vendor_profile', JSON.stringify(values));
      setInitialValues(values);
      setIsDirty(false);
      setIsSaving(false);
      onSuccess();
    }, 1000);
    return true;
  };

  return {
    values,
    setFieldValue,
    isDirty,
    errors,
    isSaving,
    saveForm,
    validate
  };
};
