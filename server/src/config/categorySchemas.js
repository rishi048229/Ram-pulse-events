/**
 * Category schemas — the single source of truth for what each vendor type lists.
 *
 * Every category defines the fields a vendor fills in ("listing details") and which of
 * those fields customers can filter on. The vendor portal renders its forms from this
 * (served by GET /api/catalog/categories), the server validates against it, and the
 * customer app can build its filter UI from the same response.
 *
 * Field types: money | number | select | multiselect | boolean | text
 * `filter`: 'range' (min/max), 'in' (any-of), 'bool' — omitted means not filterable.
 */

const f = (key, label, type, extra = {}) => ({ key, label, type, ...extra });

const EVENT_TYPES = [
  'Wedding', 'Reception', 'Engagement', 'Sangeet', 'Mehndi', 'Haldi', 'Birthday',
  'Anniversary', 'Baby Shower', 'Corporate Event', 'House Warming', 'Puja / Religious', 'Kitty Party',
];

const CUISINES = [
  'North Indian', 'South Indian', 'Mughlai', 'Punjabi', 'Rajasthani', 'Gujarati', 'Maharashtrian',
  'Bengali', 'Awadhi', 'Chinese', 'Continental', 'Italian', 'Thai', 'Street Food / Chaat', 'Desserts & Sweets',
];

const catering = (slug, label, aliases, description) => ({
  slug, label, aliases, description,
  priceUnit: 'per plate',
  priceField: 'veg_price_per_plate',
  defaultCapacity: 2,
  slotMode: 'full_day',
  requiredDocs: ['fssai'],
  sections: [
    {
      title: 'Per-plate pricing',
      help: 'Customers compare caterers on per-plate price first. Enter your starting prices.',
      fields: [
        f('veg_price_per_plate', 'Veg price per plate', 'money', { required: true, filter: 'range', min: 50, max: 20000 }),
        f('nonveg_price_per_plate', 'Non-veg price per plate', 'money', { filter: 'range', min: 50, max: 30000 }),
        f('jain_price_per_plate', 'Jain menu price per plate', 'money', { min: 50, max: 20000 }),
        f('min_guests', 'Minimum guests (minimum guarantee)', 'number', { required: true, filter: 'range', min: 1, max: 100000 }),
        f('max_guests', 'Maximum guests you can serve', 'number', { required: true, filter: 'range', min: 1, max: 100000 }),
      ],
    },
    {
      title: 'Menu & food',
      fields: [
        f('food_type', 'Food type', 'select', { required: true, filter: 'in', options: ['Pure Veg', 'Veg & Non-Veg', 'Non-Veg Specialist'] }),
        f('cuisines', 'Cuisines', 'multiselect', { required: true, filter: 'in', options: CUISINES }),
        f('special_diets', 'Special menus', 'multiselect', { filter: 'in', options: ['Jain', 'Satvik (No onion-garlic)', 'Vegan', 'Halal', 'Sugar-free desserts'] }),
        f('live_counters', 'Live counters', 'multiselect', { filter: 'in', options: ['Chaat', 'Dosa', 'Tandoor', 'Pasta', 'Chinese / Wok', 'Jalebi & Rabdi', 'Paan', 'Tea & Coffee', 'Mocktail Bar', 'Ice Cream / Kulfi'] }),
        f('tasting_session', 'Food tasting before booking', 'select', { filter: 'in', options: ['Free', 'Paid (adjusted in booking)', 'Not available'] }),
      ],
    },
    {
      title: 'What is included',
      fields: [
        f('inclusions', 'Included in per-plate price', 'multiselect', { filter: 'in', options: ['Service staff', 'Crockery & cutlery', 'Table linen', 'Buffet setup', 'Bottled water', 'Welcome drinks', 'Cleaning after event'] }),
        f('staff_per_100_guests', 'Service staff per 100 guests', 'number', { min: 0, max: 100 }),
        f('outstation', 'Takes outstation orders', 'boolean', { filter: 'bool' }),
        f('fssai_number', 'FSSAI licence / registration number', 'text', { required: true, pattern: '^[0-9]{14}$', help: '14-digit number. Shown as a "FSSAI licensed" badge after verification.' }),
      ],
    },
  ],
});

