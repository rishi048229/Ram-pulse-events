export interface ProfileData {
  businessName: string;
  phonePrefix: string;
  phone: string;
  email: string;
  city: string;
  aadhaarNumber: string;
  panNumber: string;
  description: string;
  category: string;
  businessType: string;
  experience: number;
  
  // Social presences
  instagramConnected: boolean;
  instagramUrl: string;
  facebookConnected: boolean;
  facebookUrl: string;
  youtubeConnected: boolean;
  youtubeUrl: string;
  websiteConnected: boolean;
  websiteUrl: string;

  // Service areas
  serviceAreas: string[];
  serviceRadius: number;
  eventTypesCovered: string[];

  // Portfolio
  portfolioImages: string[];
  coverPhotoIndex: number;

  // Verification Documents
  docs: {
    aadhaar: { status: 'Verified' | 'Pending' | 'Not uploaded'; url?: string };
    pan: { status: 'Verified' | 'Pending' | 'Not uploaded'; url?: string };
    gst: { status: 'Verified' | 'Pending' | 'Not uploaded'; url?: string };
    businessReg: { status: 'Verified' | 'Pending' | 'Not uploaded'; url?: string };
  };

  // Custom visual elements
  avatarUrl?: string;
}

export const INITIAL_PROFILE_MOCK: ProfileData = {
  businessName: 'Royal Caterers & Events',
  phonePrefix: '+91',
  phone: '9876543210',
  email: 'rajesh@royalcaterers.com',
  city: 'Pune',
  aadhaarNumber: '123456789012',
  panNumber: 'ABCDE1234F',
  description: 'Royal Caterers & Events is one of the premier bulk catering and event coordinators in Pune. Serving delicious multi-cuisine feasts for over 8 years, our specialty lies in grand weddings, corporate townhalls, and private themed birthday parties. We offer live pasta counters, mocktail lounges, and traditional satvik prasad food setups. Contact us today to customize your custom event buffet menu!',
  category: 'Catering',
  businessType: 'Sole Proprietor',
  experience: 8,

  instagramConnected: true,
  instagramUrl: 'https://instagram.com/royalcaterers_pune',
  facebookConnected: false,
  facebookUrl: '',
  youtubeConnected: true,
  youtubeUrl: 'https://youtube.com/c/royalcaterers_pune',
  websiteConnected: false,
  websiteUrl: '',

  serviceAreas: ['Kothrud', 'Wakad', 'Hinjewadi', 'Baner', 'Shivajinagar', 'Viman Nagar'],
  serviceRadius: 80,
  eventTypesCovered: ['Wedding', 'Corporate', 'Birthday', 'Engagement'],

  portfolioImages: [
    'https://images.unsplash.com/photo-1555244162-803834f70033?w=800&q=80', // Catering buffet
    'https://images.unsplash.com/photo-1504674900247-0877df9cc836?w=800&q=80', // Gourmet plates
    'https://images.unsplash.com/photo-1519225495810-7517c296517a?w=800&q=80', // Wedding decor table
    'https://images.unsplash.com/photo-1511795409834-ef04bbd61622?w=800&q=80', // Event setup
    'https://images.unsplash.com/photo-1464366400600-7168b8af9bc3?w=800&q=80', // Champagne toast
    'https://images.unsplash.com/photo-1530103862676-de8c9debad1d?w=800&q=80', // Corporate event high tea
  ],
  coverPhotoIndex: 0,

  docs: {
    aadhaar: { status: 'Verified', url: 'Aadhaar_Verification_Card.pdf' },
    pan: { status: 'Verified', url: 'PAN_Verification_Card.pdf' },
    gst: { status: 'Pending', url: 'GSTIN_Certificate_Draft.pdf' },
    businessReg: { status: 'Not uploaded' },
  },

  avatarUrl: 'https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?w=200&q=80',
};

export const MOCK_REVIEWS = [
  {
    id: 'rev-1',
    customerName: 'Priya Deshmukh',
    rating: 5,
    date: '2026-05-18',
    text: 'Royal Caterers managed our entire wedding catering of 500 guests perfectly. The live counters were the talk of the event! Highly professional staff and great taste.',
    reply: 'Thank you Priya! It was an absolute honor catering for your special wedding day. We are thrilled to hear the guests loved the mocktail counters!',
  },
  {
    id: 'rev-2',
    customerName: 'TechCorp India',
    rating: 5,
    date: '2026-04-30',
    text: 'Delivered top-class continental breakfast buffet and high tea for our annual meeting. Excellent packaging and prompt timing.',
    reply: '',
  },
  {
    id: 'rev-3',
    customerName: 'Amit Kulkarni',
    rating: 4,
    date: '2026-04-22',
    text: 'Hired them for a kids birthday party. Great theme-based cupcake display. Slightly high pricing, but the quality of service makes up for it.',
    reply: '',
  },
];
