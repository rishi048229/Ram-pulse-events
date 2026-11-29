/**
 * Vendor plans and platform pricing.
 *
 * Model (see docs/PLATFORM_PLAN.md for the research behind it):
 *  - Every enquiry or booking request a vendor receives is a LEAD that belongs to that
 *    vendor only (never resold to competitors).
 *  - Vendors always see the event details. Unlocking a lead reveals the customer's
 *    contact and lets the vendor respond / accept. Plans include a monthly unlock quota.
 *  - Beyond the quota a vendor can use pay-per-lead credits or upgrade.
 *  - Monthly billing, published prices, no lock-in, bad leads are refunded.
 *
 * Prices are in rupees, exclusive of 18% GST. These are launch proposals — change them
 * here and re-run `npm run db:migrate` to sync the `plans` table.
 */

export const GST_PERCENT = 18;
export const TRIAL_DAYS = 180;          // launch offer: every new vendor starts on TRIAL_PLAN
export const TRIAL_PLAN = 'growth';
export const DEFAULT_PLAN = 'starter';
export const LEAD_REFUND_WINDOW_DAYS = 7;
export const CREDIT_VALIDITY_DAYS = 365;

export const PLANS = [
  {
    code: 'starter',
    name: 'Starter',
    tagline: 'Get listed and start receiving enquiries',
    price_monthly: 0,
    price_yearly: 0,
    lead_quota: 5,
    commission_percent: 0,
    sort_order: 1,
    features: {
      photos: 15,
      videos: 0,
      packages: 3,
      instant_booking: false,
      featured_placement: false,
      search_boost: 0,
      analytics: 'basic',
      verified_badge: true,
      support: 'Email',
    },
    highlights: [
      '5 lead unlocks every month',
      'Category listing with prices & filters',
      '15 portfolio photos, 3 packages',
      'Booking calendar & availability',
    ],
  },
  {
    code: 'growth',
    name: 'Growth',
    tagline: 'For vendors who want steady bookings',
    price_monthly: 999,
    price_yearly: 9990,
    lead_quota: 30,
    commission_percent: 0,
    sort_order: 2,
    popular: true,
    features: {
      photos: 60,
      videos: 5,
      packages: 10,
      instant_booking: true,
      featured_placement: false,
      search_boost: 1,
      analytics: 'full',
      verified_badge: true,
      support: 'Chat & email',
    },
    highlights: [
      '30 lead unlocks every month',
      'Instant booking for customers',
      '60 photos, 5 videos, 10 packages',
      'Higher position in search',
      'Full analytics & city ranking',
    ],
  },
  {
    code: 'pro',
    name: 'Pro',
    tagline: 'Stand out in your city',
    price_monthly: 2499,
    price_yearly: 24990,
    lead_quota: 100,
    commission_percent: 0,
    sort_order: 3,
    features: {
      photos: 200,
      videos: 20,
      packages: 30,
      instant_booking: true,
      featured_placement: true,
      search_boost: 2,
      analytics: 'full',
      verified_badge: true,
      support: 'Priority phone',
    },
    highlights: [
      '100 lead unlocks every month',
      'Featured placement in your category',
      'Muhurat-date demand alerts',
      '200 photos, 20 videos, 30 packages',
      'Priority phone support',
    ],
  },
  {
    code: 'elite',
    name: 'Elite',
    tagline: 'For venues and large teams',
    price_monthly: 5999,
    price_yearly: 59990,
    lead_quota: 400,
    commission_percent: 0,
    sort_order: 4,
    features: {
      photos: 500,
      videos: 50,
      packages: 100,
      instant_booking: true,
      featured_placement: true,
      search_boost: 3,
      analytics: 'full',
      verified_badge: true,
      support: 'Dedicated manager',
    },
    highlights: [
      '400 lead unlocks every month',
      'Top-of-category placement',
      'Dedicated account manager',
      'Unlimited-feel media & packages',
    ],
  },
];

/** Pay-per-lead top-ups, used once the monthly quota is finished. */
export const LEAD_PACKS = [
  { code: 'pack10', credits: 10, price: 990 },
  { code: 'pack25', credits: 25, price: 2250 },
  { code: 'pack60', credits: 60, price: 4800 },
];

/**
 * Customer-side pricing. Customers browse, enquire and book for free at launch; the
 * convenience fee applies only once online advance payments are switched on.
 */
export const CUSTOMER_PRICING = {
  browse_and_enquire: 0,
  convenience_fee_percent_on_advance: 2,
  convenience_fee_cap: 499,
  online_payments_enabled: false,
};

export const getPlan = (code) => PLANS.find((p) => p.code === code) || null;
export const getLeadPack = (code) => LEAD_PACKS.find((p) => p.code === code) || null;

export const withGst = (amount) => {
  const gst = Math.round(amount * GST_PERCENT) / 100;
  return { amount, gst, total: Math.round((amount + gst) * 100) / 100 };
};