const venue = (slug, label, aliases, description, venueTypes) => ({
  slug, label, aliases, description,
  priceUnit: 'per plate / rental',
  priceField: 'veg_price_per_plate',
  altPriceField: 'rental_price',
  defaultCapacity: 1,
  slotMode: 'slots',
  requiredDocs: [],
  sections: [
    {
      title: 'Venue & capacity',
      fields: [
        f('venue_type', 'Venue type', 'select', { required: true, filter: 'in', options: venueTypes }),
        f('spaces', 'Spaces available', 'multiselect', { required: true, filter: 'in', options: ['Indoor hall', 'Outdoor lawn', 'Poolside', 'Terrace / Rooftop'] }),
        f('seating_capacity', 'Seating capacity', 'number', { required: true, filter: 'range', min: 1, max: 100000 }),
        f('floating_capacity', 'Floating capacity', 'number', { required: true, filter: 'range', min: 1, max: 100000 }),
        f('area_sqft', 'Total area (sq. ft.)', 'number', { min: 0, max: 5000000 }),
        f('rooms', 'Guest rooms available', 'number', { filter: 'range', min: 0, max: 2000 }),
        f('parking_cars', 'Parking (number of cars)', 'number', { filter: 'range', min: 0, max: 10000 }),
      ],
    },
    {
      title: 'Pricing',
      help: 'Fill whichever applies — per-plate, rental, or both.',
      fields: [
        f('pricing_model', 'How you charge', 'select', { required: true, filter: 'in', options: ['Per plate (food included)', 'Rental only', 'Rental + per plate'] }),
        f('veg_price_per_plate', 'Veg price per plate', 'money', { filter: 'range', min: 50, max: 30000 }),
        f('nonveg_price_per_plate', 'Non-veg price per plate', 'money', { filter: 'range', min: 50, max: 40000 }),
        f('rental_price', 'Rental per function', 'money', { filter: 'range', min: 0, max: 100000000 }),
        f('room_tariff', 'Room tariff per night', 'money', { min: 0, max: 1000000 }),
      ],
    },
    {
      title: 'Policies',
      help: 'Policies are the top reason enquiries fall through. State them upfront.',
      fields: [
        f('outside_catering', 'Outside caterer allowed', 'boolean', { filter: 'bool' }),
        f('outside_decor', 'Outside decorator allowed', 'boolean', { filter: 'bool' }),
        f('outside_dj', 'Outside DJ allowed', 'boolean', { filter: 'bool' }),
        f('alcohol_policy', 'Alcohol policy', 'select', { filter: 'in', options: ['In-house bar', 'Outside alcohol allowed', 'Outside alcohol with corkage', 'Not allowed'] }),
        f('music_cutoff', 'Music allowed until', 'select', { options: ['10:00 PM', '11:00 PM', '12:00 AM', 'No restriction (indoor)'] }),
        f('amenities', 'Amenities', 'multiselect', { filter: 'in', options: ['Air conditioning', 'Power backup', 'Bridal room', 'Valet parking', 'Wheelchair access', 'In-house decor', 'In-house DJ', 'Mandap / Stage', 'Fire NOC'] }),
      ],
    },
  ],
});

