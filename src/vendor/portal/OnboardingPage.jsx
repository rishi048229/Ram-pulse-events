import React, { useEffect, useMemo, useRef, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import {
  Loader2, ArrowLeft, ArrowRight, Check, AlertCircle, CheckCircle2, Sparkles, Search, X, Camera,
  UploadCloud, FileText, ShieldCheck, UtensilsCrossed, Building2, Trees, Flower2, Video, Brush,
  Hand, Music, Drum, Flame, ClipboardList, Crown, Gem, Armchair, Footprints, Gift, Store,
} from 'lucide-react';
import api, { apiError } from '../../utils/api';
import { useVendor } from '../VendorContext';
import { CATEGORIES, BUSINESS_TYPES } from '../constants/vendorOptions';
import { Field } from './ListingDetails';

const CATEGORY_ICONS = {
  catering: UtensilsCrossed, 'bulk-food': UtensilsCrossed, venues: Building2, lawns: Trees, decor: Flower2,
  photography: Camera, videography: Video, makeup: Brush, mehndi: Hand, 'dj-sound': Music, bands: Drum,
  pandit: Flame, 'event-managers': ClipboardList, 'premium-planners': Crown, 'jewelry-rental': Gem,
  rentals: Armchair, choreography: Footprints, invitations: Gift,
};

const CITIES = [
  'Mumbai', 'Pune', 'Nagpur', 'Nashik', 'Thane', 'Navi Mumbai', 'Aurangabad', 'Kolhapur', 'Solapur', 'Amravati',
  'New Delhi', 'Noida', 'Gurgaon', 'Faridabad', 'Ghaziabad', 'Bengaluru', 'Mysuru', 'Mangaluru', 'Hubballi',
  'Chennai', 'Coimbatore', 'Madurai', 'Tiruchirappalli', 'Hyderabad', 'Warangal', 'Visakhapatnam', 'Vijayawada',
  'Ahmedabad', 'Surat', 'Vadodara', 'Rajkot', 'Jaipur', 'Jodhpur', 'Udaipur', 'Kota', 'Ajmer', 'Lucknow', 'Kanpur',
  'Agra', 'Varanasi', 'Prayagraj', 'Meerut', 'Kolkata', 'Howrah', 'Siliguri', 'Patna', 'Ranchi', 'Jamshedpur',
  'Bhopal', 'Indore', 'Gwalior', 'Jabalpur', 'Raipur', 'Bhubaneswar', 'Cuttack', 'Chandigarh', 'Ludhiana',
  'Amritsar', 'Jalandhar', 'Dehradun', 'Haridwar', 'Shimla', 'Jammu', 'Srinagar', 'Guwahati', 'Kochi',
  'Thiruvananthapuram', 'Kozhikode', 'Panaji', 'Margao',
];

const STEPS = [
  { id: 'business', title: 'Your business', hint: 'Who you are and what you do' },
  { id: 'location', title: 'Where you work', hint: 'Cities you take bookings in' },
  { id: 'offering', title: 'Prices & details', hint: 'What customers filter on' },
  { id: 'verify', title: 'Get verified', hint: 'Optional now, needed for the badge' },
  { id: 'review', title: 'Review', hint: 'Check and go live' },
];

const DOCS = [
  { key: 'aadhaar', label: 'Aadhaar card', existing: 'aadhaar_url', help: 'Front side, clearly readable' },
  { key: 'pan', label: 'PAN card', existing: 'pan_card_url', help: 'Individual or business PAN' },
  { key: 'businessProof', label: 'Business proof', existing: 'business_proof_url', help: 'GST certificate, Shop Act, FSSAI or trade licence' },
  { key: 'businessPhoto', label: 'Photo of your business', existing: 'business_photo_url', help: 'Shop front, venue, kitchen or team at work' },
];

const MAX_FILE_MB = 10;
const inputCls =
  'w-full h-11 px-3.5 rounded-xl border border-gray-200 bg-white text-sm text-brand-brown placeholder:text-gray-300 ' +
  'focus:outline-none focus:border-brand-orange focus:ring-2 focus:ring-brand-orange/15 transition';

function TextField({ id, label, required, error, hint, children }) {
  return (
    <div>
      <label htmlFor={id} className="block text-xs font-semibold text-gray-600 mb-1.5">
        {label} {required && <span className="text-brand-orange">*</span>}
      </label>
      {children}
      {error ? <p className="mt-1 text-[11px] font-medium text-red-600">{error}</p>
        : hint ? <p className="mt-1 text-[11px] text-gray-400">{hint}</p> : null}
    </div>
  );
}

export default function OnboardingPage() {
  const navigate = useNavigate();
  const { vendor, updateVendorProfile, logout } = useVendor();
  const [step, setStep] = useState(0);
  const [busy, setBusy] = useState(false);
  const [notice, setNotice] = useState(null);
  const [categories, setCategories] = useState([]);
  const [cityQuery, setCityQuery] = useState('');
  const [showErrors, setShowErrors] = useState(false);

  const [form, setForm] = useState({
    name: '', business_name: '', category: '', business_type: '', phone: '', experience: '', description: '',
  });
  const [cities, setCities] = useState([]);
  const [details, setDetails] = useState({});
  const [files, setFiles] = useState({});
  const [selfie, setSelfie] = useState(null);
  const [cameraOn, setCameraOn] = useState(false);
  const videoRef = useRef(null);
  const streamRef = useRef(null);
  const hydrated = useRef(false);

  // Category definitions (fields, prices) come from the server so the form always matches the API.
  useEffect(() => {
    api.get('/catalog/categories')
      .then(({ data }) => setCategories(data.categories || []))
      .catch(() => setCategories(CATEGORIES.map((label) => ({ slug: label, label, sections: [], description: '' }))));
  }, []);

  // Prefill from signup, a previous draft, or the saved profile — once.
  useEffect(() => {
    if (!vendor || hydrated.current) return;
    hydrated.current = true;
    let draft = {};
    try { draft = JSON.parse(sessionStorage.getItem('vendorOnboardingDraft') || '{}'); } catch { /* ignore */ }
    setForm({
      name: vendor.name || draft.name || '',
      business_name: vendor.business_name || draft.businessName || '',
      category: vendor.category || draft.category || '',
      business_type: vendor.business_type || '',
      phone: vendor.phone || draft.phone || '',
      experience: vendor.experience ? String(vendor.experience) : (draft.experience || ''),
      description: vendor.description || '',
    });
    const savedCities = String(vendor.city || draft.city || '').split(',').map((c) => c.trim()).filter(Boolean);
    setCities(savedCities);
    if (vendor.category_details) setDetails(vendor.category_details);
  }, [vendor]);

  useEffect(() => () => streamRef.current?.getTracks().forEach((t) => t.stop()), []);

  const schema = useMemo(
    () => categories.find((c) => c.label === form.category) || null,
    [categories, form.category]
  );
  // Onboarding asks only for what customers need first; the rest lives in Listing & Booking Rules.
  const offeringFields = useMemo(
    () => (schema?.sections || []).flatMap((s) => s.fields).filter((f) => f.required),
    [schema]
  );

  const errors = useMemo(() => {
    const e = {};
    if (form.name.trim().length < 3) e.name = 'Enter your full name.';
    if (form.business_name.trim().length < 2) e.business_name = 'Enter your business name.';
    if (!form.category) e.category = 'Choose what your business does.';
    if (!form.business_type) e.business_type = 'Choose a business type.';
    if (!/^[6-9]\d{9}$/.test(form.phone)) e.phone = 'Enter a 10-digit mobile number.';
    if (form.experience === '' || Number(form.experience) < 0 || Number(form.experience) > 80) e.experience = 'Enter years of experience (0 if new).';
    if (cities.length === 0) e.cities = 'Add at least one city.';
    for (const f of offeringFields) {
      const v = details[f.key];
      if (v === undefined || v === null || v === '' || (Array.isArray(v) && v.length === 0)) e[`d_${f.key}`] = true;
    }
    return e;
  }, [form, cities, details, offeringFields]);

  const stepValid = [
    !['name', 'business_name', 'category', 'business_type', 'phone', 'experience'].some((k) => errors[k]),
    !errors.cities,
    !Object.keys(errors).some((k) => k.startsWith('d_')),
    true,
    true,
  ];

  const set = (key, value) => setForm((f) => ({ ...f, [key]: value }));

  const cityMatches = useMemo(() => {
    const q = cityQuery.trim().toLowerCase();
    return CITIES.filter((c) => !cities.includes(c) && (!q || c.toLowerCase().includes(q))).slice(0, q ? 12 : 10);
  }, [cityQuery, cities]);
  const customCity = cityQuery.trim().length >= 3
    && !CITIES.some((c) => c.toLowerCase() === cityQuery.trim().toLowerCase())
    && !cities.some((c) => c.toLowerCase() === cityQuery.trim().toLowerCase());
  const addCity = (c) => { setCities((list) => [...list, c]); setCityQuery(''); };

  const pickFile = (key, file) => {
    if (!file) return;
    if (file.size > MAX_FILE_MB * 1024 * 1024) {
      setNotice({ type: 'error', text: `${file.name} is larger than ${MAX_FILE_MB} MB. Please choose a smaller file.` });
      return;
    }
    setNotice(null);
    setFiles((f) => ({ ...f, [key]: file }));
  };

  const startCamera = async () => {
    try {
      const stream = await navigator.mediaDevices.getUserMedia({ video: { facingMode: 'user' }, audio: false });
      streamRef.current = stream;
      setCameraOn(true);
      requestAnimationFrame(() => { if (videoRef.current) videoRef.current.srcObject = stream; });
    } catch {
      setNotice({ type: 'error', text: 'Allow camera access in your browser to take a selfie, or skip this for now.' });
    }
  };
  const stopCamera = () => {
    streamRef.current?.getTracks().forEach((t) => t.stop());
    streamRef.current = null;
    setCameraOn(false);
  };
  const takeSelfie = () => {
    const video = videoRef.current;
    if (!video) return;
    const canvas = document.createElement('canvas');
    canvas.width = video.videoWidth;
    canvas.height = video.videoHeight;
    canvas.getContext('2d').drawImage(video, 0, 0);
    canvas.toBlob((blob) => { setSelfie({ blob, url: URL.createObjectURL(blob) }); stopCamera(); }, 'image/jpeg', 0.9);
  };

  /** Save everything. `complete` finishes onboarding; otherwise it is kept as a draft. */
  const save = async (complete) => {
    setBusy(true);
    setNotice(null);
    try {
      const body = new FormData();
      Object.entries(form).forEach(([k, v]) => body.append(k, v));
      body.append('city', cities.join(', '));
      body.append('onboarding_completed', 'false');
      Object.entries(files).forEach(([k, f]) => body.append(k, f));
      if (selfie) body.append('selfie', selfie.blob, 'selfie.jpg');

      // 1) profile + documents as a draft, 2) category details, 3) mark complete.
      let { data } = await api.post('/vendors/complete-onboarding', body);
      if (schema && Object.keys(details).length) {
        await api.put('/vendors/me/listing', { details });
      }
      if (complete) {
        const done = new FormData();
        done.append('onboarding_completed', 'true');
        ({ data } = await api.post('/vendors/complete-onboarding', done));
      }

      setFiles({});
      updateVendorProfile({ ...(data.vendor || {}), category_details: details, onboarding_completed: complete });
      if (complete) {
        sessionStorage.removeItem('vendorOnboardingDraft');
        navigate('/portal/dashboard');
      } else {
        setNotice({ type: 'success', text: 'Saved. You can close this page and continue later.' });
      }
    } catch (err) {
      setNotice({ type: 'error', text: apiError(err, 'Could not save. Please try again.') });
      window.scrollTo({ top: 0, behavior: 'smooth' });
    } finally {
      setBusy(false);
    }
  };

  const next = () => {
    if (!stepValid[step]) { setShowErrors(true); return; }
    setShowErrors(false);
    setNotice(null);
    setStep((s) => Math.min(s + 1, STEPS.length - 1));
    window.scrollTo({ top: 0 });
  };
  const back = () => { setShowErrors(false); setNotice(null); setStep((s) => Math.max(s - 1, 0)); };
  const err = (key) => (showErrors ? errors[key] : undefined);

  const docsReady = DOCS.filter((d) => files[d.key] || vendor?.[d.existing]).length + (selfie || vendor?.selfie_url ? 1 : 0);

  return (
    <div className="min-h-screen bg-[#FFF8F3]">
      <header className="bg-white border-b border-gray-100">
        <div className="max-w-3xl mx-auto px-4 h-14 flex items-center justify-between">
          <div className="flex items-center gap-2.5">
            <div className="w-8 h-8 bg-gradient-to-br from-brand-orange to-brand-yellow rounded-lg flex items-center justify-center">
              <Sparkles className="w-4 h-4 text-white" />
            </div>
            <span className="text-sm font-bold text-brand-brown">Infiesta for Vendors</span>
          </div>
          <button type="button" onClick={() => { logout(); navigate('/'); }} className="text-xs font-semibold text-gray-400 hover:text-brand-brown">
            Sign out
          </button>
        </div>
      </header>

      <main className="max-w-3xl mx-auto px-4 py-6 pb-32">
        {/* Progress */}
        <ol className="flex items-center gap-1.5 mb-6" aria-label="Setup progress">
          {STEPS.map((s, i) => (
            <li key={s.id} className="flex-1">
              <div className={`h-1.5 rounded-full ${i <= step ? 'bg-brand-orange' : 'bg-brand-orange/15'}`} />
              <span className={`hidden sm:block mt-1.5 text-[11px] font-semibold ${i === step ? 'text-brand-brown' : 'text-gray-400'}`}>
                {s.title}
              </span>
            </li>
          ))}
        </ol>

        <div className="mb-5">
          <p className="text-xs font-bold text-brand-orange">Step {step + 1} of {STEPS.length}</p>
          <h1 className="text-2xl font-bold text-brand-brown mt-0.5">{STEPS[step].title}</h1>
          <p className="text-sm text-gray-500 mt-1">{STEPS[step].hint}</p>
        </div>

        {notice && (
          <div role="status" className={`mb-4 flex items-start gap-2 px-4 py-3 rounded-xl text-sm font-medium ${
            notice.type === 'error' ? 'bg-red-50 text-red-700' : 'bg-emerald-50 text-emerald-700'
          }`}>
            {notice.type === 'error' ? <AlertCircle size={16} className="mt-0.5 shrink-0" /> : <CheckCircle2 size={16} className="mt-0.5 shrink-0" />}
            {notice.text}
          </div>
        )}

        <div className="bg-white rounded-2xl border border-gray-100 p-5 sm:p-6 space-y-5">
          {step === 0 && (
            <>
              <fieldset>
                <legend className="text-xs font-semibold text-gray-600 mb-2">
                  What does your business do? <span className="text-brand-orange">*</span>
                </legend>
                <div className="grid grid-cols-2 sm:grid-cols-3 gap-2">
                  {categories.map((c) => {
                    const Icon = CATEGORY_ICONS[c.slug] || Store;
                    const on = form.category === c.label;
                    return (
                      <button
                        key={c.slug} type="button" aria-pressed={on}
                        onClick={() => { set('category', c.label); if (!on) setDetails({}); }}
                        className={`flex items-center gap-2 p-3 rounded-xl border-2 text-left transition ${
                          on ? 'border-brand-orange bg-brand-orange/5' : 'border-gray-100 hover:border-gray-200'
                        }`}
                      >
                        <Icon size={18} className={on ? 'text-brand-orange' : 'text-gray-400'} />
                        <span className="text-xs font-semibold text-brand-brown leading-tight">{c.label}</span>
                      </button>
                    );
                  })}
                </div>
                {err('category') && <p className="mt-1.5 text-[11px] font-medium text-red-600">{errors.category}</p>}
              </fieldset>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <TextField id="ob-biz" label="Business name" required error={err('business_name')}>
                  <input id="ob-biz" className={inputCls} value={form.business_name} placeholder="e.g. Royal Caterers"
                    onChange={(e) => set('business_name', e.target.value.slice(0, 120))} />
                </TextField>
                <TextField id="ob-name" label="Your full name" required error={err('name')}>
                  <input id="ob-name" className={inputCls} value={form.name} placeholder="e.g. Rajesh Sharma" autoComplete="name"
                    onChange={(e) => set('name', e.target.value.slice(0, 80))} />
                </TextField>
                <TextField id="ob-phone" label="Mobile number" required error={err('phone')} hint="Customers reach you here after you unlock their lead.">
                  <div className="relative">
                    <span className="absolute left-3.5 top-1/2 -translate-y-1/2 text-sm text-gray-400">+91</span>
                    <input id="ob-phone" className={`${inputCls} pl-12`} inputMode="numeric" autoComplete="tel-national" value={form.phone}
                      onChange={(e) => set('phone', e.target.value.replace(/\D/g, '').slice(0, 10))} />
                  </div>
                </TextField>
                <TextField id="ob-type" label="Business type" required error={err('business_type')}>
                  <select id="ob-type" className={inputCls} value={form.business_type} onChange={(e) => set('business_type', e.target.value)}>
                    <option value="">Select…</option>
                    {BUSINESS_TYPES.map((t) => <option key={t} value={t}>{t}</option>)}
                  </select>
                </TextField>
                <TextField id="ob-exp" label="Years in business" required error={err('experience')}>
                  <input id="ob-exp" className={inputCls} inputMode="numeric" value={form.experience} placeholder="e.g. 5"
                    onChange={(e) => set('experience', e.target.value.replace(/\D/g, '').slice(0, 2))} />
                </TextField>
              </div>
              <TextField id="ob-desc" label="About your business" hint={`${form.description.length}/600 · A few lines customers will read on your profile.`}>
                <textarea id="ob-desc" rows={3} value={form.description}
                  onChange={(e) => set('description', e.target.value.slice(0, 600))}
                  placeholder="What you are known for, the kind of events you do, what makes you different."
                  className="w-full px-3.5 py-2.5 rounded-xl border border-gray-200 text-sm text-brand-brown placeholder:text-gray-300 focus:outline-none focus:border-brand-orange focus:ring-2 focus:ring-brand-orange/15" />
              </TextField>
            </>
          )}

          {step === 1 && (
            <>
              {cities.length > 0 && (
                <div className="flex flex-wrap gap-2">
                  {cities.map((c) => (
                    <span key={c} className="inline-flex items-center gap-1.5 pl-3 pr-1.5 h-8 rounded-full bg-brand-orange text-white text-xs font-semibold">
                      {c}
                      <button type="button" aria-label={`Remove ${c}`} onClick={() => setCities((l) => l.filter((x) => x !== c))}
                        className="w-5 h-5 rounded-full bg-white/20 flex items-center justify-center hover:bg-white/30">
                        <X size={12} />
                      </button>
                    </span>
                  ))}
                </div>
              )}
              <TextField id="ob-city" label="Add the cities you take bookings in" required error={err('cities')}
                hint="The first city is shown as your base. Add every city you are willing to travel to.">
                <div className="relative">
                  <Search size={16} className="absolute left-3.5 top-1/2 -translate-y-1/2 text-gray-400" />
                  <input id="ob-city" className={`${inputCls} pl-10`} value={cityQuery} placeholder="Search a city or town"
                    onChange={(e) => setCityQuery(e.target.value.replace(/[^a-zA-Z\s.-]/g, '').slice(0, 40))}
                    onKeyDown={(e) => {
                      if (e.key !== 'Enter') return;
                      e.preventDefault();
                      if (cityMatches[0] && cityQuery.trim()) addCity(cityMatches[0]);
                      else if (customCity) addCity(cityQuery.trim());
                    }} />
                </div>
              </TextField>
              <div className="flex flex-wrap gap-2">
                {customCity && (
                  <button type="button" onClick={() => addCity(cityQuery.trim().replace(/\b\w/g, (m) => m.toUpperCase()))}
                    className="h-8 px-3 rounded-full border border-dashed border-brand-orange text-brand-orange text-xs font-semibold">
                    + Add “{cityQuery.trim()}”
                  </button>
                )}
                {cityMatches.map((c) => (
                  <button key={c} type="button" onClick={() => addCity(c)}
                    className="h-8 px-3 rounded-full border border-gray-200 text-gray-600 text-xs font-semibold hover:border-brand-orange hover:text-brand-orange">
                    {c}
                  </button>
                ))}
              </div>
            </>
          )}

          {step === 2 && (
            <>
              <p className="text-sm text-gray-600 bg-brand-orange/5 border border-brand-orange/15 rounded-xl px-4 py-3">
                Customers filter {form.category.toLowerCase()} by these details. Vendors who show their prices get
                noticeably more enquiries. You can add packages, policies and more later.
              </p>
              {offeringFields.length === 0 ? (
                <p className="text-sm text-gray-500">Nothing needed here for your category. Continue to the next step.</p>
              ) : (
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  {offeringFields.map((f) => (
                    <div key={f.key} className={`${['multiselect', 'text'].includes(f.type) ? 'sm:col-span-2' : ''} ${showErrors && errors[`d_${f.key}`] ? 'rounded-xl ring-2 ring-red-200 p-2 -m-2' : ''}`}>
                      <Field field={f} value={details[f.key]} onChange={(v) => setDetails((d) => ({ ...d, [f.key]: v }))} />
                    </div>
                  ))}
                </div>
              )}
              {showErrors && !stepValid[2] && (
                <p className="text-[11px] font-medium text-red-600">Please fill the highlighted fields.</p>
              )}
            </>
          )}

          {step === 3 && (
            <>
              <div className="flex items-start gap-3 bg-emerald-50 rounded-xl px-4 py-3">
                <ShieldCheck size={18} className="text-emerald-600 mt-0.5 shrink-0" />
                <p className="text-sm text-emerald-800">
                  Verified vendors get a badge and rank higher in search. Your documents are seen only by our
                  verification team and are never shown to customers. You can skip this and upload later from your profile.
                </p>
              </div>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                {DOCS.map((d) => {
                  const file = files[d.key];
                  const already = !!vendor?.[d.existing];
                  return (
                    <label key={d.key} htmlFor={`doc-${d.key}`}
                      className={`flex items-center gap-3 p-3.5 rounded-xl border-2 border-dashed cursor-pointer transition ${
                        file || already ? 'border-emerald-300 bg-emerald-50/50' : 'border-gray-200 hover:border-brand-orange/50'
                      }`}>
                      <div className={`w-10 h-10 rounded-xl flex items-center justify-center shrink-0 ${file || already ? 'bg-emerald-100 text-emerald-700' : 'bg-gray-100 text-gray-400'}`}>
                        {file || already ? <Check size={18} /> : file?.type === 'application/pdf' ? <FileText size={18} /> : <UploadCloud size={18} />}
                      </div>
                      <div className="min-w-0">
                        <p className="text-xs font-bold text-brand-brown">{d.label}</p>
                        <p className="text-[11px] text-gray-500 truncate">
                          {file ? file.name : already ? 'Uploaded — tap to replace' : d.help}
                        </p>
                      </div>
                      <input id={`doc-${d.key}`} type="file" className="sr-only" accept="image/jpeg,image/png,image/webp,application/pdf"
                        onChange={(e) => pickFile(d.key, e.target.files?.[0])} />
                    </label>
                  );
                })}
              </div>

              <div className="rounded-xl border border-gray-100 p-4">
                <p className="text-xs font-bold text-brand-brown">Live selfie</p>
                <p className="text-[11px] text-gray-500 mb-3">Confirms the person on the ID is the one running this account.</p>
                {cameraOn ? (
                  <div className="space-y-3">
                    <video ref={videoRef} autoPlay playsInline muted className="w-full max-w-xs aspect-square object-cover rounded-xl bg-black -scale-x-100" />
                    <div className="flex gap-2">
                      <button type="button" onClick={takeSelfie} className="h-10 px-4 rounded-lg bg-brand-orange text-white text-sm font-semibold">Take photo</button>
                      <button type="button" onClick={stopCamera} className="h-10 px-4 rounded-lg border border-gray-200 text-sm font-semibold text-gray-600">Cancel</button>
                    </div>
                  </div>
                ) : selfie ? (
                  <div className="flex items-center gap-3">
                    <img src={selfie.url} alt="Your selfie" className="w-20 h-20 rounded-xl object-cover" />
                    <button type="button" onClick={() => { setSelfie(null); startCamera(); }} className="h-9 px-3 rounded-lg border border-gray-200 text-xs font-semibold text-gray-600">Retake</button>
                  </div>
                ) : (
                  <button type="button" onClick={startCamera} className="inline-flex items-center gap-2 h-10 px-4 rounded-lg border border-brand-orange text-brand-orange text-sm font-semibold">
                    <Camera size={16} /> {vendor?.selfie_url ? 'Retake selfie' : 'Open camera'}
                  </button>
                )}
              </div>
            </>
          )}

          {step === 4 && (
            <>
              <dl className="divide-y divide-gray-100 text-sm">
                {[
                  ['Business', form.business_name],
                  ['Category', form.category],
                  ['Owner', form.name],
                  ['Mobile', `+91 ${form.phone}`],
                  ['Type', form.business_type],
                  ['Experience', `${form.experience || 0} years`],
                  ['Cities', cities.join(', ')],
                  ...offeringFields.slice(0, 6).map((f) => {
                    const v = details[f.key];
                    return [f.label, Array.isArray(v) ? v.join(', ') : f.type === 'money' ? `₹${Number(v || 0).toLocaleString('en-IN')}` : String(v ?? '')];
                  }),
                  ['Verification', docsReady > 0 ? `${docsReady} of 5 documents added` : 'Skipped for now'],
                ].map(([k, v]) => (
                  <div key={k} className="flex justify-between gap-4 py-2.5">
                    <dt className="text-gray-500 shrink-0">{k}</dt>
                    <dd className="font-semibold text-brand-brown text-right break-words min-w-0">{v || '—'}</dd>
                  </div>
                ))}
              </dl>
              <div className="rounded-xl bg-brand-orange/5 border border-brand-orange/15 px-4 py-3">
                <p className="text-sm font-bold text-brand-brown">What happens next</p>
                <ul className="mt-1.5 space-y-1 text-xs text-gray-600 list-disc pl-4">
                  <li>Your listing goes live and you start on a free 180-day Growth plan with 30 lead unlocks a month.</li>
                  <li>Add 10 or more photos and your packages. Listings with photos get the most enquiries.</li>
                  {docsReady > 0
                    ? <li>We review your documents, usually within 2 working days, and email you the result.</li>
                    : <li>Upload your documents from Profile any time to get the Verified badge.</li>}
                </ul>
              </div>
            </>
          )}
        </div>
      </main>

      <footer className="fixed bottom-0 inset-x-0 bg-white/95 backdrop-blur border-t border-gray-100">
        <div className="max-w-3xl mx-auto px-4 py-3 flex items-center justify-between gap-2">
          <button type="button" onClick={back} disabled={step === 0 || busy}
            className="inline-flex items-center gap-1.5 h-11 px-3 rounded-xl text-sm font-semibold text-gray-500 disabled:opacity-30">
            <ArrowLeft size={16} /> Back
          </button>
          <div className="flex items-center gap-2">
            {step > 0 && step < 4 && (
              <button type="button" onClick={() => save(false)} disabled={busy || !stepValid[0]}
                className="h-11 px-4 rounded-xl border border-gray-200 text-sm font-semibold text-gray-600 disabled:opacity-50">
                Save draft
              </button>
            )}
            {step < 4 ? (
              <button type="button" onClick={next} disabled={busy}
                className="inline-flex items-center gap-1.5 h-11 px-5 rounded-xl bg-brand-orange text-white text-sm font-bold disabled:opacity-60">
                {step === 3 && docsReady === 0 ? 'Skip for now' : 'Continue'} <ArrowRight size={16} />
              </button>
            ) : (
              <button type="button" onClick={() => save(true)} disabled={busy || !stepValid.every(Boolean)}
                className="inline-flex items-center gap-2 h-11 px-6 rounded-xl bg-brand-orange text-white text-sm font-bold disabled:opacity-60">
                {busy ? <Loader2 size={16} className="animate-spin" /> : <Check size={16} />} Go live
              </button>
            )}
          </div>
        </div>
      </footer>
    </div>
  );
}
