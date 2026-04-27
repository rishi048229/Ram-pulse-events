import React, { useState, useEffect, useCallback } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { 
  User, Lock, Bell, Shield, 
  Eye, Globe, Mail, Phone,
  Smartphone, ChevronRight, Save,
  Fingerprint, Trash2, KeyRound, Loader2,
  CheckCircle, AlertCircle, Monitor, 
  MapPin, Clock, Calendar, Building2,
  Camera, Palette, Languages, CreditCard,
  BellRing, BellOff, MessageSquare, TrendingUp,
  Wallet, FileText, Star, Volume2, Briefcase,
  BadgeCheck, BookOpen, Link as LinkIcon
} from 'lucide-react';
import api from '../../utils/api';
import { useVendor } from '../VendorContext';

// Reusable Toggle Component
function Toggle({ enabled, onChange, disabled }) {
  return (
    <button
      type="button"
      onClick={() => !disabled && onChange(!enabled)}
      className={`w-11 h-6 rounded-full relative transition-colors duration-200 ${disabled ? 'opacity-50 cursor-not-allowed' : 'cursor-pointer'} ${enabled ? 'bg-brand-orange' : 'bg-gray-300'}`}
    >
      <div className={`absolute top-0.5 w-5 h-5 bg-white rounded-full shadow-sm transition-all duration-200 ${enabled ? 'right-0.5' : 'left-0.5'}`} />
    </button>
  );
}

// Setting row component  
function SettingRow({ icon: Icon, label, description, children, iconColor = 'text-brand-orange', iconBg = 'bg-brand-orange/10' }) {
  return (
    <div className="flex items-center justify-between p-4 bg-gray-50/80 rounded-xl border border-gray-100 hover:border-brand-orange/20 transition-all group">
      <div className="flex items-center gap-3 flex-1 min-w-0">
        <div className={`w-9 h-9 ${iconBg} rounded-lg flex items-center justify-center ${iconColor} shrink-0 group-hover:scale-105 transition-transform`}>
          <Icon size={16} />
        </div>
        <div className="min-w-0">
          <p className="text-sm font-semibold text-brand-brown">{label}</p>
          {description && <p className="text-[11px] text-gray-400 mt-0.5 truncate">{description}</p>}
        </div>
      </div>
      <div className="ml-4 shrink-0">{children}</div>
    </div>
  );
}