const planner = (slug, label, aliases, description) => ({
  slug, label, aliases, description,
  priceUnit: 'starting fee',
  priceField: 'starting_fee',
  defaultCapacity: 2,
  slotMode: 'full_day',
  requiredDocs: [],
  sections: [
    {
      title: 'Fees',
      fields: [
        f('fee_model', 'How you charge', 'select', { required: true, filter: 'in', options: ['Fixed fee', 'Percentage of budget', 'Per event day'] }),
        f('starting_fee', 'Starting fee', 'money', { required: true, filter: 'range', min: 0, max: 100000000 }),
        f('fee_percent', 'Fee as % of budget', 'number', { min: 0, max: 50 }),
        f('min_budget_handled', 'Minimum event budget you take up', 'money', { filter: 'range', min: 0, max: 1000000000 }),
      ],
    },
    {
      title: 'Scope',
      fields: [
        f('scope', 'Planning scope', 'multiselect', { required: true, filter: 'in', options: ['Full planning', 'Partial planning', 'Day-of coordination', 'Destination weddings', 'Vendor management', 'Guest & hospitality management'] }),
        f('event_types', 'Events you plan', 'multiselect', { filter: 'in', options: EVENT_TYPES }),
        f('team_size', 'Team size', 'number', { min: 1, max: 1000 }),
        f('max_guests', 'Largest event handled (guests)', 'number', { filter: 'range', min: 1, max: 100000 }),
        f('outstation', 'Travels to other cities', 'boolean', { filter: 'bool' }),
      ],
    },
  ],
});

