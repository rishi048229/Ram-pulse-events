import React, { useState, useEffect, useCallback } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { 
  Plus, Package, Trash2, Edit3, 
  ChevronDown, ChevronUp, IndianRupee, Globe, 
  X, PlusCircle, LayoutGrid,
  Zap, Settings2, Loader2, Save,
  CheckCircle, AlertCircle, Image as ImageIcon
} from 'lucide-react';
import api from '../../utils/api';
import { formatINR } from '../../utils/formatCurrency';

const CATEGORIES = ['CATERING', 'DECOR', 'PHOTOGRAPHY', 'MUSIC', 'VENUE', 'OTHER'];
const PRICE_UNITS = [
  { value: 'PER_PLATE', label: 'Per Plate' },
  { value: 'PER_DAY', label: 'Per Day' },
  { value: 'STARTING', label: 'Starting' },
  { value: 'FIXED', label: 'Fixed' },
];

const emptyForm = {
  service_type: '',
  title: '',
  description: '',
  starting_price: '',
  base_price: '',
  price_unit: 'FIXED',
  category: 'OTHER',
  status: 'DRAFT',
  negotiable: true,
};

export default function ServicesManagement() {
  const [services, setServices] = useState([]);
  const [loading, setLoading] = useState(true);
  const [activeTab, setActiveTab] = useState('all');
  const [showAddService, setShowAddService] = useState(false);
  const [editingService, setEditingService] = useState(null);
  const [serviceForm, setServiceForm] = useState({ ...emptyForm });
  const [saving, setSaving] = useState(false);
  const [toast, setToast] = useState(null);
  const [expandedService, setExpandedService] = useState(null);
  const [selectedFile, setSelectedFile] = useState(null);
  const [previewUrl, setPreviewUrl] = useState(null);


  // Package form
  const [showAddPackage, setShowAddPackage] = useState(null); // serviceId
  const [packageForm, setPackageForm] = useState({ package_name: '', description: '', price: '' });

  const showToast = useCallback((message, type = 'success') => {
    setToast({ message, type });
    setTimeout(() => setToast(null), 3000);
  }, []);

  const fetchServices = useCallback(async () => {
    try {
      const { data } = await api.get('/services/vendor');
      setServices(data.services || []);
    } catch (err) {
      console.error('Fetch services error:', err);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => { fetchServices(); }, [fetchServices]);

  const filteredServices = activeTab === 'all'
    ? services
    : services.filter(s => {
        if (activeTab === 'active') return s.status === 'ACTIVE';
        if (activeTab === 'drafts') return s.status === 'DRAFT';
        if (activeTab === 'archived') return s.status === 'ARCHIVED';
        return true;
      });

  const handleSubmitService = async () => {
    if (!serviceForm.service_type) {
      showToast('Service type is required.', 'error');
      return;
    }
    setSaving(true);
    
    // Create FormData for file upload
    const formData = new FormData();
    Object.keys(serviceForm).forEach(key => {
      formData.append(key, serviceForm[key]);
    });
    
    if (selectedFile) {
      formData.append('image', selectedFile);
    }

    try {
      if (editingService) {
        await api.put(`/services/${editingService}`, formData, {
          headers: { 'Content-Type': 'multipart/form-data' }
        });
        showToast('Service updated!');
      } else {
        await api.post('/services', formData, {
          headers: { 'Content-Type': 'multipart/form-data' }
        });
        showToast('Service created!');
      }
      setShowAddService(false);
      setEditingService(null);
      setServiceForm({ ...emptyForm });
      setSelectedFile(null);
      setPreviewUrl(null);
      fetchServices();
    } catch (err) {
      showToast(err.response?.data?.error || 'Failed.', 'error');
    } finally {
      setSaving(false);
    }
  };


  const handleDeleteService = async (id) => {
    if (!confirm('Delete this service and all its packages?')) return;
    try {
      await api.delete(`/services/${id}`);
      showToast('Service deleted.');
      fetchServices();
    } catch (err) {
      showToast('Delete failed.', 'error');
    }
  };

  const handleAddPackage = async (serviceId) => {
    if (!packageForm.package_name || !packageForm.price) {
      showToast('Package name and price are required.', 'error');
      return;
    }
    try {
      await api.post(`/services/${serviceId}/packages`, {
        ...packageForm,
        price: parseFloat(packageForm.price),
      });
      showToast('Package added!');
      setShowAddPackage(null);
      setPackageForm({ package_name: '', description: '', price: '' });
      fetchServices();
    } catch (err) {
      showToast('Failed to add package.', 'error');
    }
  };

  const handleDeletePackage = async (serviceId, packageId) => {
    try {
      await api.delete(`/services/${serviceId}/packages/${packageId}`);
      showToast('Package deleted.');
      fetchServices();
    } catch (err) {
      showToast('Delete failed.', 'error');
    }
  };

  const openEditService = (service) => {
    setEditingService(service.id);
    setServiceForm({
      service_type: service.service_type || '',
      title: service.title || '',
      description: service.description || '',
      starting_price: service.starting_price || '',
      base_price: service.base_price || '',
      price_unit: service.price_unit || 'FIXED',
      category: service.category || 'OTHER',
      status: service.status || 'DRAFT',
      negotiable: service.negotiable ?? true,
      image_url: service.image_url || '',
    });
    setPreviewUrl(service.image_url || null);
    setShowAddService(true);
  };


  const getBadgeColor = (badge) => {
    const map = {
      HIGH: 'bg-emerald-500',
      TRENDING: 'bg-brand-orange',
      PREMIUM: 'bg-indigo-500',
    };
    return map[badge] || 'bg-gray-400';
  };

  const getStatusLabel = (status) => {
    const map = {
      ACTIVE: { label: 'Live', cls: 'text-emerald-600 bg-emerald-50' },
      DRAFT: { label: 'Draft', cls: 'text-amber-600 bg-amber-50' },
      ARCHIVED: { label: 'Archived', cls: 'text-gray-500 bg-gray-100' },
    };
    return map[status] || { label: status, cls: 'text-gray-500 bg-gray-100' };
  };

  if (loading) {
    return (
      <div className="flex items-center justify-center h-64">
        <Loader2 className="animate-spin text-brand-orange" size={28} />
      </div>
    );
  }

  return (
    <div className="space-y-8 pb-12 relative">
      {/* Toast */}
      <AnimatePresence>
        {toast && (
          <motion.div
            initial={{ opacity: 0, y: -20 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: -20 }}
            className={`fixed top-4 right-4 z-50 flex items-center gap-2 px-4 py-2.5 rounded-lg shadow-lg text-sm font-medium ${
              toast.type === 'error' ? 'bg-red-500 text-white' : 'bg-emerald-500 text-white'
            }`}
          >
            {toast.type === 'error' ? <AlertCircle size={16} /> : <CheckCircle size={16} />}
            {toast.message}
          </motion.div>
        )}
      </AnimatePresence>

      <header className="flex flex-col xl:flex-row justify-between items-start xl:items-end gap-6 mb-8">
        <div>
          <h1 className="text-xl font-bold text-brand-brown tracking-tight mb-1">Services</h1>
          <p className="text-sm text-gray-400">Architect your offerings and pricing intelligence.</p>
        </div>
        <div className="flex flex-wrap gap-3">
           <div className="flex bg-white p-1 rounded-xl border border-gray-100 shadow-sm">
             {['all', 'active', 'drafts', 'archived'].map(t => (
               <button 
                 key={t}
                 onClick={() => setActiveTab(t)}
                 className={`px-5 py-2 rounded-lg text-xs font-bold capitalize transition-all ${activeTab === t ? 'bg-brand-brown text-white shadow-md' : 'text-gray-400 hover:bg-brand-orange/5 hover:text-brand-orange'}`}
               >
                 {t}
               </button>
             ))}
           </div>
           <button 
             onClick={() => { setEditingService(null); setServiceForm({ ...emptyForm }); setShowAddService(true); }}
             className="flex items-center gap-2 px-5 py-2.5 bg-brand-orange text-white rounded-xl font-bold text-xs shadow-lg hover:bg-brand-brown transition-all active:scale-95"
           >
             <PlusCircle size={16} /> Add Service
           </button>
        </div>
      </header>

      {/* Services Grid */}
      {filteredServices.length === 0 ? (
        <div className="py-20 text-center">
          <Package size={48} className="text-gray-200 mx-auto mb-4" />
          <p className="text-gray-400 font-medium">No services {activeTab !== 'all' ? `in "${activeTab}"` : 'yet'}.</p>
          <button
            onClick={() => { setEditingService(null); setServiceForm({ ...emptyForm }); setShowAddService(true); }}
            className="mt-4 px-6 py-2.5 bg-brand-orange text-white rounded-xl text-sm font-bold hover:bg-brand-brown transition-all"
          >
            Create Your First Service
          </button>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-6">
          {filteredServices.map((service, idx) => {
            const statusInfo = getStatusLabel(service.status);
            const isExpanded = expandedService === service.id;
            const packageCount = service.packages ? service.packages.length : 0;

            return (
              <motion.div
                key={service.id}
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: idx * 0.05 }}
                className="group relative"
              >
                <div className="bg-white rounded-2xl border border-gray-100 shadow-sm overflow-hidden hover:border-brand-orange/20 hover:shadow-lg transition-all duration-300">
                  {/* Card Header */}
                  <div className="h-36 relative overflow-hidden bg-gradient-to-br from-brand-brown/5 to-brand-orange/5">
                    {service.image_url && (
                      <img src={service.image_url} className="w-full h-full object-cover" alt="" />
                    )}
                    {!service.image_url && (
                      <div className="w-full h-full flex items-center justify-center">
                        <ImageIcon size={40} className="text-gray-200" />
                      </div>
                    )}
                    <div className="absolute inset-0 bg-gradient-to-t from-black/40 to-transparent" />
                    <div className="absolute top-3 right-3 flex gap-1.5">
                       <button onClick={() => openEditService(service)} className="p-2 bg-white/20 backdrop-blur-md rounded-lg text-white hover:bg-white/40 transition-all"><Edit3 size={14} /></button>
                       <button onClick={() => handleDeleteService(service.id)} className="p-2 bg-white/20 backdrop-blur-md rounded-lg text-white hover:bg-red-500 transition-all"><Trash2 size={14} /></button>
                    </div>
                    <div className="absolute bottom-3 left-4 flex items-center gap-2">
                      {service.badge && (
                        <span className={`${getBadgeColor(service.badge)} px-2.5 py-0.5 rounded-md text-[9px] font-black text-white uppercase tracking-wider flex items-center gap-1`}>
                          <Zap size={8} fill="currentColor" /> {service.badge}
                        </span>
                      )}
                      <span className={`px-2.5 py-0.5 rounded-md text-[9px] font-bold ${statusInfo.cls}`}>{statusInfo.label}</span>
                    </div>
                  </div>

                  <div className="p-5">
                    <h3 className="text-base font-bold text-brand-brown mb-1">{service.title || service.service_type}</h3>
                    {service.description && (
                      <p className="text-xs text-gray-400 mb-3 line-clamp-2">{service.description}</p>
                    )}
                    
                    <div className="flex items-baseline gap-2 mb-4">
                      <span className="text-2xl font-black text-brand-brown flex items-center">
                        <IndianRupee size={16} className="mt-0.5" />
                        {Number(service.starting_price || 0).toLocaleString('en-IN')}
                      </span>
                      <span className="text-[10px] font-bold text-gray-400 uppercase">{(service.price_unit || 'fixed').replace('_', ' ')}</span>
                    </div>

                    <div className="flex items-center justify-between mb-3">
                      <span className="text-xs text-gray-400"><span className="font-bold text-brand-brown">{packageCount}</span> packages</span>
                      <span className="text-[10px] text-gray-300 uppercase">{service.category}</span>
                    </div>

                    {/* Expand packages */}
                    <button
                      onClick={() => setExpandedService(isExpanded ? null : service.id)}
                      className="w-full py-2.5 bg-gray-50 text-brand-brown rounded-lg text-xs font-bold hover:bg-brand-orange/10 hover:text-brand-orange transition-all flex items-center justify-center gap-2"
                    >
                      {isExpanded ? 'Hide' : 'View'} Packages
                      {isExpanded ? <ChevronUp size={14} /> : <ChevronDown size={14} />}
                    </button>

                    <AnimatePresence>
                      {isExpanded && (
                        <motion.div
                          initial={{ height: 0, opacity: 0 }}
                          animate={{ height: 'auto', opacity: 1 }}
                          exit={{ height: 0, opacity: 0 }}
                          className="overflow-hidden mt-3"
                        >
                          <div className="space-y-2 pt-3 border-t border-gray-100">
                            {service.packages && service.packages.map((pkg) => (
                              <div key={pkg.id} className="flex items-center justify-between p-3 bg-gray-50 rounded-lg">
                                <div>
                                  <p className="text-xs font-bold text-brand-brown">{pkg.package_name}</p>
                                  <p className="text-[10px] text-gray-400">₹{Number(pkg.price).toLocaleString('en-IN')}</p>
                                </div>
                                <button
                                  onClick={() => handleDeletePackage(service.id, pkg.id)}
                                  className="text-gray-300 hover:text-red-500 transition-colors"
                                >
                                  <Trash2 size={13} />
                                </button>
                              </div>
                            ))}

                            {/* Add package inline */}
                            {showAddPackage === service.id ? (
                              <div className="p-3 bg-brand-orange/5 rounded-lg space-y-2 border border-brand-orange/20">
                                <input
                                  value={packageForm.package_name}
                                  onChange={e => setPackageForm(p => ({ ...p, package_name: e.target.value }))}
                                  placeholder="Package name"
                                  className="w-full bg-white border border-gray-200 rounded-md px-3 py-2 text-xs focus:border-brand-orange outline-none"
                                />
                                <input
                                  value={packageForm.price}
                                  onChange={e => setPackageForm(p => ({ ...p, price: e.target.value }))}
                                  type="number"
                                  placeholder="Price"
                                  className="w-full bg-white border border-gray-200 rounded-md px-3 py-2 text-xs focus:border-brand-orange outline-none"
                                />
                                <div className="flex gap-2">
                                  <button
                                    onClick={() => handleAddPackage(service.id)}
                                    className="flex-1 py-2 bg-brand-orange text-white rounded-md text-xs font-bold hover:bg-brand-brown transition-all"
                                  >
                                    Add
                                  </button>
                                  <button
                                    onClick={() => setShowAddPackage(null)}
                                    className="py-2 px-3 bg-gray-100 rounded-md text-xs text-gray-500 hover:bg-gray-200 transition-all"
                                  >
                                    Cancel
                                  </button>
                                </div>
                              </div>
                            ) : (
                              <button
                                onClick={() => { setShowAddPackage(service.id); setPackageForm({ package_name: '', description: '', price: '' }); }}
                                className="w-full py-2 border border-dashed border-gray-200 rounded-lg text-xs text-gray-400 hover:border-brand-orange hover:text-brand-orange transition-all flex items-center justify-center gap-1"
                              >
                                <Plus size={12} /> Add Package
                              </button>
                            )}
                          </div>
                        </motion.div>
                      )}
                    </AnimatePresence>
                  </div>
                </div>
              </motion.div>
            );
          })}
        </div>
      )}

      {/* Add/Edit Service Modal */}
      <AnimatePresence>
        {showAddService && (
          <div className="fixed inset-0 bg-black/50 backdrop-blur-sm z-[100] flex items-center justify-center p-4" onClick={() => setShowAddService(false)}>
            <motion.div 
              initial={{ opacity: 0, scale: 0.9 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0, scale: 0.9 }}
              className="bg-white w-full max-w-4xl rounded-2xl overflow-hidden shadow-2xl flex flex-col md:flex-row"
              onClick={e => e.stopPropagation()}
            >
              <div className="flex-1 flex flex-col border-r border-gray-100">

              <div className="p-6 border-b border-gray-100 flex justify-between items-center bg-gray-50">
                <div>
                   <h3 className="text-lg font-bold text-brand-brown">{editingService ? 'Edit Service' : 'New Service'}</h3>
                   <p className="text-xs text-gray-400 mt-0.5">Define your service offering</p>
                </div>
                <button onClick={() => setShowAddService(false)} className="w-10 h-10 flex items-center justify-center bg-white rounded-xl border border-gray-100 text-gray-400 hover:text-brand-orange transition-all">
                  <X size={20} />
                </button>
              </div>
              <div className="p-6 space-y-4 max-h-[70vh] overflow-y-auto">
                <div className="grid grid-cols-2 gap-4">
                  <div className="space-y-1">
                    <label className="text-xs font-medium text-gray-500">Service Type *</label>
                    <input
                      value={serviceForm.service_type}
                      onChange={e => setServiceForm(p => ({ ...p, service_type: e.target.value }))}
                      placeholder="e.g., Premium Catering"
                      className="w-full bg-gray-50 border border-gray-200 rounded-lg px-3 py-2.5 text-sm focus:border-brand-orange outline-none"
                    />
                  </div>
                  <div className="space-y-1">
                    <label className="text-xs font-medium text-gray-500">Category</label>
                    <select
                      value={serviceForm.category}
                      onChange={e => setServiceForm(p => ({ ...p, category: e.target.value }))}
                      className="w-full bg-gray-50 border border-gray-200 rounded-lg px-3 py-2.5 text-sm focus:border-brand-orange outline-none"
                    >
                      {CATEGORIES.map(c => <option key={c} value={c}>{c}</option>)}
                    </select>
                  </div>
                </div>

                <div className="space-y-1">
                  <label className="text-xs font-medium text-gray-500">Title</label>
                  <input
                    value={serviceForm.title}
                    onChange={e => setServiceForm(p => ({ ...p, title: e.target.value }))}
                    placeholder="Display title"
                    className="w-full bg-gray-50 border border-gray-200 rounded-lg px-3 py-2.5 text-sm focus:border-brand-orange outline-none"
                  />
                </div>

                <div className="space-y-1">
                  <label className="text-xs font-medium text-gray-500">Description</label>
                  <textarea
                    value={serviceForm.description}
                    onChange={e => setServiceForm(p => ({ ...p, description: e.target.value }))}
                    rows={3}
                    className="w-full bg-gray-50 border border-gray-200 rounded-lg px-3 py-2.5 text-sm focus:border-brand-orange outline-none resize-none"
                    placeholder="Describe what's included..."
                  />
                </div>

                <div className="grid grid-cols-2 gap-4">
                  <div className="space-y-1">
                    <label className="text-xs font-medium text-gray-500">Starting Price (₹)</label>
                    <input
                      type="number"
                      value={serviceForm.starting_price}
                      onChange={e => setServiceForm(p => ({ ...p, starting_price: e.target.value }))}
                      placeholder="0"
                      className="w-full bg-gray-50 border border-gray-200 rounded-lg px-3 py-2.5 text-sm focus:border-brand-orange outline-none"
                    />
                  </div>
                  <div className="space-y-1">
                    <label className="text-xs font-medium text-gray-500">Price Unit</label>
                    <select
                      value={serviceForm.price_unit}
                      onChange={e => setServiceForm(p => ({ ...p, price_unit: e.target.value }))}
                      className="w-full bg-gray-50 border border-gray-200 rounded-lg px-3 py-2.5 text-sm focus:border-brand-orange outline-none"
                    >
                      {PRICE_UNITS.map(u => <option key={u.value} value={u.value}>{u.label}</option>)}
                    </select>
                  </div>
                </div>

                <div className="grid grid-cols-2 gap-4">
                  <div className="space-y-1">
                    <label className="text-xs font-medium text-gray-500">Status</label>
                    <select
                      value={serviceForm.status}
                      onChange={e => setServiceForm(p => ({ ...p, status: e.target.value }))}
                      className="w-full bg-gray-50 border border-gray-200 rounded-lg px-3 py-2.5 text-sm focus:border-brand-orange outline-none"
                    >
                      <option value="DRAFT">Draft</option>
                      <option value="ACTIVE">Active</option>
                      <option value="ARCHIVED">Archived</option>
                    </select>
                  </div>
                  <div className="space-y-1 flex items-end">
                    <label className="flex items-center gap-2 cursor-pointer p-2.5">
                      <input
                        type="checkbox"
                        checked={serviceForm.negotiable}
                        onChange={e => setServiceForm(p => ({ ...p, negotiable: e.target.checked }))}
                        className="w-4 h-4 accent-brand-orange"
                      />
                      <span className="text-sm text-brand-brown font-medium">Negotiable</span>
                    </label>
                  </div>
                </div>
                
                <div className="space-y-1">
                  <label className="text-xs font-medium text-gray-500">Service Image</label>
                  <div className="flex items-center gap-4">
                    <div className="flex-1">
                      <label className="flex flex-col items-center justify-center w-full h-32 border-2 border-dashed border-gray-200 rounded-xl hover:border-brand-orange hover:bg-brand-orange/5 transition-all cursor-pointer group">
                        <div className="flex flex-col items-center justify-center pt-5 pb-6">
                          <ImageIcon className="w-8 h-8 text-gray-300 group-hover:text-brand-orange mb-2" />
                          <p className="text-[10px] text-gray-400 font-bold group-hover:text-brand-orange uppercase tracking-wider">Click to upload photo</p>
                        </div>
                        <input 
                          type="file" 
                          className="hidden" 
                          accept="image/*"
                          onChange={(e) => {
                            const file = e.target.files[0];
                            if (file) {
                              setSelectedFile(file);
                              setPreviewUrl(URL.createObjectURL(file));
                            }
                          }}
                        />
                      </label>
                    </div>
                  </div>
                </div>
                
                <div className="pt-4 border-t border-gray-100">
                   <button
                     onClick={handleSubmitService}
                     disabled={saving}
                     className="w-full py-3 bg-brand-brown text-white rounded-xl font-bold text-sm hover:bg-brand-orange transition-all disabled:opacity-50 flex items-center justify-center gap-2"
                   >
                     {saving ? <Loader2 size={16} className="animate-spin" /> : <Save size={16} />}
                     {editingService ? 'Update Service' : 'Create Service'}
                   </button>
                </div>
              </div>
              </div>

              {/* Preview Section */}
              <div className="w-full md:w-[360px] bg-gray-50/50 p-6 flex flex-col">
                 <div className="mb-6">
                    <h4 className="text-sm font-black text-brand-brown uppercase tracking-widest mb-1 flex items-center gap-2">
                       <LayoutGrid size={14} className="text-brand-orange" />
                       Live Preview
                    </h4>
                    <p className="text-[10px] text-gray-400 font-bold uppercase tracking-wider">Marketplace appearance</p>
                 </div>

                 <div className="flex-1 flex items-center justify-center">
                    <div className="w-full max-w-[280px]">
                       <div className="bg-white rounded-2xl border border-gray-200 shadow-xl overflow-hidden pointer-events-none scale-95 origin-center">
                          <div className="h-44 relative bg-gray-100">
                             {previewUrl ? (
                               <img src={previewUrl} className="w-full h-full object-cover" alt="" />
                             ) : (
                               <div className="w-full h-full flex items-center justify-center">
                                 <ImageIcon size={48} className="text-gray-200" />
                               </div>
                             )}
                             <div className="absolute inset-0 bg-gradient-to-t from-black/50 to-transparent" />
                             <div className="absolute bottom-3 left-4">
                               <span className="px-2 py-0.5 bg-brand-orange text-white text-[8px] font-black rounded-md uppercase tracking-wider">PREVIEW</span>
                             </div>
                          </div>
                          <div className="p-5">
                             <h3 className="text-lg font-black text-brand-brown mb-1 leading-tight">{serviceForm.title || serviceForm.service_type || 'My Awesome Service'}</h3>
                             <p className="text-[10px] text-gray-400 mb-4 line-clamp-2 leading-relaxed">
                               {serviceForm.description || 'Provide a compelling description of your service to attract more customers in the marketplace.'}
                             </p>
                             <div className="flex items-baseline gap-2">
                               <span className="text-2xl font-black text-brand-brown flex items-center tracking-tighter">
                                 <IndianRupee size={16} className="text-brand-orange" />
                                 {Number(serviceForm.starting_price || 0).toLocaleString('en-IN')}
                               </span>
                               <span className="text-[9px] font-black text-gray-400 uppercase tracking-widest">{(serviceForm.price_unit || 'fixed').replace('_', ' ')}</span>
                             </div>
                          </div>
                       </div>
                    </div>
                 </div>

                 <div className="mt-6 p-4 bg-white rounded-xl border border-gray-100 shadow-sm">
                    <div className="flex gap-3 items-start">
                       <div className="w-8 h-8 bg-brand-orange/10 rounded-lg flex items-center justify-center shrink-0">
                          <Zap size={16} className="text-brand-orange" />
                       </div>
                       <div>
                          <p className="text-[10px] font-bold text-brand-brown uppercase mb-1">Visibility Tip</p>
                          <p className="text-[10px] text-gray-400 leading-relaxed italic">High-quality photos increase booking probability by up to <span className="text-brand-orange font-bold">45%</span>.</p>
                       </div>
                    </div>
                 </div>
              </div>
            </motion.div>
          </div>
        )}
      </AnimatePresence>
    </div>
  );
}