export default function Settings() {
  const { vendor, updateVendorProfile } = useVendor();
  const [activeTab, setActiveTab] = useState('profile');
  const [settings, setSettings] = useState(null);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [toast, setToast] = useState(null);

  // Profile edit state
  const [profileForm, setProfileForm] = useState({
    business_name: '', description: '', city: '', phone: '', experience: '',
  });
  const [editingProfile, setEditingProfile] = useState(false);

  // Password change state
  const [passwordForm, setPasswordForm] = useState({ currentPassword: '', newPassword: '', confirm: '' });
  const [showPasswordForm, setShowPasswordForm] = useState(false);

  // Delete account state
  const [showDeleteModal, setShowDeleteModal] = useState(false);
  const [deleteConfirm, setDeleteConfirm] = useState('');

  const showToast = useCallback((message, type = 'success') => {
    setToast({ message, type });
    setTimeout(() => setToast(null), 3500);
  }, []);

  // Fetch settings on mount
  useEffect(() => {
    (async () => {
      try {
        const { data } = await api.get('/settings');
        setSettings(data.settings);
      } catch (err) {
        console.error('Settings load error:', err);
        // If vendor not found, initialize with defaults so UI isn't broken
        setSettings({
          public_visibility: true, seo_indexing: true,
          show_phone: false, allow_direct_messages: true, appear_in_search: true,
          notify_new_booking: true, notify_messages: true, notify_weekly_summary: true, notify_payouts: true,
        });
        showToast(err.response?.data?.error || 'Loading with defaults.', 'error');
      } finally {
        setLoading(false);
      }
    })();
  }, [showToast]);

  // Initialize profile form from vendor context
  useEffect(() => {
    if (vendor) {
      setProfileForm({
        business_name: vendor.business_name || vendor.businessName || '',
        description: vendor.description || '',
        city: vendor.city || '',
        phone: vendor.phone || '',
        experience: vendor.experience || '',
      });
    }
  }, [vendor]);

  // Save handler for a specific settings endpoint
  const patchSettings = async (endpoint, body) => {
    setSaving(true);
    try {
      const { data } = await api.patch(`/settings/${endpoint}`, body);
      setSettings(data.settings);
      showToast('Settings saved!');
    } catch (err) {
      showToast(err.response?.data?.error || 'Update failed.', 'error');
    } finally {
      setSaving(false);
    }
  };

  // Toggle a boolean field (optimistic update)
  const toggleField = (endpoint, field) => {
    if (!settings) return;
    const newValue = !settings[field];
    setSettings(prev => ({ ...prev, [field]: newValue }));
    patchSettings(endpoint, { [field]: newValue });
  };

  // Save profile via vendor API
  const handleSaveProfile = async () => {
    setSaving(true);
    try {
      await api.put('/vendors/me/profile', profileForm);
      updateVendorProfile(profileForm);
      showToast('Profile updated!');
      setEditingProfile(false);
    } catch (err) {
      showToast(err.response?.data?.error || 'Profile update failed.', 'error');
    } finally {
      setSaving(false);
    }
  };

  const handlePasswordChange = async (e) => {
    e.preventDefault();
    if (passwordForm.newPassword !== passwordForm.confirm) {
      showToast('Passwords do not match.', 'error');
      return;
    }
    if (passwordForm.newPassword.length < 6) {
      showToast('Password must be at least 6 characters.', 'error');
      return;
    }
    setSaving(true);
    try {
      await api.patch('/settings/security/password', {
        currentPassword: passwordForm.currentPassword,
        newPassword: passwordForm.newPassword,
      });
      showToast('Password changed successfully!');
      setPasswordForm({ currentPassword: '', newPassword: '', confirm: '' });
      setShowPasswordForm(false);
    } catch (err) {
      showToast(err.response?.data?.error || 'Password change failed.', 'error');
    } finally {
      setSaving(false);
    }
  };

  const handleDeleteAccount = async () => {
    if (deleteConfirm !== 'DELETE') {
      showToast('Type DELETE to confirm.', 'error');
      return;
    }
    try {
      await api.delete('/settings/account', { data: { confirmText: 'DELETE' } });
      localStorage.removeItem('token');
      localStorage.removeItem('user');
      window.location.href = '/';
    } catch (err) {
      showToast(err.response?.data?.error || 'Deletion failed.', 'error');
    }
  };

  const tabs = [
    { id: 'profile', label: 'Business Profile', icon: Building2 },
    { id: 'visibility', label: 'Visibility & SEO', icon: Eye },
    { id: 'notifications', label: 'Notifications', icon: Bell },
    { id: 'privacy', label: 'Privacy & Safety', icon: Shield },
    { id: 'security', label: 'Security', icon: Lock },
  ];

  if (loading) {
    return (
      <div className="flex items-center justify-center h-64">
        <Loader2 className="animate-spin text-brand-orange" size={28} />
      </div>
    );
  }

  return (
    <div className="max-w-5xl mx-auto pb-8 relative">
      {/* Toast Notification */}
      <AnimatePresence>
        {toast && (
          <motion.div
            initial={{ opacity: 0, y: -20 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -20 }}
            className={`fixed top-4 right-4 z-50 flex items-center gap-2 px-4 py-2.5 rounded-lg shadow-lg text-sm font-medium ${
              toast.type === 'error' ? 'bg-red-500 text-white' : 'bg-emerald-500 text-white'
            }`}
          >
            {toast.type === 'error' ? <AlertCircle size={16} /> : <CheckCircle size={16} />}
            {toast.message}
          </motion.div>
        )}
      </AnimatePresence>

      <header className="mb-8">
        <h1 className="text-xl font-bold text-brand-brown tracking-tight mb-1">Settings</h1>
        <p className="text-sm text-gray-400">Manage your business profile, privacy, notifications, and security.</p>
      </header>

      <div className="grid grid-cols-1 lg:grid-cols-[240px_1fr] gap-6">
        {/* Tab Navigation */}
        <div className="space-y-1">
          {tabs.map((tab) => (
            <button
              key={tab.id}
              onClick={() => setActiveTab(tab.id)}
              className={`w-full flex items-center gap-3 px-3 py-2.5 rounded-lg transition-all text-sm ${
                activeTab === tab.id 
                ? 'bg-brand-orange/10 text-brand-orange font-semibold' 
                : 'text-gray-500 hover:bg-gray-50 hover:text-brand-brown'
              }`}
            >
              <tab.icon size={16} />
              <span>{tab.label}</span>
              <ChevronRight size={14} className={`ml-auto transition-transform ${activeTab === tab.id ? 'text-brand-orange rotate-90' : 'opacity-0'}`} />
            </button>
          ))}

          <div className="pt-4 mt-4 border-t border-gray-100">
            <div
              onClick={() => setShowDeleteModal(true)}
              className="p-3 bg-red-50 rounded-lg border border-red-100 cursor-pointer hover:bg-red-500 hover:text-white transition-all group"
            >
              <div className="flex items-center gap-3">
                <div className="p-1.5 bg-red-500 text-white rounded-md">
                  <Trash2 size={14} />
                </div>
                <div>
                  <p className="text-xs font-semibold">Danger Zone</p>
                  <p className="text-[10px] text-gray-400 group-hover:text-red-100">Permanently delete account</p>
                </div>
              </div>
            </div>
          </div>
        </div>

        {/* Dynamic Content */}
        <div className="bg-white rounded-xl border border-gray-100 shadow-sm">
          <AnimatePresence mode="wait">

            {/* ================ BUSINESS PROFILE TAB ================ */}
            {activeTab === 'profile' && (
              <motion.div
                key="profile"
                initial={{ opacity: 0, x: 10 }}
                animate={{ opacity: 1, x: 0 }}
                exit={{ opacity: 0, x: -10 }}
                className="p-6"
              >
                <div className="flex items-center justify-between mb-6">
                  <div>
                    <h3 className="text-base font-bold text-brand-brown">Business Profile</h3>
                    <p className="text-xs text-gray-400 mt-0.5">Your public-facing business information</p>
                  </div>
                  <button
                    onClick={() => editingProfile ? handleSaveProfile() : setEditingProfile(true)}
                    disabled={saving}
                    className="flex items-center gap-2 px-4 py-2 bg-brand-orange text-white rounded-lg text-xs font-semibold hover:bg-brand-brown transition-all disabled:opacity-50"
                  >
                    {saving ? <Loader2 size={14} className="animate-spin" /> : editingProfile ? <Save size={14} /> : <User size={14} />}
                    {editingProfile ? 'Save Changes' : 'Edit Profile'}
                  </button>
                </div>

                <div className="space-y-4">
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    <div className="space-y-1.5">
                      <label className="text-xs font-medium text-gray-500 flex items-center gap-1.5">
                        <Building2 size={12} /> Business Name
                      </label>
                      <input
                        value={profileForm.business_name}
                        onChange={e => setProfileForm(p => ({ ...p, business_name: e.target.value }))}
                        disabled={!editingProfile}
                        className="w-full bg-gray-50 border border-gray-200 rounded-lg px-3 py-2.5 text-sm focus:border-brand-orange outline-none disabled:opacity-60 disabled:cursor-not-allowed"
                        placeholder="Your business name"
                      />
                    </div>
                    <div className="space-y-1.5">
                      <label className="text-xs font-medium text-gray-500 flex items-center gap-1.5">
                        <MapPin size={12} /> City
                      </label>
                      <input
                        value={profileForm.city}
                        onChange={e => setProfileForm(p => ({ ...p, city: e.target.value }))}
                        disabled={!editingProfile}
                        className="w-full bg-gray-50 border border-gray-200 rounded-lg px-3 py-2.5 text-sm focus:border-brand-orange outline-none disabled:opacity-60 disabled:cursor-not-allowed"
                        placeholder="e.g., Pune"
                      />
                    </div>
                    <div className="space-y-1.5">
                      <label className="text-xs font-medium text-gray-500 flex items-center gap-1.5">
                        <Phone size={12} /> Contact Phone
                      </label>
                      <input
                        value={profileForm.phone}
                        onChange={e => setProfileForm(p => ({ ...p, phone: e.target.value }))}
                        disabled={!editingProfile}
                        className="w-full bg-gray-50 border border-gray-200 rounded-lg px-3 py-2.5 text-sm focus:border-brand-orange outline-none disabled:opacity-60 disabled:cursor-not-allowed"
                        placeholder="+91 98765 43210"
                      />
                    </div>
                    <div className="space-y-1.5">
                      <label className="text-xs font-medium text-gray-500 flex items-center gap-1.5">
                        <Briefcase size={12} /> Years of Experience
                      </label>
                      <input
                        type="number"
                        value={profileForm.experience}
                        onChange={e => setProfileForm(p => ({ ...p, experience: e.target.value }))}
                        disabled={!editingProfile}
                        className="w-full bg-gray-50 border border-gray-200 rounded-lg px-3 py-2.5 text-sm focus:border-brand-orange outline-none disabled:opacity-60 disabled:cursor-not-allowed"
                        placeholder="e.g., 8"
                      />
                    </div>
                  </div>

                  <div className="space-y-1.5">
                    <label className="text-xs font-medium text-gray-500 flex items-center gap-1.5">
                      <BookOpen size={12} /> Business Description
                    </label>
                    <textarea
                      value={profileForm.description}
                      onChange={e => setProfileForm(p => ({ ...p, description: e.target.value }))}
                      disabled={!editingProfile}
                      rows={4}
                      className="w-full bg-gray-50 border border-gray-200 rounded-lg px-3 py-2.5 text-sm focus:border-brand-orange outline-none resize-none disabled:opacity-60 disabled:cursor-not-allowed"
                      placeholder="Tell customers about your business..."
                    />
                  </div>

                  {editingProfile && (
                    <div className="flex justify-end gap-2 pt-2">
                      <button
                        onClick={() => setEditingProfile(false)}
                        className="px-4 py-2 bg-gray-100 rounded-lg text-xs font-medium text-gray-600 hover:bg-gray-200 transition-all"
                      >
                        Cancel
                      </button>
                    </div>
                  )}
                </div>

                {/* Quick Stats */}
                <div className="mt-6 pt-6 border-t border-gray-100">
                  <h4 className="text-xs font-bold text-gray-400 uppercase tracking-wider mb-3">Account Info</h4>
                  <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
                    {[
                      { label: 'Member Since', value: vendor?.memberSince || vendor?.created_at ? new Date(vendor.memberSince || vendor.created_at).toLocaleDateString('en-IN', { month: 'short', year: 'numeric' }) : 'N/A', icon: Calendar },
                      { label: 'Rating', value: vendor?.rating ? `${vendor.rating} ★` : 'New', icon: Star },
                      { label: 'Verified', value: vendor?.verified || vendor?.verified_status ? 'Yes' : 'Pending', icon: BadgeCheck },
                      { label: 'Total Events', value: vendor?.completedEvents || vendor?.total_bookings || '0', icon: FileText },
                    ].map((s, i) => (
                      <div key={i} className="p-3 bg-gray-50 rounded-lg text-center">
                        <s.icon size={16} className="text-brand-orange mx-auto mb-1.5" />
                        <p className="text-xs font-bold text-brand-brown">{s.value}</p>
                        <p className="text-[10px] text-gray-400">{s.label}</p>
                      </div>
                    ))}
                  </div>
                </div>
              </motion.div>
            )}

            {/* ================ VISIBILITY & SEO TAB ================ */}
            {activeTab === 'visibility' && (
              <motion.div
                key="visibility"
                initial={{ opacity: 0, x: 10 }}
                animate={{ opacity: 1, x: 0 }}
                exit={{ opacity: 0, x: -10 }}
                className="p-6"
              >
                <div className="mb-6">
                  <h3 className="text-base font-bold text-brand-brown">Visibility & SEO</h3>
                  <p className="text-xs text-gray-400 mt-0.5">Control how your profile appears to the public</p>
                </div>

                <div className="space-y-3">
                  <SettingRow icon={Globe} label="Public Profile Visibility" description="Make your profile visible to all visitors">
                    <Toggle
                      enabled={settings?.public_visibility ?? true}
                      onChange={() => toggleField('profile', 'public_visibility')}
                      disabled={saving}
                    />
                  </SettingRow>

                  <SettingRow icon={Eye} label="Search Engine Indexing" description="Allow Google and others to list your profile">
                    <Toggle
                      enabled={settings?.seo_indexing ?? true}
                      onChange={() => toggleField('profile', 'seo_indexing')}
                      disabled={saving}
                    />
                  </SettingRow>

                  <SettingRow icon={TrendingUp} label="Appear in Platform Search" description="Show in Infiesta's vendor search results" iconColor="text-indigo-600" iconBg="bg-indigo-50">
                    <Toggle
                      enabled={settings?.appear_in_search ?? true}
                      onChange={() => toggleField('privacy', 'appear_in_search')}
                      disabled={saving}
                    />
                  </SettingRow>

                  <SettingRow icon={Star} label="Featured Profile Badge" description="Display verified badge on your profile" iconColor="text-amber-500" iconBg="bg-amber-50">
                    <span className="text-xs font-medium text-emerald-600 bg-emerald-50 px-3 py-1 rounded-full">
                      {vendor?.verified || vendor?.verified_status ? 'Active' : 'Pending Review'}
                    </span>
                  </SettingRow>

                  <SettingRow icon={LinkIcon} label="Profile URL" description="Share your vendor profile link" iconColor="text-blue-600" iconBg="bg-blue-50">
                    <button
                      onClick={() => {
                        const url = `${window.location.origin}/vendors/${vendor?.id || ''}`;
                        navigator.clipboard.writeText(url);
                        showToast('Profile link copied!');
                      }}
                      className="text-xs font-medium text-brand-orange hover:underline"
                    >
                      Copy Link
                    </button>
                  </SettingRow>
                </div>

                <div className="mt-6 p-4 bg-brand-orange/5 border border-brand-orange/10 rounded-xl flex items-start gap-3">
                  <Eye size={16} className="text-brand-orange mt-0.5 shrink-0" />
                  <div>
                    <p className="text-xs font-semibold text-brand-brown">Visibility Tip</p>
                    <p className="text-[11px] text-gray-500 mt-0.5">Profiles with SEO indexing enabled get 3x more organic traffic. Keep both visibility and SEO indexing on for maximum reach.</p>
                  </div>
                </div>
              </motion.div>
            )}

            {/* ================ NOTIFICATIONS TAB ================ */}
            {activeTab === 'notifications' && (
              <motion.div
                key="notifications"
                initial={{ opacity: 0, x: 10 }}
                animate={{ opacity: 1, x: 0 }}
                exit={{ opacity: 0, x: -10 }}
                className="p-6"
              >
                <div className="mb-6">
                  <h3 className="text-base font-bold text-brand-brown">Notification Preferences</h3>
                  <p className="text-xs text-gray-400 mt-0.5">Choose what alerts and updates you want to receive</p>
                </div>

                {/* Booking Alerts */}
                <div className="mb-6">
                  <h4 className="text-xs font-bold text-gray-400 uppercase tracking-wider mb-3 flex items-center gap-2">
                    <Calendar size={12} /> Booking Alerts
                  </h4>
                  <div className="space-y-3">
                    <SettingRow icon={BellRing} label="New Booking Requests" description="Instant notification when a customer books your service" iconColor="text-emerald-600" iconBg="bg-emerald-50">
                      <Toggle
                        enabled={settings?.notify_new_booking ?? true}
                        onChange={() => toggleField('notifications', 'notify_new_booking')}
                        disabled={saving}
                      />
                    </SettingRow>
                  </div>
                </div>

                {/* Communication */}
                <div className="mb-6">
                  <h4 className="text-xs font-bold text-gray-400 uppercase tracking-wider mb-3 flex items-center gap-2">
                    <MessageSquare size={12} /> Communication
                  </h4>
                  <div className="space-y-3">
                    <SettingRow icon={Mail} label="Customer Messages" description="Notifications when a customer sends you a message" iconColor="text-blue-600" iconBg="bg-blue-50">
                      <Toggle
                        enabled={settings?.notify_messages ?? true}
                        onChange={() => toggleField('notifications', 'notify_messages')}
                        disabled={saving}
                      />
                    </SettingRow>
                  </div>
                </div>

                {/* Business Insights */}
                <div className="mb-6">
                  <h4 className="text-xs font-bold text-gray-400 uppercase tracking-wider mb-3 flex items-center gap-2">
                    <TrendingUp size={12} /> Business Insights
                  </h4>
                  <div className="space-y-3">
                    <SettingRow icon={FileText} label="Weekly Performance Summary" description="Email digest with bookings, revenue and analytics" iconColor="text-violet-600" iconBg="bg-violet-50">
                      <Toggle
                        enabled={settings?.notify_weekly_summary ?? true}
                        onChange={() => toggleField('notifications', 'notify_weekly_summary')}
                        disabled={saving}
                      />
                    </SettingRow>
                  </div>
                </div>

                {/* Financial */}
                <div>
                  <h4 className="text-xs font-bold text-gray-400 uppercase tracking-wider mb-3 flex items-center gap-2">
                    <Wallet size={12} /> Financial
                  </h4>
                  <div className="space-y-3">
                    <SettingRow icon={CreditCard} label="Payout & Withdrawal Alerts" description="Updates on payment settlements and withdrawals" iconColor="text-emerald-600" iconBg="bg-emerald-50">
                      <Toggle
                        enabled={settings?.notify_payouts ?? true}
                        onChange={() => toggleField('notifications', 'notify_payouts')}
                        disabled={saving}
                      />
                    </SettingRow>
                  </div>
                </div>

                {/* Master toggle */}
                <div className="mt-6 p-4 bg-gray-50 rounded-xl border border-gray-200 flex items-center justify-between">
                  <div className="flex items-center gap-3">
                    <div className="w-9 h-9 bg-red-50 rounded-lg flex items-center justify-center text-red-500">
                      <BellOff size={16} />
                    </div>
                    <div>
                      <p className="text-sm font-semibold text-brand-brown">Mute All Notifications</p>
                      <p className="text-[11px] text-gray-400">Temporarily silence everything</p>
                    </div>
                  </div>
                  <button
                    onClick={() => {
                      const allOff = { notify_new_booking: false, notify_messages: false, notify_weekly_summary: false, notify_payouts: false };
                      const allOn = { notify_new_booking: true, notify_messages: true, notify_weekly_summary: true, notify_payouts: true };
                      const isMuted = !settings?.notify_new_booking && !settings?.notify_messages && !settings?.notify_weekly_summary && !settings?.notify_payouts;
                      const newValues = isMuted ? allOn : allOff;
                      setSettings(prev => ({ ...prev, ...newValues }));
                      patchSettings('notifications', newValues);
                    }}
                    className="text-xs font-medium text-red-500 hover:underline"
                  >
                    {(!settings?.notify_new_booking && !settings?.notify_messages && !settings?.notify_weekly_summary && !settings?.notify_payouts) ? 'Unmute All' : 'Mute All'}
                  </button>
                </div>
              </motion.div>
            )}

            {/* ================ PRIVACY & SAFETY TAB ================ */}
            {activeTab === 'privacy' && (
              <motion.div
                key="privacy"
                initial={{ opacity: 0, x: 10 }}
                animate={{ opacity: 1, x: 0 }}
                exit={{ opacity: 0, x: -10 }}
                className="p-6"
              >
                <div className="mb-6">
                  <h3 className="text-base font-bold text-brand-brown">Privacy & Safety</h3>
                  <p className="text-xs text-gray-400 mt-0.5">Control who can see your information and contact you</p>
                </div>

                <div className="mb-6">
                  <h4 className="text-xs font-bold text-gray-400 uppercase tracking-wider mb-3">Contact Information</h4>
                  <div className="space-y-3">
                    <SettingRow icon={Phone} label="Show Phone Number" description="Display your phone number on your public profile" iconColor="text-blue-600" iconBg="bg-blue-50">
                      <Toggle
                        enabled={settings?.show_phone ?? false}
                        onChange={() => toggleField('privacy', 'show_phone')}
                        disabled={saving}
                      />
                    </SettingRow>

                    <SettingRow icon={Mail} label="Show Email Address" description="Allow customers to see your email on your profile" iconColor="text-violet-600" iconBg="bg-violet-50">
                      <span className="text-[11px] text-gray-400 font-medium">Always hidden</span>
                    </SettingRow>
                  </div>
                </div>

                <div className="mb-6">
                  <h4 className="text-xs font-bold text-gray-400 uppercase tracking-wider mb-3">Communication</h4>
                  <div className="space-y-3">
                    <SettingRow icon={MessageSquare} label="Direct Messages" description="Allow customers to send you direct messages" iconColor="text-emerald-600" iconBg="bg-emerald-50">
                      <Toggle
                        enabled={settings?.allow_direct_messages ?? true}
                        onChange={() => toggleField('privacy', 'allow_direct_messages')}
                        disabled={saving}
                      />
                    </SettingRow>
                  </div>
                </div>

                <div>
                  <h4 className="text-xs font-bold text-gray-400 uppercase tracking-wider mb-3">Data & Activity</h4>
                  <div className="space-y-3">
                    <SettingRow icon={Eye} label="Profile View Analytics" description="Track who views your profile (anonymized)" iconColor="text-amber-600" iconBg="bg-amber-50">
                      <span className="text-[11px] text-emerald-600 font-semibold bg-emerald-50 px-3 py-1 rounded-full">Active</span>
                    </SettingRow>

                    <SettingRow icon={FileText} label="Download My Data" description="Export a copy of all your data" iconColor="text-gray-600" iconBg="bg-gray-100">
                      <button className="text-xs font-medium text-brand-orange hover:underline">Request Export</button>
                    </SettingRow>
                  </div>
                </div>

                <div className="mt-6 p-4 bg-blue-50 border border-blue-100 rounded-xl flex items-start gap-3">
                  <Shield size={16} className="text-blue-600 mt-0.5 shrink-0" />
                  <div>
                    <p className="text-xs font-semibold text-brand-brown">Privacy Note</p>
                    <p className="text-[11px] text-gray-500 mt-0.5">Your email is never shared publicly. Customers can only contact you through the platform messaging system or phone (if enabled).</p>
                  </div>
                </div>
              </motion.div>
            )}

            {/* ================ SECURITY TAB ================ */}
            {activeTab === 'security' && (
              <motion.div
                key="security"
                initial={{ opacity: 0, x: 10 }}
                animate={{ opacity: 1, x: 0 }}
                exit={{ opacity: 0, x: -10 }}
                className="p-6"
              >
                <div className="mb-6">
                  <h3 className="text-base font-bold text-brand-brown">Security</h3>
                  <p className="text-xs text-gray-400 mt-0.5">Protect your account with strong authentication</p>
                </div>

                <div className="space-y-4">
                  {/* Change Password */}
                  <div
                    onClick={() => setShowPasswordForm(!showPasswordForm)}
                    className="flex items-center justify-between group cursor-pointer p-4 rounded-xl bg-gray-50 border border-gray-100 hover:border-brand-orange/20 transition-all"
                  >
                    <div className="flex items-center gap-3">
                      <div className="w-10 h-10 bg-brand-orange/10 rounded-lg flex items-center justify-center text-brand-orange">
                        <KeyRound size={18} />
                      </div>
                      <div>
                        <h4 className="text-sm font-semibold text-brand-brown">Change Password</h4>
                        <p className="text-[11px] text-gray-400 mt-0.5">Update your login credentials</p>
                      </div>
                    </div>
                    <ChevronRight className={`text-gray-300 group-hover:text-brand-orange transition-all ${showPasswordForm ? 'rotate-90' : ''}`} size={16} />
                  </div>

                  <AnimatePresence>
                    {showPasswordForm && (
                      <motion.form
                        initial={{ height: 0, opacity: 0 }}
                        animate={{ height: 'auto', opacity: 1 }}
                        exit={{ height: 0, opacity: 0 }}
                        className="overflow-hidden"
                        onSubmit={handlePasswordChange}
                      >
                        <div className="p-5 bg-gray-50 rounded-xl border border-gray-100 space-y-3">
                          <input
                            type="password"
                            placeholder="Current Password"
                            value={passwordForm.currentPassword}
                            onChange={e => setPasswordForm(p => ({ ...p, currentPassword: e.target.value }))}
                            className="w-full bg-white border border-gray-200 rounded-lg px-3 py-2.5 text-sm focus:border-brand-orange outline-none"
                            required
                          />
                          <input
                            type="password"
                            placeholder="New Password (min 6 characters)"
                            value={passwordForm.newPassword}
                            onChange={e => setPasswordForm(p => ({ ...p, newPassword: e.target.value }))}
                            className="w-full bg-white border border-gray-200 rounded-lg px-3 py-2.5 text-sm focus:border-brand-orange outline-none"
                            required
                            minLength={6}
                          />
                          <input
                            type="password"
                            placeholder="Confirm New Password"
                            value={passwordForm.confirm}
                            onChange={e => setPasswordForm(p => ({ ...p, confirm: e.target.value }))}
                            className="w-full bg-white border border-gray-200 rounded-lg px-3 py-2.5 text-sm focus:border-brand-orange outline-none"
                            required
                          />
                          <div className="flex gap-2 pt-1">
                            <button
                              type="submit"
                              disabled={saving}
                              className="px-5 py-2 bg-brand-orange text-white rounded-lg text-xs font-semibold hover:bg-brand-brown transition-all disabled:opacity-50 flex items-center gap-2"
                            >
                              {saving ? <Loader2 size={14} className="animate-spin" /> : <Save size={14} />}
                              Update Password
                            </button>
                            <button
                              type="button"
                              onClick={() => { setShowPasswordForm(false); setPasswordForm({ currentPassword: '', newPassword: '', confirm: '' }); }}
                              className="px-4 py-2 bg-gray-100 rounded-lg text-xs font-medium text-gray-600 hover:bg-gray-200 transition-all"
                            >
                              Cancel
                            </button>
                          </div>
                        </div>
                      </motion.form>
                    )}
                  </AnimatePresence>

                  {/* Two-Factor Auth */}
                  <div className="flex items-center justify-between p-4 rounded-xl bg-gray-50 border border-gray-100">
                    <div className="flex items-center gap-3">
                      <div className="w-10 h-10 bg-indigo-50 rounded-lg flex items-center justify-center text-indigo-600">
                        <Fingerprint size={18} />
                      </div>
                      <div>
                        <h4 className="text-sm font-semibold text-brand-brown">Two-Factor Authentication</h4>
                        <p className="text-[11px] text-gray-400 mt-0.5">Additional security via OTP verification</p>
                      </div>
                    </div>
                    <span className="text-xs font-semibold text-emerald-600 bg-emerald-50 px-3 py-1 rounded-full">OTP Active</span>
                  </div>

                  {/* Login Sessions */}
                  <div className="p-5 bg-brand-brown text-white rounded-xl relative overflow-hidden">
                    <Monitor size={80} className="absolute -right-4 -bottom-4 opacity-5" />
                    <h5 className="text-sm font-bold mb-2">Active Sessions</h5>
                    <p className="text-[11px] text-white/50 mb-1">
                      Current session: <span className="text-white/80 font-medium">{navigator.userAgent.includes('Chrome') ? 'Chrome' : navigator.userAgent.includes('Firefox') ? 'Firefox' : 'Browser'} on {navigator.platform}</span>
                    </p>
                    <p className="text-[11px] text-white/50 mb-4">
                      Last login: <span className="text-brand-orange font-semibold">{new Date().toLocaleDateString('en-IN', { day: 'numeric', month: 'short', year: 'numeric' })}</span>
                    </p>
                    <button className="px-4 py-2 bg-white/10 border border-white/20 rounded-lg text-[11px] font-semibold hover:bg-white/20 transition-all">
                      Sign Out All Other Devices
                    </button>
                  </div>
                </div>
              </motion.div>
            )}

          </AnimatePresence>
        </div>
      </div>

      {/* Delete Account Modal */}
      <AnimatePresence>
        {showDeleteModal && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-4"
            onClick={() => setShowDeleteModal(false)}
          >
            <motion.div
              initial={{ scale: 0.9, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              exit={{ scale: 0.9, opacity: 0 }}
              className="bg-white rounded-xl p-6 max-w-md w-full shadow-xl"
              onClick={e => e.stopPropagation()}
            >
              <div className="text-center mb-5">
                <div className="w-14 h-14 bg-red-100 rounded-full flex items-center justify-center mx-auto mb-3">
                  <Trash2 size={24} className="text-red-500" />
                </div>
                <h3 className="text-lg font-bold text-brand-brown">Delete Account</h3>
                <p className="text-sm text-gray-400 mt-1">This action is <span className="font-bold text-red-500">permanent</span> and cannot be undone. All your services, bookings, messages, and earnings data will be permanently erased.</p>
              </div>
              <div className="space-y-3">
                <div>
                  <label className="text-xs font-medium text-gray-500 mb-1 block">Type "DELETE" to confirm</label>
                  <input
                    type="text"
                    placeholder='DELETE'
                    value={deleteConfirm}
                    onChange={e => setDeleteConfirm(e.target.value)}
                    className="w-full border border-red-200 rounded-lg px-3 py-2.5 text-sm focus:border-red-500 outline-none text-center font-mono tracking-widest"
                  />
                </div>
                <div className="flex gap-3">
                  <button
                    onClick={() => { setShowDeleteModal(false); setDeleteConfirm(''); }}
                    className="flex-1 py-2.5 bg-gray-100 rounded-lg text-sm font-medium text-gray-600 hover:bg-gray-200 transition-all"
                  >
                    Cancel
                  </button>
                  <button
                    onClick={handleDeleteAccount}
                    disabled={deleteConfirm !== 'DELETE'}
                    className="flex-1 py-2.5 bg-red-500 text-white rounded-lg text-sm font-semibold hover:bg-red-600 transition-all disabled:opacity-30 disabled:cursor-not-allowed"
                  >
                    Permanently Delete
                  </button>
                </div>
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