export const CATEGORY_SCHEMAS = [
  catering('catering', 'Caterers', ['Caterers'], 'Wedding and event catering priced per plate.'),
  catering('bulk-food', 'Bulk Food Providers', ['Bulk Food Providers'], 'Bulk and tiffin-style food supply for functions.'),
  venue('venues', 'Hotels / Venues', ['Hotels / Venues'], 'Banquet halls, hotels and resorts.',
    ['Banquet hall', '4-star & above hotel', 'Resort', 'Small function / party hall', 'Kalyana mandapam', 'Fort / Palace', 'Farmhouse']),
  venue('lawns', 'Marriage Lawns', ['Marriage Lawns'], 'Open lawns and marriage gardens.',
    ['Marriage garden / Lawn', 'Farmhouse', 'Resort lawn', 'Community ground']),
  {
    slug: 'decor', label: 'Decorators', aliases: ['Decorators'],
    description: 'Stage, mandap, floral and theme decor.',
    priceUnit: 'starting price', priceField: 'banquet_decor_price', altPriceField: 'home_decor_price',
    defaultCapacity: 2, slotMode: 'full_day', requiredDocs: [],
    sections: [
      {
        title: 'Starting prices',
        fields: [
          f('banquet_decor_price', 'Banquet / venue decor from', 'money', { required: true, filter: 'range', min: 0, max: 100000000 }),
          f('home_decor_price', 'Home function decor from', 'money', { filter: 'range', min: 0, max: 10000000 }),
          f('mandap_price', 'Mandap / stage from', 'money', { min: 0, max: 100000000 }),
        ],
      },
      {
        title: 'What you do',
        fields: [
          f('decor_types', 'Decor services', 'multiselect', { required: true, filter: 'in', options: ['Stage', 'Mandap', 'Floral', 'Entrance & pathway', 'Lighting', 'Table centrepieces', 'Photo booth', 'Balloon decor', 'Car decor', 'Draping & tenting'] }),
          f('functions', 'Functions covered', 'multiselect', { filter: 'in', options: ['Haldi', 'Mehndi', 'Sangeet', 'Wedding', 'Reception', 'Birthday', 'Baby Shower', 'Corporate'] }),
          f('flowers', 'Flowers used', 'select', { filter: 'in', options: ['Real flowers', 'Artificial flowers', 'Both'] }),
          f('themes', 'Signature themes', 'text', { help: 'e.g. Royal Rajasthani, Pastel floral, Bohemian' }),
          f('outstation', 'Takes outstation events', 'boolean', { filter: 'bool' }),
        ],
      },
    ],
  },
  ...[
    ['photography', 'Photographers', 'Wedding and event photography.', 'photo_price_per_day'],
    ['videography', 'Videographers', 'Wedding films and event videography.', 'video_price_per_day'],
  ].map(([slug, label, description, priceField]) => ({
    slug, label, aliases: [label], description,
    priceUnit: 'per day', priceField, altPriceField: 'photo_video_price_per_day',
    defaultCapacity: 1, slotMode: 'full_day', requiredDocs: [],
    sections: [
      {
        title: 'Per-day pricing',
        fields: [
          f('photo_price_per_day', 'Photography per day', 'money', { required: slug === 'photography', filter: 'range', min: 0, max: 10000000 }),
          f('video_price_per_day', 'Videography per day', 'money', { required: slug === 'videography', filter: 'range', min: 0, max: 10000000 }),
          f('photo_video_price_per_day', 'Photo + video per day', 'money', { filter: 'range', min: 0, max: 20000000 }),
          f('small_function_price', 'Small function (up to 4 hours)', 'money', { min: 0, max: 5000000 }),
          f('teams_available', 'Teams you can send on the same date', 'number', { min: 1, max: 20, help: 'Controls how many bookings you can take per date.' }),
        ],
      },
      {
        title: 'Services & deliverables',
        fields: [
          f('services', 'Services', 'multiselect', { required: true, filter: 'in', options: ['Candid photography', 'Traditional photography', 'Cinematic film', 'Traditional video', 'Pre-wedding shoot', 'Drone', 'Live streaming', 'Same-day edit', 'Albums'] }),
          f('deliverables', 'Deliverables', 'multiselect', { options: ['Edited photos (online gallery)', 'Printed album', 'Teaser film', 'Highlight film', 'Full-length film', 'Raw footage'] }),
          f('delivery_days', 'Delivery time (days)', 'number', { filter: 'range', min: 1, max: 365 }),
          f('outstation', 'Travels to other cities', 'boolean', { filter: 'bool' }),
        ],
      },
    ],
  })),
  {
    slug: 'makeup', label: 'Makeup Artists', aliases: ['Makeup Artists'],
    description: 'Bridal and party makeup.',
    priceUnit: 'bridal makeup', priceField: 'bridal_price', altPriceField: 'party_price',
    defaultCapacity: 2, slotMode: 'slots', requiredDocs: [],
    sections: [
      {
        title: 'Pricing',
        fields: [
          f('bridal_price', 'Bridal makeup', 'money', { required: true, filter: 'range', min: 0, max: 5000000 }),
          f('party_price', 'Party / guest makeup per person', 'money', { filter: 'range', min: 0, max: 500000 }),
          f('engagement_price', 'Engagement / roka makeup', 'money', { min: 0, max: 2000000 }),
          f('trial', 'Trial session', 'select', { filter: 'in', options: ['Free', 'Paid', 'Not available'] }),
        ],
      },
      {
        title: 'Services',
        fields: [
          f('makeup_types', 'Makeup types', 'multiselect', { required: true, filter: 'in', options: ['HD', 'Airbrush', 'Matte', 'Mineral', 'Waterproof'] }),
          f('extras', 'Also offers', 'multiselect', { filter: 'in', options: ['Hairstyling', 'Draping', 'Nail art', 'Lashes', 'Groom makeup'] }),
          f('products', 'Brands used', 'text', { help: 'e.g. MAC, Huda Beauty, Bobbi Brown' }),
          f('travels_to_venue', 'Travels to venue', 'boolean', { filter: 'bool' }),
        ],
      },
    ],
  },
  {
    slug: 'mehndi', label: 'Mehndi Artists', aliases: ['Mehndi Artists'],
    description: 'Bridal and guest mehndi.',
    priceUnit: 'bridal mehndi', priceField: 'bridal_price',
    defaultCapacity: 2, slotMode: 'slots', requiredDocs: [],
    sections: [{
      title: 'Pricing & services',
      fields: [
        f('bridal_price', 'Bridal mehndi (both hands & feet)', 'money', { required: true, filter: 'range', min: 0, max: 1000000 }),
        f('guest_price_per_hand', 'Guest mehndi per hand', 'money', { filter: 'range', min: 0, max: 20000 }),
        f('artists_available', 'Artists in your team', 'number', { min: 1, max: 200 }),
        f('styles', 'Styles', 'multiselect', { filter: 'in', options: ['Rajasthani', 'Arabic', 'Indo-Arabic', 'Portrait / Figure', 'Minimal', 'Moroccan'] }),
        f('organic_henna', 'Uses organic / chemical-free henna', 'boolean', { filter: 'bool' }),
        f('travels_to_venue', 'Travels to venue', 'boolean', { filter: 'bool' }),
      ],
    }],
  },
  {
    slug: 'dj-sound', label: 'DJ / Sound', aliases: ['DJ / Sound'],
    description: 'DJs, sound systems and lighting.',
    priceUnit: 'per event', priceField: 'price_per_event',
    defaultCapacity: 1, slotMode: 'slots', requiredDocs: [],
    sections: [{
      title: 'Pricing & setup',
      fields: [
        f('price_per_event', 'Price per event', 'money', { required: true, filter: 'range', min: 0, max: 10000000 }),
        f('hours_included', 'Hours included', 'number', { min: 1, max: 24 }),
        f('overtime_per_hour', 'Overtime per hour', 'money', { min: 0, max: 1000000 }),
        f('sound_watts', 'Sound output (watts)', 'number', { min: 0, max: 1000000 }),
        f('equipment', 'Equipment', 'multiselect', { filter: 'in', options: ['Line array speakers', 'LED wall', 'Truss & intelligent lights', 'Smoke / fog machine', 'Cold pyro', 'Dance floor', 'Wireless mics', 'Generator'] }),
        f('genres', 'Music', 'multiselect', { filter: 'in', options: ['Bollywood', 'Punjabi', 'EDM', 'Retro', 'Sufi', 'Regional', 'International'] }),
        f('extras', 'Also offers', 'multiselect', { filter: 'in', options: ['Emcee / Anchor', 'Live band', 'Dhol', 'Karaoke'] }),
      ],
    }],
  },
  {
    slug: 'bands', label: 'Baraat Bands & Dhol', aliases: ['Baraat Bands & Dhol'],
    description: 'Brass bands, dhol players and baraat entertainment.',
    priceUnit: 'per event', priceField: 'price_per_event',
    defaultCapacity: 1, slotMode: 'slots', requiredDocs: [],
    sections: [{
      title: 'Pricing & services',
      fields: [
        f('price_per_event', 'Price per baraat / event', 'money', { required: true, filter: 'range', min: 0, max: 5000000 }),
        f('members', 'Band members', 'number', { min: 1, max: 200 }),
        f('services', 'Services', 'multiselect', { required: true, filter: 'in', options: ['Brass band', 'Dhol', 'Nashik dhol', 'Shehnai', 'Ghodi (mare)', 'Baggi / Carriage', 'Vintage car', 'Light carriers', 'Fireworks'] }),
        f('hours_included', 'Hours included', 'number', { min: 1, max: 24 }),
      ],
    }],
  },
  {
    slug: 'pandit', label: 'Pandits / Religious Services', aliases: ['Pandits / Religious Services'],
    description: 'Pandits and priests for weddings and pujas.',
    priceUnit: 'dakshina from', priceField: 'wedding_price', altPriceField: 'puja_price',
    defaultCapacity: 2, slotMode: 'slots', requiredDocs: [],
    sections: [{
      title: 'Services',
      fields: [
        f('wedding_price', 'Wedding ceremony dakshina', 'money', { filter: 'range', min: 0, max: 1000000 }),
        f('puja_price', 'Puja / havan dakshina from', 'money', { required: true, filter: 'range', min: 0, max: 1000000 }),
        f('ceremonies', 'Ceremonies performed', 'multiselect', { required: true, filter: 'in', options: ['Vivah', 'Griha Pravesh', 'Satyanarayan Katha', 'Mundan', 'Namkaran', 'Rudrabhishek', 'Havan', 'Shanti Path', 'Anand Karaj', 'Nikah'] }),
        f('traditions', 'Traditions', 'multiselect', { filter: 'in', options: ['North Indian', 'South Indian', 'Marathi', 'Gujarati', 'Bengali', 'Arya Samaj', 'Sikh', 'Jain'] }),
        f('languages', 'Languages', 'multiselect', { filter: 'in', options: ['Hindi', 'Sanskrit', 'English', 'Marathi', 'Gujarati', 'Tamil', 'Telugu', 'Kannada', 'Bengali', 'Punjabi'] }),
        f('samagri_included', 'Puja samagri included', 'boolean', { filter: 'bool' }),
      ],
    }],
  },
  planner('event-managers', 'Event Managers', ['Event Managers'], 'End-to-end event management.'),
  planner('premium-planners', 'Premium Event Planners', ['Premium Event Planners'], 'Luxury and destination wedding planners.'),
  ...[
    ['jewelry-rental', 'Jewelry Rental', 'Bridal and occasion jewellery on rent.',
      ['Bridal sets', 'Kundan', 'Polki', 'Temple jewellery', 'Diamond (imitation)', 'Maang tikka & matha patti', 'Groom accessories']],
    ['rentals', 'Event Rentals', 'Tents, furniture, lighting and equipment on rent.',
      ['Tent / Shamiana', 'Chairs & tables', 'Sofas & lounge', 'Crockery', 'Lighting', 'Generators', 'Coolers / Heaters', 'Stage & trussing', 'Carpets']],
  ].map(([slug, label, description, items]) => ({
    slug, label, aliases: [label], description,
    priceUnit: 'rental from', priceField: 'starting_price',
    defaultCapacity: 3, slotMode: 'full_day', requiredDocs: [],
    sections: [{
      title: 'Rental details',
      fields: [
        f('starting_price', 'Rental starting price', 'money', { required: true, filter: 'range', min: 0, max: 100000000 }),
        f('items', 'What you rent out', 'multiselect', { required: true, filter: 'in', options: items }),
        f('security_deposit', 'Security deposit', 'select', { filter: 'in', options: ['None', 'Refundable deposit', 'ID proof only'] }),
        f('rental_duration_days', 'Standard rental duration (days)', 'number', { min: 1, max: 60 }),
        f('delivery_setup', 'Delivery & setup included', 'boolean', { filter: 'bool' }),
      ],
    }],
  })),
  {
    slug: 'choreography', label: 'Choreographers', aliases: ['Choreographers'],
    description: 'Sangeet and wedding choreography.',
    priceUnit: 'per song', priceField: 'price_per_song', altPriceField: 'package_price',
    defaultCapacity: 2, slotMode: 'full_day', requiredDocs: [],
    sections: [{
      title: 'Pricing & services',
      fields: [
        f('price_per_song', 'Price per song', 'money', { required: true, filter: 'range', min: 0, max: 1000000 }),
        f('package_price', 'Full sangeet package from', 'money', { filter: 'range', min: 0, max: 10000000 }),
        f('styles', 'Dance styles', 'multiselect', { filter: 'in', options: ['Bollywood', 'Classical', 'Hip-hop', 'Bhangra', 'Garba', 'Contemporary', 'Salsa / Couple dance'] }),
        f('online_sessions', 'Online sessions available', 'boolean', { filter: 'bool' }),
        f('travels_to_venue', 'On-site rehearsal & show management', 'boolean', { filter: 'bool' }),
      ],
    }],
  },
  {
    slug: 'invitations', label: 'Invitations & Gifts', aliases: ['Invitations & Gifts'],
    description: 'Wedding cards, e-invites, favours and hampers.',
    priceUnit: 'per piece', priceField: 'price_per_piece',
    defaultCapacity: 10, slotMode: 'full_day', requiredDocs: [],
    sections: [{
      title: 'Pricing & products',
      fields: [
        f('price_per_piece', 'Starting price per piece', 'money', { required: true, filter: 'range', min: 0, max: 100000 }),
        f('min_order_qty', 'Minimum order quantity', 'number', { filter: 'range', min: 1, max: 100000 }),
        f('products', 'Products', 'multiselect', { required: true, filter: 'in', options: ['Printed cards', 'Boxed invites', 'E-invites / Video invites', 'Return gifts', 'Gift hampers', 'Trousseau packing', 'Welcome kits'] }),
        f('lead_time_days', 'Production time (days)', 'number', { filter: 'range', min: 0, max: 180 }),
        f('ships_pan_india', 'Ships across India', 'boolean', { filter: 'bool' }),
      ],
    }],
  },
];

