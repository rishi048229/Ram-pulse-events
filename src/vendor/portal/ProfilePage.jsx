import React, { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import {
  Loader2, Save, Eye, Camera, ImagePlus, Trash2, ShieldCheck, ShieldAlert, Check, Circle, Star, X, Plus,
  Instagram, Facebook, Youtube, Globe, UploadCloud, FileText, ExternalLink, AlertCircle, CheckCircle2,
  Building2, MapPin, Images, MessageSquare, Flag, Play, Zap, ChevronRight, Clock,
} from 'lucide-react';
import api, { apiError } from '../../utils/api';
import { useVendor } from '../VendorContext';
import { CATEGORIES, BUSINESS_TYPES } from '../constants/vendorOptions';
import { formatRupees } from '../../utils/formatCurrency';
import { PreviewProfileModal } from './profile/modals/PreviewProfileModal';

const TABS = [
  { id: 'business', label: 'Business', icon: Building2 },
  { id: 'areas', label: 'Service areas', icon: MapPin },
  { id: 'gallery', label: 'Photos & videos', icon: Images },
  { id: 'verification', label: 'Verification', icon: ShieldCheck },
  { id: 'reviews', label: 'Reviews', icon: MessageSquare },
];

const EVENT_TYPES = [
  'Wedding', 'Reception', 'Engagement', 'Sangeet', 'Mehndi', 'Haldi', 'Birthday', 'Anniversary',
  'Baby Shower', 'Corporate Event', 'House Warming', 'Puja / Religious', 'Kitty Party',
];

const SOCIALS = [
  { key: 'instagram', label: 'Instagram', icon: Instagram, placeholder: 'https://instagram.com/yourbusiness' },
  { key: 'facebook', label: 'Facebook', icon: Facebook, placeholder: 'https://facebook.com/yourbusiness' },
  { key: 'youtube', label: 'YouTube', icon: Youtube, placeholder: 'https://youtube.com/@yourbusiness' },
  { key: 'website', label: 'Website', icon: Globe, placeholder: 'https://yourbusiness.in' },
];

const DOCS = [
  { field: 'aadhaar_url', type: 'id_proof', label: 'Aadhaar card', help: 'Front side, all four corners visible' },
  { field: 'pan_card_url', type: 'id_proof', label: 'PAN card', help: 'Individual or business PAN' },
  { field: 'business_proof_url', type: 'business_license', label: 'Business proof', help: 'GST certificate, Shop Act, FSSAI or trade licence' },
  { field: 'itr_url', type: 'other', label: 'Income tax return (optional)', help: 'Latest assessment year' },
];

const MAX_MB = { image: 10, video: 60 };
const inputCls =
  'w-full h-10 px-3 rounded-lg border border-gray-200 bg-white text-sm text-brand-brown placeholder:text-gray-300 ' +
  'focus:outline-none focus:border-brand-orange focus:ring-2 focus:ring-brand-orange/15 transition disabled:bg-gray-50 disabled:text-gray-400';

const toForm = (v) => ({
  business_name: v?.business_name || '',
  phone: String(v?.phone || '').replace(/\D/g, '').slice(-10),
  city: v?.city || '',
  category: v?.category || '',
  business_type: v?.business_type || '',
  experience: v?.experience ?? '',
  description: v?.description || '',
  aadhaar_number: v?.aadhaar_number || '',
  pan_number: v?.pan_number || '',
  service_radius: v?.service_radius ?? 50,
  service_areas: Array.isArray(v?.service_areas) ? v.service_areas : [],
  event_types_covered: Array.isArray(v?.event_types_covered) ? v.event_types_covered : [],
  social_links: {
    instagram: v?.social_links?.instagram || '', facebook: v?.social_links?.facebook || '',
    youtube: v?.social_links?.youtube || '', website: v?.social_links?.website || '',
  },
});

function Section({ title, help, children, action }) {
  return (
    <section className="bg-white rounded-2xl border border-gray-100 p-4 sm:p-5">
      <div className="flex items-start justify-between gap-3 mb-4">
        <div>
          <h2 className="text-sm font-bold text-brand-brown">{title}</h2>
          {help && <p className="text-xs text-gray-500 mt-0.5">{help}</p>}
        </div>
        {action}
      </div>
      {children}
    </section>
  );
}

function Labeled({ id, label, required, error, hint, children, className = '' }) {
  return (
    <div className={className}>
      <label htmlFor={id} className="block text-xs font-semibold text-gray-600 mb-1.5">
        {label} {required && <span className="text-brand-orange">*</span>}
      </label>
      {children}
      {error ? <p className="mt-1 text-[11px] font-medium text-red-600">{error}</p>
        : hint ? <p className="mt-1 text-[11px] text-gray-400">{hint}</p> : null}
    </div>
  );
}

const Stars = ({ value, size = 14 }) => (
  <span className="inline-flex" aria-label={`${value} out of 5`}>
    {[1, 2, 3, 4, 5].map((n) => (
      <Star key={n} size={size} className={n <= Math.round(value) ? 'text-brand-yellow fill-brand-yellow' : 'text-gray-200 fill-gray-200'} />
    ))}
  </span>
);

// ------------------------------------------------------------------ gallery tab
function GalleryTab({ media, setMedia, limits, onNotice }) {
  const inputRef = useRef(null);
  const [queue, setQueue] = useState(null); // { done, total }
  const [deleting, setDeleting] = useState(null);

  const photos = media.filter((m) => m.media_type !== 'video');
  const videos = media.filter((m) => m.media_type === 'video');

  const upload = async (fileList) => {
    const files = Array.from(fileList || []);
    if (!files.length) return;
    setQueue({ done: 0, total: files.length });
    let failed = null;
    for (let i = 0; i < files.length; i++) {
      const file = files[i];
      const kind = file.type.startsWith('video/') ? 'video' : 'image';
      if (file.size > MAX_MB[kind] * 1024 * 1024) {
        failed = `${file.name} is larger than ${MAX_MB[kind]} MB.`;
        break;
      }
      const body = new FormData();
      body.append('file', file);
      body.append('media_type', kind);
      try {
        const { data } = await api.post('/vendors/me/media', body);
        setMedia((list) => [data.media, ...list]);
        setQueue({ done: i + 1, total: files.length });
      } catch (err) {
        failed = apiError(err, `Could not upload ${file.name}.`);
        break;
      }
    }
    setQueue(null);
    if (inputRef.current) inputRef.current.value = '';
    onNotice(failed ? { type: 'error', text: failed } : { type: 'success', text: `${files.length} file${files.length > 1 ? 's' : ''} added to your gallery.` });
  };

  const remove = async (id) => {
    setDeleting(id);
    try {
      await api.delete(`/vendors/me/media/${id}`);
      setMedia((list) => list.filter((m) => m.id !== id));
    } catch (err) {
      onNotice({ type: 'error', text: apiError(err, 'Could not delete this item.') });
    } finally {
      setDeleting(null);
    }
  };

  return (
    <Section
      title="Photos & videos"
      help="Customers decide on photos first. Show finished setups, food, real events — not stock images."
      action={(
        <button type="button" onClick={() => inputRef.current?.click()} disabled={!!queue}
          className="inline-flex items-center gap-1.5 h-9 px-3.5 rounded-lg bg-brand-orange text-white text-xs font-bold disabled:opacity-60 shrink-0">
          {queue ? <Loader2 size={14} className="animate-spin" /> : <ImagePlus size={14} />}
          {queue ? `Uploading ${queue.done + 1} of ${queue.total}` : 'Add'}
        </button>
      )}
    >
      <input ref={inputRef} type="file" multiple className="sr-only" aria-label="Add photos or videos"
        accept="image/jpeg,image/png,image/webp,video/mp4,video/quicktime,video/webm"
        onChange={(e) => upload(e.target.files)} />

      <div className="flex flex-wrap gap-x-5 gap-y-1 text-xs text-gray-500 mb-4">
        <span><b className="text-brand-brown">{photos.length}</b>{limits ? ` of ${limits.photos}` : ''} photos</span>
        <span><b className="text-brand-brown">{videos.length}</b>{limits ? ` of ${limits.videos}` : ''} videos</span>
        {limits && (photos.length >= limits.photos || videos.length >= limits.videos) && (
          <Link to="/portal/plans" className="font-semibold text-brand-orange">Upgrade for more</Link>
        )}
        {photos.length < 10 && <span className="text-amber-700 font-semibold">Add {10 - photos.length} more to reach the recommended 10</span>}
      </div>

      {media.length === 0 ? (
        <button type="button" onClick={() => inputRef.current?.click()}
          className="w-full rounded-xl border-2 border-dashed border-gray-200 hover:border-brand-orange/50 py-12 flex flex-col items-center gap-2 text-gray-400 transition">
          <UploadCloud size={28} />
          <span className="text-sm font-semibold text-brand-brown">Upload your first photos</span>
          <span className="text-xs">JPG, PNG or WebP up to 10 MB · MP4 up to 60 MB</span>
        </button>
      ) : (
        <ul className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 gap-2.5">
          {media.map((m) => (
            <li key={m.id} className="relative group aspect-square rounded-xl overflow-hidden bg-gray-100">
              {m.media_type === 'video' ? (
                <>
                  <video src={m.cloudinary_url} className="w-full h-full object-cover" preload="metadata" muted />
                  <span className="absolute inset-0 flex items-center justify-center pointer-events-none">
                    <span className="w-9 h-9 rounded-full bg-black/50 text-white flex items-center justify-center"><Play size={16} /></span>
                  </span>
                </>
              ) : (
                <img src={m.cloudinary_url} alt="Portfolio" loading="lazy" className="w-full h-full object-cover" />
              )}
              <button type="button" onClick={() => remove(m.id)} disabled={deleting === m.id} aria-label="Delete"
                className="absolute top-1.5 right-1.5 w-8 h-8 rounded-lg bg-white/90 text-red-600 flex items-center justify-center shadow opacity-100 sm:opacity-0 sm:group-hover:opacity-100 focus:opacity-100 transition">
                {deleting === m.id ? <Loader2 size={14} className="animate-spin" /> : <Trash2 size={14} />}
              </button>
            </li>
          ))}
        </ul>
      )}
    </Section>
  );
}

// ------------------------------------------------------------------ reviews tab
function ReviewsTab({ vendor, onNotice }) {
  const [reviews, setReviews] = useState(null);
  const [editing, setEditing] = useState(null); // { id, mode: 'reply' | 'report', text }
  const [busy, setBusy] = useState(false);

  useEffect(() => {
    api.get('/vendors/me/reviews').then(({ data }) => setReviews(data.reviews || []))
      .catch((err) => { setReviews([]); onNotice({ type: 'error', text: apiError(err, 'Could not load reviews.') }); });
  }, [onNotice]);

  const submit = async () => {
    setBusy(true);
    try {
      if (editing.mode === 'reply') {
        const { data } = await api.patch(`/vendors/me/reviews/${editing.id}/reply`, { reply: editing.text.trim() });
        setReviews((list) => list.map((r) => (r.id === editing.id ? { ...r, vendor_reply: data.review.vendor_reply } : r)));
      } else {
        await api.post(`/reviews/${editing.id}/report`, { reason: editing.text.trim() });
        setReviews((list) => list.map((r) => (r.id === editing.id ? { ...r, reported_at: new Date().toISOString() } : r)));
        onNotice({ type: 'success', text: 'Reported. Our team will check this review; it stays visible until then.' });
      }
      setEditing(null);
    } catch (err) {
      onNotice({ type: 'error', text: apiError(err, 'Could not save.') });
    } finally {
      setBusy(false);
    }
  };

  if (reviews === null) return <div className="flex justify-center py-16"><Loader2 className="animate-spin text-brand-orange" size={24} /></div>;

  const published = reviews.filter((r) => r.status === 'published');
  const rating = Number(vendor?.rating) || 0;
  const counts = [5, 4, 3, 2, 1].map((n) => [n, published.filter((r) => r.rating === n).length]);

  return (
    <div className="space-y-4">
      <Section title="Your rating" help="Only customers who completed a booking with you on Infiesta can leave a review.">
        <div className="flex flex-wrap items-center gap-6">
          <div className="text-center">
            <p className="text-4xl font-bold text-brand-brown leading-none">{published.length ? rating.toFixed(1) : '–'}</p>
            <div className="mt-1.5"><Stars value={rating} /></div>
            <p className="text-[11px] text-gray-500 mt-1">{published.length} review{published.length === 1 ? '' : 's'}</p>
          </div>
          <ul className="flex-1 min-w-[180px] space-y-1.5">
            {counts.map(([n, c]) => (
              <li key={n} className="flex items-center gap-2 text-[11px] text-gray-500">
                <span className="w-3">{n}</span>
                <span className="flex-1 h-1.5 bg-gray-100 rounded-full overflow-hidden">
                  <span className="block h-full bg-brand-yellow rounded-full" style={{ width: `${published.length ? (c / published.length) * 100 : 0}%` }} />
                </span>
                <span className="w-5 text-right">{c}</span>
              </li>
            ))}
          </ul>
        </div>
      </Section>

      {reviews.length === 0 ? (
        <div className="bg-white rounded-2xl border border-gray-100 p-10 text-center">
          <Star size={26} className="mx-auto text-gray-300" />
          <p className="text-sm font-semibold text-brand-brown mt-3">No reviews yet</p>
          <p className="text-xs text-gray-500 mt-1 max-w-sm mx-auto">
            After an event, mark the booking as completed. The customer is then invited to rate you.
          </p>
        </div>
      ) : reviews.map((r) => (
        <article key={r.id} className="bg-white rounded-2xl border border-gray-100 p-4 sm:p-5 space-y-3">
          <div className="flex flex-wrap items-start justify-between gap-2">
            <div>
              <p className="text-sm font-bold text-brand-brown">{r.customer_name}</p>
              <p className="text-[11px] text-gray-500">
                {r.event_type} · {new Date(r.created_at).toLocaleDateString('en-IN', { day: 'numeric', month: 'short', year: 'numeric' })}
              </p>
            </div>
            <div className="flex items-center gap-2">
              {r.status === 'under_review' && (
                <span className="px-2 py-0.5 rounded-full text-[10px] font-bold bg-amber-50 text-amber-700">Being checked · not public yet</span>
              )}
              <Stars value={r.rating} />
            </div>
          </div>
          {r.comment && <p className="text-sm text-gray-700 leading-relaxed">{r.comment}</p>}
          {(r.rating_quality || r.rating_value || r.rating_punctuality || r.rating_professionalism) && (
            <p className="text-[11px] text-gray-500 flex flex-wrap gap-x-4 gap-y-1">
              {[['Quality', r.rating_quality], ['Value', r.rating_value], ['On time', r.rating_punctuality], ['Professional', r.rating_professionalism]]
                .filter(([, v]) => v).map(([k, v]) => <span key={k}>{k} <b className="text-brand-brown">{v}/5</b></span>)}
            </p>
          )}
          {r.vendor_reply && editing?.id !== r.id && (
            <div className="rounded-xl bg-gray-50 px-3.5 py-2.5">
              <p className="text-[11px] font-bold text-brand-brown mb-0.5">Your reply</p>
              <p className="text-xs text-gray-600 leading-relaxed">{r.vendor_reply}</p>
            </div>
          )}
          {editing?.id === r.id ? (
            <div className="space-y-2">
              <label htmlFor={`rv-${r.id}`} className="block text-xs font-semibold text-gray-600">
                {editing.mode === 'reply' ? 'Your public reply' : 'Why should we check this review? (stays public until we decide)'}
              </label>
              <textarea id={`rv-${r.id}`} rows={3} maxLength={editing.mode === 'reply' ? 1000 : 500} value={editing.text}
                onChange={(e) => setEditing({ ...editing, text: e.target.value })}
                className="w-full rounded-lg border border-gray-200 px-3 py-2 text-sm focus:outline-none focus:border-brand-orange" />
              <div className="flex justify-end gap-2">
                <button type="button" onClick={() => setEditing(null)} className="h-8 px-3 rounded-lg text-xs font-semibold text-gray-500">Cancel</button>
                <button type="button" onClick={submit} disabled={busy || editing.text.trim().length < (editing.mode === 'reply' ? 2 : 10)}
                  className="h-8 px-3.5 rounded-lg bg-brand-brown text-white text-xs font-bold inline-flex items-center gap-1.5 disabled:opacity-50">
                  {busy && <Loader2 size={12} className="animate-spin" />} {editing.mode === 'reply' ? 'Post reply' : 'Send report'}
                </button>
              </div>
            </div>
          ) : (
            <div className="flex flex-wrap items-center gap-3 text-xs font-semibold">
              <button type="button" onClick={() => setEditing({ id: r.id, mode: 'reply', text: r.vendor_reply || '' })} className="text-brand-orange">
                {r.vendor_reply ? 'Edit reply' : 'Reply'}
              </button>
              {r.reported_at
                ? <span className="text-gray-400 font-medium">Reported — under review</span>
                : (
                  <button type="button" onClick={() => setEditing({ id: r.id, mode: 'report', text: '' })} className="inline-flex items-center gap-1 text-gray-400 hover:text-red-600">
                    <Flag size={12} /> Report
                  </button>
                )}
            </div>
          )}
        </article>
      ))}
    </div>
  );
}

// ------------------------------------------------------------------ page
export default function ProfilePage() {
  const { vendor, updateVendorProfile, leaderboard } = useVendor();
  const [params, setParams] = useSearchParams();
  const tab = TABS.some((t) => t.id === params.get('tab')) ? params.get('tab') : 'business';

  const [form, setForm] = useState(() => toForm(vendor));
  const [saved, setSaved] = useState(() => JSON.stringify(toForm(vendor)));
  const [errors, setErrors] = useState({});
  const [saving, setSaving] = useState(false);
  const [notice, setNoticeState] = useState(null);
  const [media, setMedia] = useState([]);
  const [limits, setLimits] = useState(null);
  const [uploading, setUploading] = useState('');
  const [areaInput, setAreaInput] = useState('');
  const [showAadhaar, setShowAadhaar] = useState(false);
  const [preview, setPreview] = useState(false);
  const logoRef = useRef(null);
  const tabsRef = useRef(null);
  const coverRef = useRef(null);
  const hydratedFor = useRef(null);

  const setNotice = useCallback((n) => {
    setNoticeState(n);
    if (n) window.scrollTo({ top: 0, behavior: 'smooth' });
  }, []);

  // Load the form once the vendor record is available (it can arrive after first render).
  useEffect(() => {
    const id = vendor?.vendorProfileId || vendor?.id;
    if (!id || hydratedFor.current === id) return;
    hydratedFor.current = id;
    const next = toForm(vendor);
    setForm(next);
    setSaved(JSON.stringify(next));
  }, [vendor]);

  useEffect(() => {
    api.get('/vendors/me/media').then(({ data }) => setMedia(data.media || [])).catch(() => {});
    api.get('/plans/me').then(({ data }) => setLimits(data.entitlements.features)).catch(() => {});
  }, []);

  // Keep the active tab visible when the tab strip scrolls (phones).
  useEffect(() => {
    tabsRef.current?.querySelector('[aria-selected="true"]')?.scrollIntoView({ block: 'nearest', inline: 'center' });
  }, [tab]);

  const dirty = JSON.stringify(form) !== saved;
  useEffect(() => {
    if (!dirty) return undefined;
    const warn = (e) => { e.preventDefault(); e.returnValue = ''; };
    window.addEventListener('beforeunload', warn);
    return () => window.removeEventListener('beforeunload', warn);
  }, [dirty]);

  const set = (key, value) => {
    setForm((f) => ({ ...f, [key]: value }));
    if (errors[key]) setErrors((e) => ({ ...e, [key]: undefined }));
  };
  const setTab = (id) => setParams(id === 'business' ? {} : { tab: id }, { replace: true });

  const validate = () => {
    const e = {};
    if (form.business_name.trim().length < 2) e.business_name = 'Enter your business name.';
    if (!/^[6-9]\d{9}$/.test(form.phone)) e.phone = 'Enter a 10-digit mobile number.';
    if (!form.city.trim()) e.city = 'Enter the city you are based in.';
    if (form.description.trim() && form.description.trim().length < 40) e.description = 'Write at least a couple of sentences (40+ characters).';
    if (form.pan_number && !/^[A-Z]{5}[0-9]{4}[A-Z]$/.test(form.pan_number)) e.pan_number = 'PAN looks like ABCDE1234F.';
    if (form.aadhaar_number && !/^\d{12}$/.test(form.aadhaar_number)) e.aadhaar_number = 'Aadhaar has 12 digits.';
    for (const s of SOCIALS) {
      const url = form.social_links[s.key];
      if (url && !/^https?:\/\/[^\s.]+\.[^\s]+$/i.test(url)) e[`social_${s.key}`] = 'Enter a full link starting with https://';
    }
    setErrors(e);
    return e;
  };

  const save = async () => {
    const e = validate();
    if (Object.keys(e).length) {
      const inVerification = e.pan_number || e.aadhaar_number;
      const inBusiness = Object.keys(e).some((k) => !['pan_number', 'aadhaar_number'].includes(k));
      setTab(inBusiness ? 'business' : inVerification ? 'verification' : tab);
      setNotice({ type: 'error', text: 'Please fix the highlighted fields.' });
      return;
    }
    setSaving(true);
    try {
      const { data } = await api.put('/vendors/me/profile', {
        ...form,
        experience: parseInt(form.experience, 10) || 0,
        service_radius: parseInt(form.service_radius, 10) || 50,
      });
      updateVendorProfile(data.vendor);
      setSaved(JSON.stringify(form));
      setNotice({ type: 'success', text: 'Profile saved.' });
    } catch (err) {
      setNotice({ type: 'error', text: apiError(err, 'Could not save your profile.') });
    } finally {
      setSaving(false);
    }
  };

  const uploadImage = async (field, file) => {
    if (!file) return;
    if (file.size > 10 * 1024 * 1024) { setNotice({ type: 'error', text: 'Please choose an image under 10 MB.' }); return; }
    setUploading(field);
    try {
      const body = new FormData();
      body.append(field, file);
      const { data } = await api.put('/vendors/me/profile', body);
      updateVendorProfile(data.vendor);
    } catch (err) {
      setNotice({ type: 'error', text: apiError(err, 'Could not upload the image.') });
    } finally {
      setUploading('');
    }
  };

  const uploadDoc = async (doc, file) => {
    if (!file) return;
    if (file.size > 10 * 1024 * 1024) { setNotice({ type: 'error', text: 'Please choose a file under 10 MB.' }); return; }
    setUploading(doc.field);
    try {
      const body = new FormData();
      body.append('file', file);
      body.append('document_type', doc.type);
      body.append('profile_field', doc.field);
      const { data } = await api.post('/vendors/me/documents', body);
      const wasOpen = ['unsubmitted', 'rejected'].includes(vendor?.verification_status);
      updateVendorProfile({
        [doc.field]: data.document.url,
        ...(wasOpen && doc.field !== 'itr_url' ? { verification_status: 'pending', verification_note: null } : {}),
      });
      setNotice({ type: 'success', text: `${doc.label} uploaded.${wasOpen && doc.field !== 'itr_url' ? ' Your documents are now with our verification team.' : ''}` });
    } catch (err) {
      setNotice({ type: 'error', text: apiError(err, 'Could not upload the document.') });
    } finally {
      setUploading('');
    }
  };

  const addArea = () => {
    const name = areaInput.trim().replace(/\s+/g, ' ');
    if (name.length < 2) return;
    if (!form.service_areas.some((a) => a.toLowerCase() === name.toLowerCase())) set('service_areas', [...form.service_areas, name]);
    setAreaInput('');
  };
  const toggleEvent = (name) =>
    set('event_types_covered', form.event_types_covered.includes(name)
      ? form.event_types_covered.filter((x) => x !== name)
      : [...form.event_types_covered, name]);

  const photoCount = media.filter((m) => m.media_type !== 'video').length;
  const verification = vendor?.verification_status || 'unsubmitted';
  const verified = verification === 'verified';

  const checklist = useMemo(() => [
    { label: 'Logo or profile photo', done: !!vendor?.profile_image_url, go: () => logoRef.current?.click() },
    { label: 'Cover photo', done: !!vendor?.cover_photo_url, go: () => coverRef.current?.click() },
    { label: 'Description (80+ characters)', done: form.description.trim().length >= 80, tab: 'business' },
    { label: 'Prices and category details', done: !!vendor?.listing_complete, to: '/portal/listing' },
    { label: '10 photos of your work', done: photoCount >= 10, tab: 'gallery', hint: `${photoCount}/10` },
    { label: 'Areas you serve', done: form.service_areas.length > 0, tab: 'areas' },
    { label: 'Events you take', done: form.event_types_covered.length > 0, tab: 'areas' },
    { label: 'One social or website link', done: Object.values(form.social_links).some(Boolean), tab: 'business' },
    { label: 'Verified badge', done: verified, tab: 'verification', hint: verification === 'pending' ? 'In review' : '' },
  ], [vendor, form, photoCount, verified, verification]);
  const strength = Math.round((checklist.filter((c) => c.done).length / checklist.length) * 100);

  const previewProfile = {
    businessName: form.business_name, category: form.category, city: form.city, description: form.description,
    email: vendor?.email || '', phone: form.phone, phonePrefix: '+91', experience: Number(form.experience) || 0,
    serviceRadius: Number(form.service_radius) || 50, serviceAreas: form.service_areas,
    eventTypesCovered: form.event_types_covered,
    portfolioImages: media.filter((m) => m.media_type !== 'video').map((m) => m.cloudinary_url),
    coverPhotoIndex: 0, avatarUrl: vendor?.profile_image_url || '',
    instagramUrl: form.social_links.instagram, facebookUrl: form.social_links.facebook,
    youtubeUrl: form.social_links.youtube, websiteUrl: form.social_links.website,
    instagramConnected: !!form.social_links.instagram, facebookConnected: !!form.social_links.facebook,
    youtubeConnected: !!form.social_links.youtube, websiteConnected: !!form.social_links.website,
    docs: Object.fromEntries([['aadhaar', 'aadhaar_url'], ['pan', 'pan_card_url'], ['gst', 'business_proof_url'], ['businessReg', 'itr_url']]
      .map(([k, f]) => [k, { status: vendor?.[f] ? (verified ? 'Verified' : 'Pending') : 'Not uploaded', url: vendor?.[f] }])),
  };

  return (
    <div className="pb-28 space-y-4">
      {/* Cover + identity */}
      <header className="bg-white rounded-2xl border border-gray-100 overflow-hidden">
        <div className="relative h-32 sm:h-44 bg-gradient-to-br from-brand-cream via-[#FBD5B5] to-brand-orange/40">
          {vendor?.cover_photo_url && <img src={vendor.cover_photo_url} alt="" className="w-full h-full object-cover" />}
          <button type="button" onClick={() => coverRef.current?.click()} disabled={uploading === 'cover_photo'}
            className="absolute right-3 bottom-3 inline-flex items-center gap-1.5 h-9 px-3 rounded-lg bg-white/95 text-brand-brown text-xs font-bold shadow">
            {uploading === 'cover_photo' ? <Loader2 size={14} className="animate-spin" /> : <Camera size={14} />}
            {vendor?.cover_photo_url ? 'Change cover' : 'Add cover photo'}
          </button>
          <input ref={coverRef} type="file" accept="image/jpeg,image/png,image/webp" className="sr-only" aria-label="Cover photo"
            onChange={(e) => { uploadImage('cover_photo', e.target.files?.[0]); e.target.value = ''; }} />
        </div>
        <div className="px-4 sm:px-5 pb-4 flex flex-wrap items-end gap-x-4 gap-y-3">
          <div className="relative -mt-10 shrink-0">
            <div className="w-20 h-20 rounded-2xl border-4 border-white bg-brand-cream overflow-hidden flex items-center justify-center text-brand-orange shadow-sm">
              {vendor?.profile_image_url
                ? <img src={vendor.profile_image_url} alt="" className="w-full h-full object-cover" />
                : <Building2 size={28} />}
            </div>
            <button type="button" onClick={() => logoRef.current?.click()} disabled={uploading === 'profile_image'} aria-label="Change logo"
              className="absolute -bottom-1 -right-1 w-8 h-8 rounded-lg bg-brand-orange text-white flex items-center justify-center border-2 border-white shadow">
              {uploading === 'profile_image' ? <Loader2 size={13} className="animate-spin" /> : <Camera size={13} />}
            </button>
            <input ref={logoRef} type="file" accept="image/jpeg,image/png,image/webp" className="sr-only" aria-label="Logo"
              onChange={(e) => { uploadImage('profile_image', e.target.files?.[0]); e.target.value = ''; }} />
          </div>
          <div className="min-w-0 flex-1 basis-48 pt-3">
            <div className="flex flex-wrap items-center gap-2">
              <h1 className="text-lg font-bold text-brand-brown truncate">{form.business_name || 'Your business'}</h1>
              {verified && <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full bg-emerald-50 text-emerald-700 text-[10px] font-bold"><ShieldCheck size={11} /> Verified</span>}
            </div>
            <p className="text-xs text-gray-500 truncate">
              {[form.category || 'No category yet', form.city.split(',')[0], Number(form.experience) > 0 ? `${form.experience} yrs` : null].filter(Boolean).join(' · ')}
            </p>
          </div>
          <button type="button" onClick={() => setPreview(true)}
            className="inline-flex items-center gap-1.5 h-9 px-3.5 rounded-lg border border-gray-200 text-xs font-bold text-gray-600 hover:border-brand-orange hover:text-brand-orange">
            <Eye size={14} /> Preview as customer
          </button>
        </div>
        <nav ref={tabsRef} className="flex gap-1 px-2 sm:px-3 border-t border-gray-100 overflow-x-auto" role="tablist" aria-label="Profile sections">
          {TABS.map((t) => (
            <button key={t.id} type="button" role="tab" aria-selected={tab === t.id} onClick={() => setTab(t.id)}
              className={`inline-flex items-center gap-1.5 h-11 px-3 text-xs font-semibold border-b-2 whitespace-nowrap ${
                tab === t.id ? 'border-brand-orange text-brand-orange' : 'border-transparent text-gray-500 hover:text-brand-brown'
              }`}>
              <t.icon size={15} /> {t.label}
              {t.id === 'verification' && verification === 'rejected' && <span className="w-1.5 h-1.5 rounded-full bg-red-500" />}
            </button>
          ))}
        </nav>
      </header>

      {notice && (
        <div role="status" className={`flex items-start gap-2 px-4 py-3 rounded-xl text-sm font-medium ${
          notice.type === 'error' ? 'bg-red-50 text-red-700' : 'bg-emerald-50 text-emerald-700'
        }`}>
          {notice.type === 'error' ? <AlertCircle size={16} className="mt-0.5 shrink-0" /> : <CheckCircle2 size={16} className="mt-0.5 shrink-0" />}
          <span className="flex-1">{notice.text}</span>
          <button type="button" onClick={() => setNoticeState(null)} aria-label="Dismiss"><X size={15} /></button>
        </div>
      )}

      <div className="grid grid-cols-1 lg:grid-cols-[1fr_280px] gap-4 items-start">
        <div className="space-y-4 min-w-0">
          {tab === 'business' && (
            <>
              <Section title="Business details" help="Shown on your public profile.">
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <Labeled id="pf-name" label="Business name" required error={errors.business_name}>
                    <input id="pf-name" className={inputCls} value={form.business_name} onChange={(e) => set('business_name', e.target.value.slice(0, 120))} />
                  </Labeled>
                  <Labeled id="pf-cat" label="Category" hint={form.category !== (vendor?.category || '') ? 'Changing category resets Listing & Booking Rules to the new category.' : undefined}>
                    <select id="pf-cat" className={inputCls} value={form.category} onChange={(e) => set('category', e.target.value)}>
                      <option value="">Select…</option>
                      {CATEGORIES.map((c) => <option key={c} value={c}>{c}</option>)}
                    </select>
                  </Labeled>
                  <Labeled id="pf-phone" label="Mobile number" required error={errors.phone}>
                    <div className="relative">
                      <span className="absolute left-3 top-1/2 -translate-y-1/2 text-sm text-gray-400">+91</span>
                      <input id="pf-phone" className={`${inputCls} pl-11`} inputMode="numeric" value={form.phone}
                        onChange={(e) => set('phone', e.target.value.replace(/\D/g, '').slice(0, 10))} />
                    </div>
                  </Labeled>
                  <Labeled id="pf-email" label="Email" hint="Your sign-in email. Contact support to change it.">
                    <input id="pf-email" className={inputCls} value={vendor?.email || ''} disabled />
                  </Labeled>
                  <Labeled id="pf-city" label="City" required error={errors.city} hint="Separate several cities with commas.">
                    <input id="pf-city" className={inputCls} value={form.city} onChange={(e) => set('city', e.target.value.slice(0, 100))} placeholder="e.g. Pune, Mumbai" />
                  </Labeled>
                  <Labeled id="pf-type" label="Business type">
                    <select id="pf-type" className={inputCls} value={form.business_type} onChange={(e) => set('business_type', e.target.value)}>
                      <option value="">Select…</option>
                      {BUSINESS_TYPES.map((c) => <option key={c} value={c}>{c}</option>)}
                    </select>
                  </Labeled>
                  <Labeled id="pf-exp" label="Years in business">
                    <input id="pf-exp" className={inputCls} inputMode="numeric" value={form.experience}
                      onChange={(e) => set('experience', e.target.value.replace(/\D/g, '').slice(0, 2))} />
                  </Labeled>
                </div>
                <Labeled id="pf-desc" label="About your business" error={errors.description} className="mt-4"
                  hint={`${form.description.length}/600 · What you are known for, the events you do, what is included.`}>
                  <textarea id="pf-desc" rows={5} value={form.description} onChange={(e) => set('description', e.target.value.slice(0, 600))}
                    className="w-full px-3 py-2.5 rounded-lg border border-gray-200 text-sm text-brand-brown focus:outline-none focus:border-brand-orange focus:ring-2 focus:ring-brand-orange/15" />
                </Labeled>
              </Section>

              <Section title="Social links" help="Customers check Instagram before they enquire. Paste the full link.">
                <div className="space-y-3">
                  {SOCIALS.map((s) => (
                    <Labeled key={s.key} id={`pf-${s.key}`} label={s.label} error={errors[`social_${s.key}`]}>
                      <div className="relative">
                        <s.icon size={16} className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400" />
                        <input id={`pf-${s.key}`} type="url" className={`${inputCls} pl-9`} placeholder={s.placeholder}
                          value={form.social_links[s.key]}
                          onChange={(e) => { set('social_links', { ...form.social_links, [s.key]: e.target.value.trim() }); setErrors((er) => ({ ...er, [`social_${s.key}`]: undefined })); }} />
                      </div>
                    </Labeled>
                  ))}
                </div>
              </Section>

              <Link to="/portal/listing" className="flex items-center gap-3 bg-white rounded-2xl border border-gray-100 p-4 hover:border-brand-orange/40 transition">
                <div className="w-10 h-10 rounded-xl bg-brand-orange/10 text-brand-orange flex items-center justify-center shrink-0"><Zap size={18} /></div>
                <div className="flex-1 min-w-0">
                  <p className="text-sm font-bold text-brand-brown">Prices, capacity and booking rules</p>
                  <p className="text-xs text-gray-500 truncate">
                    {vendor?.starting_price ? `Starting at ${formatRupees(vendor.starting_price)} · ` : ''}
                    {vendor?.listing_complete ? 'Listing complete' : 'Some required details are missing'}
                  </p>
                </div>
                <ChevronRight size={18} className="text-gray-300" />
              </Link>
            </>
          )}

          {tab === 'areas' && (
            <>
              <Section title="Areas you serve" help="Localities or towns where you take bookings. Customers search by these.">
                <div className="flex gap-2">
                  <input className={inputCls} value={areaInput} aria-label="Add an area" placeholder="e.g. Kothrud, Baner, Lonavala"
                    onChange={(e) => setAreaInput(e.target.value.slice(0, 40))}
                    onKeyDown={(e) => { if (e.key === 'Enter') { e.preventDefault(); addArea(); } }} />
                  <button type="button" onClick={addArea} className="h-10 px-4 rounded-lg bg-brand-brown text-white text-xs font-bold inline-flex items-center gap-1 shrink-0">
                    <Plus size={14} /> Add
                  </button>
                </div>
                {form.service_areas.length > 0 ? (
                  <ul className="flex flex-wrap gap-2 mt-3">
                    {form.service_areas.map((a) => (
                      <li key={a} className="inline-flex items-center gap-1.5 pl-3 pr-1.5 h-8 rounded-full bg-brand-orange/10 text-brand-brown text-xs font-semibold">
                        {a}
                        <button type="button" aria-label={`Remove ${a}`} onClick={() => set('service_areas', form.service_areas.filter((x) => x !== a))}
                          className="w-5 h-5 rounded-full hover:bg-brand-orange/20 flex items-center justify-center"><X size={12} /></button>
                      </li>
                    ))}
                  </ul>
                ) : <p className="text-xs text-gray-400 mt-3">No areas added yet.</p>}

                <div className="mt-5">
                  <label htmlFor="pf-radius" className="flex justify-between text-xs font-semibold text-gray-600 mb-2">
                    <span>How far you travel from your city</span>
                    <span className="text-brand-brown">{form.service_radius} km</span>
                  </label>
                  <input id="pf-radius" type="range" min={5} max={500} step={5} value={form.service_radius}
                    onChange={(e) => set('service_radius', Number(e.target.value))} className="w-full accent-brand-orange" />
                  <div className="flex justify-between text-[10px] text-gray-400 mt-1"><span>5 km</span><span>Outstation · 500 km</span></div>
                </div>
              </Section>

              <Section title="Events you take" help="Pick every kind of event you are happy to do.">
                <div className="flex flex-wrap gap-2">
                  {EVENT_TYPES.map((name) => {
                    const on = form.event_types_covered.includes(name);
                    return (
                      <button key={name} type="button" aria-pressed={on} onClick={() => toggleEvent(name)}
                        className={`px-3 py-1.5 rounded-full text-xs font-semibold border transition ${
                          on ? 'bg-brand-orange text-white border-brand-orange' : 'bg-white text-gray-600 border-gray-200 hover:border-brand-orange/50'
                        }`}>
                        {name}
                      </button>
                    );
                  })}
                </div>
              </Section>
            </>
          )}

          {tab === 'gallery' && <GalleryTab media={media} setMedia={setMedia} limits={limits} onNotice={setNotice} />}

          {tab === 'verification' && (
            <>
              <div className={`rounded-2xl border p-4 flex items-start gap-3 ${
                verified ? 'bg-emerald-50 border-emerald-100' : verification === 'pending' ? 'bg-amber-50 border-amber-100'
                  : verification === 'rejected' ? 'bg-red-50 border-red-100' : 'bg-white border-gray-100'
              }`}>
                {verified ? <ShieldCheck size={20} className="text-emerald-600 shrink-0" />
                  : verification === 'pending' ? <Clock size={20} className="text-amber-600 shrink-0" />
                    : verification === 'rejected' ? <ShieldAlert size={20} className="text-red-600 shrink-0" />
                      : <ShieldCheck size={20} className="text-gray-400 shrink-0" />}
                <div className="text-sm">
                  <p className="font-bold text-brand-brown">
                    {verified ? 'You are verified' : verification === 'pending' ? 'Documents under review'
                      : verification === 'rejected' ? 'We need you to fix something' : 'Get the Verified badge'}
                  </p>
                  <p className="text-xs text-gray-600 mt-0.5 leading-relaxed">
                    {verified ? 'Customers see the Verified badge on your profile and you rank higher in search.'
                      : verification === 'pending' ? 'We usually finish within 2 working days and will email you the result.'
                        : verification === 'rejected' ? (vendor?.verification_note || 'Please upload your documents again.')
                          : 'Upload your Aadhaar or PAN and one business proof. Documents are seen only by our verification team, never by customers.'}
                  </p>
                </div>
              </div>

              <Section title="Documents" help="Clear photo or PDF, up to 10 MB each.">
                <ul className="divide-y divide-gray-100 -my-1">
                  {DOCS.map((d) => {
                    const url = vendor?.[d.field];
                    return (
                      <li key={d.field} className="py-3 flex flex-wrap items-center gap-3">
                        <div className={`w-10 h-10 rounded-xl flex items-center justify-center shrink-0 ${url ? 'bg-emerald-50 text-emerald-600' : 'bg-gray-100 text-gray-400'}`}>
                          {url ? <Check size={18} /> : <FileText size={18} />}
                        </div>
                        <div className="min-w-0 flex-1 basis-40">
                          <p className="text-sm font-semibold text-brand-brown">{d.label}</p>
                          <p className="text-[11px] text-gray-500">{url ? (verified ? 'Verified' : 'Uploaded') : d.help}</p>
                        </div>
                        {url && (
                          <a href={url} target="_blank" rel="noreferrer" className="inline-flex items-center gap-1 text-xs font-semibold text-gray-500 hover:text-brand-orange">
                            View <ExternalLink size={12} />
                          </a>
                        )}
                        <label className={`inline-flex items-center gap-1.5 h-9 px-3.5 rounded-lg text-xs font-bold cursor-pointer ${
                          url ? 'border border-gray-200 text-gray-600' : 'bg-brand-orange text-white'
                        } ${uploading === d.field ? 'opacity-60 pointer-events-none' : ''}`}>
                          {uploading === d.field ? <Loader2 size={14} className="animate-spin" /> : <UploadCloud size={14} />}
                          {url ? 'Replace' : 'Upload'}
                          <input type="file" className="sr-only" accept="image/jpeg,image/png,image/webp,application/pdf"
                            onChange={(e) => { uploadDoc(d, e.target.files?.[0]); e.target.value = ''; }} />
                        </label>
                      </li>
                    );
                  })}
                </ul>
              </Section>

              <Section title="ID numbers" help="Used only to match your documents. Never shown publicly.">
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <Labeled id="pf-aadhaar" label="Aadhaar number" error={errors.aadhaar_number}>
                    <div className="relative">
                      <input id="pf-aadhaar" className={`${inputCls} pr-16`} inputMode="numeric" autoComplete="off"
                        type={showAadhaar ? 'text' : 'password'} value={form.aadhaar_number}
                        onChange={(e) => set('aadhaar_number', e.target.value.replace(/\D/g, '').slice(0, 12))} />
                      <button type="button" onClick={() => setShowAadhaar((s) => !s)} className="absolute right-3 top-1/2 -translate-y-1/2 text-[11px] font-semibold text-gray-500">
                        {showAadhaar ? 'Hide' : 'Show'}
                      </button>
                    </div>
                  </Labeled>
                  <Labeled id="pf-pan" label="PAN" error={errors.pan_number}>
                    <input id="pf-pan" className={`${inputCls} uppercase`} autoComplete="off" value={form.pan_number} placeholder="ABCDE1234F"
                      onChange={(e) => set('pan_number', e.target.value.toUpperCase().replace(/[^A-Z0-9]/g, '').slice(0, 10))} />
                  </Labeled>
                </div>
              </Section>
            </>
          )}

          {tab === 'reviews' && <ReviewsTab vendor={vendor} onNotice={setNotice} />}
        </div>

        {/* Side column */}
        <aside className="space-y-4">
          <section className="bg-white rounded-2xl border border-gray-100 p-4">
            <div className="flex items-end justify-between">
              <h2 className="text-sm font-bold text-brand-brown">Profile strength</h2>
              <span className="text-xl font-bold text-brand-orange">{strength}%</span>
            </div>
            <div className="h-2 bg-gray-100 rounded-full overflow-hidden mt-2">
              <div className="h-full bg-brand-orange rounded-full transition-all" style={{ width: `${strength}%` }} />
            </div>
            <ul className="mt-3 space-y-0.5">
              {checklist.map((c) => {
                const body = (
                  <>
                    {c.done
                      ? <span className="w-5 h-5 rounded-full bg-emerald-100 text-emerald-700 flex items-center justify-center shrink-0"><Check size={12} /></span>
                      : <Circle size={20} className="text-gray-300 shrink-0" />}
                    <span className={`text-xs flex-1 text-left ${c.done ? 'text-gray-400' : 'font-semibold text-brand-brown'}`}>{c.label}</span>
                    {!c.done && c.hint && <span className="text-[10px] text-gray-400">{c.hint}</span>}
                  </>
                );
                const cls = 'w-full flex items-center gap-2.5 py-1.5 px-1 -mx-1 rounded-lg hover:bg-gray-50';
                return (
                  <li key={c.label}>
                    {c.to
                      ? <Link to={c.to} className={cls}>{body}</Link>
                      : <button type="button" className={cls} onClick={() => (c.go ? c.go() : setTab(c.tab))}>{body}</button>}
                  </li>
                );
              })}
            </ul>
          </section>

          <section className="bg-white rounded-2xl border border-gray-100 p-4">
            <h2 className="text-sm font-bold text-brand-brown mb-3">At a glance</h2>
            <dl className="space-y-2.5 text-xs">
              {[
                ['Rating', Number(vendor?.rating) > 0 ? `${Number(vendor.rating).toFixed(1)} ★ (${vendor.total_reviews})` : 'No reviews yet'],
                ['Completed on Infiesta', vendor?.completed_bookings || 0],
                ['Starting price', vendor?.starting_price ? formatRupees(vendor.starting_price) : 'Not set'],
                ['Booking', vendor?.booking_mode === 'instant' ? 'Instant' : 'On request'],
                [`Rank in ${form.city.split(',')[0] || 'your city'}`, leaderboard?.rank && leaderboard.total > 1 ? `#${leaderboard.rank} of ${leaderboard.total}` : 'Building'],
              ].map(([k, v]) => (
                <div key={k} className="flex justify-between gap-3">
                  <dt className="text-gray-500">{k}</dt>
                  <dd className="font-bold text-brand-brown text-right">{v}</dd>
                </div>
              ))}
            </dl>
          </section>
        </aside>
      </div>

      {/* Save bar */}
      {(dirty || saving) && (
        <div className="fixed bottom-16 md:bottom-0 inset-x-0 md:left-60 z-[80] bg-white/95 backdrop-blur border-t border-gray-100">
          <div className="max-w-[1200px] mx-auto px-4 md:px-6 py-3 flex items-center justify-between gap-3">
            <p className="text-xs text-gray-500">You have unsaved changes.</p>
            <div className="flex gap-2">
              <button type="button" disabled={saving} onClick={() => { setForm(JSON.parse(saved)); setErrors({}); }}
                className="h-10 px-4 rounded-lg border border-gray-200 text-sm font-semibold text-gray-600">Discard</button>
              <button type="button" onClick={save} disabled={saving}
                className="inline-flex items-center gap-2 h-10 px-5 rounded-lg bg-brand-orange text-white text-sm font-bold disabled:opacity-60">
                {saving ? <Loader2 size={16} className="animate-spin" /> : <Save size={16} />} Save changes
              </button>
            </div>
          </div>
        </div>
      )}

      {preview && <PreviewProfileModal isOpen onClose={() => setPreview(false)} profile={previewProfile} />}
    </div>
  );
}
