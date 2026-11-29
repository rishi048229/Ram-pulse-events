import { useState, useEffect } from 'react';
import api from '../../../../utils/api';
import { useVendor } from '../../../VendorContext';
import { ProfileData } from '../profileMockData';

const EMPTY_PROFILE: ProfileData = {
  businessName: '',
  phonePrefix: '+91',
  phone: '',
  email: '',
  city: '',
  aadhaarNumber: '',
  panNumber: '',
  description: '',
  category: '',
  businessType: '',
  experience: 0,
  instagramConnected: false,
  instagramUrl: '',
  facebookConnected: false,
  facebookUrl: '',
  youtubeConnected: false,
  youtubeUrl: '',
  websiteConnected: false,
  websiteUrl: '',
  serviceAreas: [],
  serviceRadius: 50,
  eventTypesCovered: [],
  portfolioImages: [],
  coverPhotoIndex: 0,
  docs: {
    aadhaar: { status: 'Not uploaded' },
    pan: { status: 'Not uploaded' },
    gst: { status: 'Not uploaded' },
    businessReg: { status: 'Not uploaded' },
  },
  avatarUrl: '',
};

const docStatus = (url: string | undefined, verified: boolean): ProfileData['docs']['aadhaar']['status'] => {
  if (!url) return 'Not uploaded';
  return verified ? 'Verified' : 'Pending';
};

export const useProfileForm = () => {
  const { vendor, updateVendorProfile } = useVendor();

  const getProfileFromVendor = (v: any): ProfileData => {
    if (!v) return { ...EMPTY_PROFILE };
    const verified = v.verified === true || v.verified === 'true' || v.verification_status === 'verified';
    const phoneRaw = String(v.phone || '').replace(/\D/g, '');
    const phone = phoneRaw.length > 10 ? phoneRaw.slice(-10) : phoneRaw;
    return {
      ...EMPTY_PROFILE,
      businessName: v.business_name || v.businessName || '',
      category: v.category || '',
      businessType: v.business_type || v.businessType || '',
      phone,
      phonePrefix: '+91',
      email: v.email || '',
      city: v.city || '',
      experience: Number(v.experience) || 0,
      description: v.description || '',
      aadhaarNumber: v.aadhaar_number || '',
      panNumber: v.pan_number || '',
      serviceRadius: Number(v.service_radius) || 50,
      serviceAreas: Array.isArray(v.service_areas) ? v.service_areas : [],
      eventTypesCovered: Array.isArray(v.event_types_covered) ? v.event_types_covered : [],
      instagramUrl: v.social_links?.instagram || v.instagramUrl || '',
      facebookUrl: v.social_links?.facebook || v.facebookUrl || '',
      youtubeUrl: v.social_links?.youtube || v.youtubeUrl || '',
      websiteUrl: v.social_links?.website || v.websiteUrl || '',
      avatarUrl: v.profile_image_url || '',
      docs: {
        aadhaar: { status: docStatus(v.aadhaar_url, verified), url: v.aadhaar_url },
        pan: { status: docStatus(v.pan_card_url, verified), url: v.pan_card_url },
        gst: { status: docStatus(v.business_proof_url, verified), url: v.business_proof_url },
        businessReg: { status: docStatus(v.itr_url, verified), url: v.itr_url },
      },
    };
  };

  const [values, setValues] = useState<Record<string, any>>(() => getProfileFromVendor(vendor));
  const [initialValues, setInitialValues] = useState<Record<string, any>>(() => getProfileFromVendor(vendor));

  const [isDirty, setIsDirty] = useState(false);
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [isSaving, setIsSaving] = useState(false);

  useEffect(() => {
    if (!vendor || isDirty) return;
    const mapped = getProfileFromVendor(vendor);
    setValues(mapped);
    setInitialValues(mapped);
  }, [vendor, isDirty]);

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

  const setFieldValue = (field: string, value: any) => {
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

    api.put('/vendors/me/profile', {
      business_name: values.businessName,
      category: values.category,
      business_type: values.businessType,
      phone: values.phone,
      city: values.city,
      experience: parseInt(values.experience) || 0,
      description: values.description,
      aadhaar_number: values.aadhaarNumber,
      pan_number: values.panNumber,
      service_radius: parseInt(values.serviceRadius) || 50,
      min_guests: parseInt(values.minGuests) || 0,
      max_guests: parseInt(values.maxGuests) || 0,
      service_areas: values.serviceAreas || [],
      event_types_covered: values.eventTypesCovered || [],
      social_links: {
        instagram: values.instagramUrl || '',
        facebook: values.facebookUrl || '',
        youtube: values.youtubeUrl || '',
        website: values.websiteUrl || '',
      },
    })
    .then((response) => {
      const data = response.data;
      updateVendorProfile(data.vendor);
      setInitialValues(values);
      setIsDirty(false);
      onSuccess();
    })
    .catch((err) => {
      console.error('Error saving profile:', err.response?.data || err);
    })
    .finally(() => {
      setIsSaving(false);
    });

    return true;
  };

  return {
    values,
    setFieldValue,
    isDirty,
    errors,
    isSaving,
    saveForm,
    validate,
  };
};