const bySlug = new Map(CATEGORY_SCHEMAS.map((c) => [c.slug, c]));
const byLabel = new Map();
for (const c of CATEGORY_SCHEMAS) {
  for (const name of [c.label, ...c.aliases]) byLabel.set(name.toLowerCase(), c);
}

/** Resolve a schema from a slug or a display label (vendors.category stores the label). */
export function getCategorySchema(slugOrLabel) {
  if (!slugOrLabel) return null;
  const key = String(slugOrLabel).trim();
  return bySlug.get(key) || byLabel.get(key.toLowerCase()) || null;
}

export function allFields(schema) {
  return schema.sections.flatMap((s) => s.fields);
}

const fail = (message) => Object.assign(new Error(message), { statusCode: 400 });

/**
 * Validate and normalise vendor-submitted listing details against a category schema.
 * Unknown keys are dropped; bad values throw a 400. Pass `partial` to skip required checks
 * (drafts). Returns { details, missing } where `missing` lists unfilled required labels.
 */
export function sanitizeCategoryDetails(schema, input = {}, { partial = true } = {}) {
  const details = {};
  const missing = [];

  for (const field of allFields(schema)) {
    let value = input[field.key];
    const empty = value === undefined || value === null || value === ''
      || (Array.isArray(value) && value.length === 0);

    if (empty) {
      if (field.required) missing.push(field.label);
      continue;
    }

    switch (field.type) {
      case 'money':
      case 'number': {
        value = Number(String(value).replace(/[₹,\s]/g, ''));
        if (!Number.isFinite(value)) throw fail(`${field.label} must be a number.`);
        if (field.type === 'number') value = Math.round(value);
        if (field.min !== undefined && value < field.min) throw fail(`${field.label} must be at least ${field.min}.`);
        if (field.max !== undefined && value > field.max) throw fail(`${field.label} must be at most ${field.max}.`);
        break;
      }
      case 'boolean':
        value = value === true || value === 'true' || value === 1 || value === '1';
        break;
      case 'select':
        if (!field.options.includes(value)) throw fail(`${field.label}: "${value}" is not a valid option.`);
        break;
      case 'multiselect': {
        if (!Array.isArray(value)) throw fail(`${field.label} must be a list.`);
        const bad = value.find((v) => !field.options.includes(v));
        if (bad !== undefined) throw fail(`${field.label}: "${bad}" is not a valid option.`);
        value = [...new Set(value)];
        break;
      }
      default: {
        value = String(value).trim().slice(0, 300);
        if (field.pattern && !new RegExp(field.pattern).test(value)) {
          throw fail(`${field.label} is not in the expected format.`);
        }
      }
    }
    details[field.key] = value;
  }

  if (details.min_guests && details.max_guests && details.min_guests > details.max_guests) {
    throw fail('Minimum guests cannot be more than maximum guests.');
  }
  if (!partial && missing.length) {
    throw fail(`Please fill: ${missing.join(', ')}.`);
  }
  return { details, missing };
}

/** Starting price shown on cards and used by the price filter / sort. */
export function deriveStartingPrice(schema, details) {
  const candidates = [schema.priceField, schema.altPriceField]
    .map((k) => (k ? Number(details[k]) : NaN))
    .filter((n) => Number.isFinite(n) && n > 0);
  return candidates.length ? candidates[0] : null;
}

export { EVENT_TYPES };
