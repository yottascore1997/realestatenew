export interface PropertyItem {
  id: string;
  title: string;
  location: string;
  city: string;
  category: "Residential" | "Commercial" | "Investment" | "Penthouse";
  bhk: string;
  price: string;
  rawPrice: number;
  area: string;
  status: "Ready Possession" | "Under Construction" | "Exclusive Pre-Launch";
  image: string;
  badge?: string;
  description: string;
}

export interface FeaturedRoom {
  id: string;
  step: string;
  label: string;
  title: string;
  description: string;
  specs: string[];
  image: string;
}

export interface CategoryItem {
  id: string;
  title: string;
  subtitle: string;
  tagline: string;
  priceRange: string;
  image: string;
  highlights: string[];
}

export interface LocationHub {
  id: string;
  name: string;
  tag: string;
  description: string;
  capitalGrowth: string;
  connectivity: string;
  image: string;
  propertiesCount: number;
  lat: number;
  lng: number;
}

export interface StoryPillar {
  step: string;
  title: string;
  headline: string;
  description: string;
  points: string[];
}

export interface TourChapter {
  id: string;
  step: string;
  title: string;
  timestamp: number;
  duration: number;
}

export const HERO_TOUR_CHAPTERS: TourChapter[] = [
  { id: "aerial", step: "01", title: "Aerial Skyline & Exterior", timestamp: 0, duration: 4 },
  { id: "entrance", step: "02", title: "Porte-Cochère & Entrance", timestamp: 4, duration: 4 },
  { id: "lobby", step: "03", title: "Grand Italian Marble Lobby", timestamp: 8, duration: 4 },
  { id: "suite", step: "04", title: "Sky Residence Living Suite", timestamp: 12, duration: 4 },
  { id: "horizon", step: "05", title: "Private Deck & Ocean Horizon", timestamp: 16, duration: 4 },
];

export const HERO_DATA = {
  superTitle: "TRIYARDS REALTY • BESPOKE ADVISORY",
  titleLine1: "Spaces That Shape",
  titleLine2: "Better Living.",
  subtitle: "Discover exceptional homes, investments & spaces crafted for generational living.",
  ctaPrimary: "Explore Properties",
  ctaSecondary: "Book a Site Visit",
  backgroundImage: "https://images.unsplash.com/photo-1600596542815-ffad4c1539a9?auto=format&fit=crop&w=2400&q=85",
  stats: [
    { label: "Curated Portfolios", value: "₹2,400+ Cr" },
    { label: "Prime Corridors", value: "Mumbai & MMR" },
    { label: "Advisory Heritage", value: "Zero Compromise" },
  ],
};

export const BRAND_STORY_DATA = {
  statement1: "We don't just find properties.",
  statement2: "We find the right place for your next chapter.",
  paragraph1:
    "In a city of fleeting trends, Triyards Realty represents permanence. We curate architectural sanctuaries where lifestyle aspirations meet institutional-grade asset security.",
  paragraph2:
    "From off-market penthouses overlooking the Arabian Sea to high-yield commercial assets in emerging corridors, our private advisory delivers clarity, discretion, and uncompromised rigor.",
};

export const FEATURED_RESIDENCE_DATA: {
  title: string;
  tag: string;
  location: string;
  price: string;
  rooms: FeaturedRoom[];
} = {
  title: "The Lumina Skyvillas",
  tag: "FEATURED RESIDENCE",
  location: "Worli Sea Face, Mumbai",
  price: "₹18.5 Cr — ₹36 Cr",
  rooms: [
    {
      id: "exterior",
      step: "01",
      label: "Exterior",
      title: "Sculpted Skyline Presence",
      description: "Twin 62-storey glass pavilions engineered with aerodynamic curves, offering unobstructed 270-degree sea horizons.",
      specs: ["Unobstructed Sea Deck", "Private Double Elevators", "LEED Platinum Certified"],
      image: "https://images.unsplash.com/photo-1545324418-cc1a3fa10c00?auto=format&fit=crop&w=2000&q=85",
    },
    {
      id: "living",
      step: "02",
      label: "Living Room",
      title: "Double-Height Grand Living",
      description: "Soaring 14-foot floor-to-ceiling Italian Statuario marble spaces bathed in golden hour reflections.",
      specs: ["14ft Clear Ceilings", "Acoustically Treated Glass", "Bespoke Lighting Integration"],
      image: "https://images.unsplash.com/photo-1600210492486-724fe5c67fb0?auto=format&fit=crop&w=2000&q=85",
    },
    {
      id: "bedroom",
      step: "03",
      label: "Bedroom",
      title: "Master Sanctuary & Sea Suite",
      description: "Expansive master suite featuring walk-in Poliform dressing suites, private sunrise terrace, and spa baths.",
      specs: ["Walk-in Dressing Suites", "Sunset Balcony Deck", "Ensuite Rain Jacuzzi"],
      image: "https://images.unsplash.com/photo-1616594039964-ae9021a400a0?auto=format&fit=crop&w=2000&q=85",
    },
    {
      id: "amenities",
      step: "04",
      label: "Amenities",
      title: "Infinity Horizon & Private Club",
      description: "Cantilevered sky pool at level 50, private temperature-controlled cellar, wellness spa, and private helipad access.",
      specs: ["Level 50 Sky Pool", "Private Sommelier Lounge", "24/7 White-Glove Concierge"],
      image: "https://images.unsplash.com/photo-1571896349842-33c89424de2d?auto=format&fit=crop&w=2000&q=85",
    },
  ],
};

export const PROPERTY_CATEGORIES: CategoryItem[] = [
  {
    id: "residential",
    title: "RESIDENTIAL",
    subtitle: "Sanctuaries of Modern Luxury",
    tagline: "3, 4 & 5 BHK Waterfront Suites & Penthouses",
    priceRange: "₹4.5 Cr — ₹45 Cr",
    image: "https://images.unsplash.com/photo-1600585154340-be6161a56a0c?auto=format&fit=crop&w=1200&q=85",
    highlights: ["Sea-facing residences", "Private deck terraces", "Bespoke finishes"],
  },
  {
    id: "commercial",
    title: "COMMERCIAL",
    subtitle: "Grade-A Corporate Headquarters",
    tagline: "Flagship Corporate Towers & Trophy Retail",
    priceRange: "₹12 Cr — ₹180 Cr",
    image: "https://images.unsplash.com/photo-1486406146926-c627a92ad1ab?auto=format&fit=crop&w=1200&q=85",
    highlights: ["Institutional tenants", "High-efficiency floorplates", "Prime business corridors"],
  },
  {
    id: "investment",
    title: "INVESTMENT",
    subtitle: "High-Yield & Pre-Leased Assets",
    tagline: "Capital Growth Corridors & Secure 8-11% Yields",
    priceRange: "₹8 Cr — ₹95 Cr",
    image: "https://images.unsplash.com/photo-1512917774080-9991f1c4c750?auto=format&fit=crop&w=1200&q=85",
    highlights: ["Pre-leased returns", "Infrastructure-led growth", "RERA verified"],
  },
  {
    id: "villas",
    title: "VILLAS & ESTATES",
    subtitle: "Private Gated Sanctuaries",
    tagline: "Alibaug & Lonavala Acreage Estates",
    priceRange: "₹14 Cr — ₹65 Cr",
    image: "https://images.unsplash.com/photo-1613490493576-7fde63acd811?auto=format&fit=crop&w=1200&q=85",
    highlights: ["Private acreage", "Heated horizon pools", "Private jetty access"],
  },
];

export const LOCATION_EXPERIENCE: LocationHub[] = [
  {
    id: "andheri",
    name: "Andheri West",
    tag: "Cultural & Lifestyle Epicenter",
    description: "Vibrant coastal connectivity, Lokhandwala culture, high-end fine dining, and prime proximity to Versova and Juhu.",
    capitalGrowth: "+11.4% YoY",
    connectivity: "15 min to Airport • Metro Line 2A & 7",
    image: "https://images.unsplash.com/photo-1567684014761-b65e2e59b9eb?auto=format&fit=crop&w=1200&q=85",
    propertiesCount: 18,
    lat: 19.1363,
    lng: 72.8277,
  },
  {
    id: "bandra",
    name: "Bandra West",
    tag: "The Queen of Suburbs",
    description: "Celebrity enclaves, heritage promenades, Pali Hill tranquility, and walking proximity to Bandra-Worli Sea Link.",
    capitalGrowth: "+13.8% YoY",
    connectivity: "Sea Link to South Mumbai • BKC in 12 min",
    image: "https://images.unsplash.com/photo-1570129477492-45c003edd2be?auto=format&fit=crop&w=1200&q=85",
    propertiesCount: 24,
    lat: 19.0596,
    lng: 72.8295,
  },
  {
    id: "worli",
    name: "Worli & South Mumbai",
    tag: "Billionaire's Skyline",
    description: "Home to India's most prestigious towers, coastal road expressway access, and sweeping views of the Arabian horizon.",
    capitalGrowth: "+16.2% YoY",
    connectivity: "Coastal Road • 10 min to Nariman Point",
    image: "https://images.unsplash.com/photo-1506157786151-b8491531f063?auto=format&fit=crop&w=1200&q=85",
    propertiesCount: 16,
    lat: 19.0176,
    lng: 72.8188,
  },
  {
    id: "powai",
    name: "Powai Lakefront",
    tag: "The Silicon Valley of Mumbai",
    description: "Neo-classical European township planning, serene lakefront promenades, and seamless access to BKC and SEEPZ.",
    capitalGrowth: "+10.5% YoY",
    connectivity: "JVLR Corridor • Upcoming Metro Line 6",
    image: "https://images.unsplash.com/photo-1580587771525-78b9dba3b914?auto=format&fit=crop&w=1200&q=85",
    propertiesCount: 21,
    lat: 19.1197,
    lng: 72.9051,
  },
  {
    id: "thane",
    name: "Thane Platinum Corridor",
    tag: "Greenery Meets Metro Infrastructure",
    description: "Scenic Yeoor hills backdrop paired with mega-townships, world-class international schools, and prime corporate campuses.",
    capitalGrowth: "+12.1% YoY",
    connectivity: "Thane-Borivali Twin Tunnel • Metro Line 4",
    image: "https://images.unsplash.com/photo-1600607687939-ce8a6c25118c?auto=format&fit=crop&w=1200&q=85",
    propertiesCount: 32,
    lat: 19.2183,
    lng: 72.9781,
  },
];

export const WHY_TRIYARDS_STEPS: StoryPillar[] = [
  {
    step: "01",
    title: "DISCOVER",
    headline: "We understand what you're looking for.",
    description:
      "Every acquisition begins with an in-depth lifestyle audit. We delve into your family's spatial rituals, aesthetic inclinations, commute rhythms, and private capital objectives.",
    points: [
      "Bespoke Lifestyle Mapping",
      "Confidential Advisory Protocol",
      "Off-Market Portfolio Access",
    ],
  },
  {
    step: "02",
    title: "CURATE",
    headline: "We shortlist properties matching your requirement.",
    description:
      "We filter through thousands of listings to present only the top 1% that fulfill architectural integrity, light exposure, developer credibility, and generational value.",
    points: [
      "Top 1% Architectural Screen",
      "Developer Track Record Audit",
      "Floorplan Efficiency Analysis",
    ],
  },
  {
    step: "03",
    title: "VERIFY",
    headline: "We help you evaluate the opportunity.",
    description:
      "Our in-house legal and financial analysts conduct exhaustive title searches, RERA compliance audits, encumbrance verifications, and future capital yield models.",
    points: [
      "100% Clear Title Verification",
      "RERA & Structural Diligence",
      "Institutional Yield Modeling",
    ],
  },
  {
    step: "04",
    title: "MOVE",
    headline: "From discovery to site visit to decision.",
    description:
      "Experience private chauffeured site viewings, structured developer negotiations, seamless registration, and white-glove handover assistance.",
    points: [
      "Private Chauffeur Site Tours",
      "White-Glove Documentation",
      "Lifetime Asset Management",
    ],
  },
];

export const PROPERTY_GALLERY_DATA = {
  headline: "A place worth coming home to.",
  subtext: "Where architectural mastery creates an enduring sanctuary for modern dynasties.",
  images: [
    {
      src: "https://images.unsplash.com/photo-1600585154526-990dced4db0d?auto=format&fit=crop&w=2200&q=85",
      caption: "The Sunset Pavilion • Bespoke Architecture",
    },
    {
      src: "https://images.unsplash.com/photo-1600607687920-4e2a09cf159d?auto=format&fit=crop&w=2200&q=85",
      caption: "Double-Height Atrium • Natural Daylight Flow",
    },
    {
      src: "https://images.unsplash.com/photo-1600566753376-12c8ab7fb75b?auto=format&fit=crop&w=2200&q=85",
      caption: "Infinity Water Terrace • Seamless Horizons",
    },
  ],
};

export const INVESTMENT_METRICS = {
  title: "INVEST SMARTER",
  subtitle: "Data-Driven Wealth Preservation & Alpha Generation",
  pillars: [
    {
      number: "01",
      name: "Location",
      detail: "Arterial corridors with verified supply constraints and permanent high-value catchment.",
    },
    {
      number: "02",
      name: "Connectivity",
      detail: "Proximity to Mumbai Coastal Road, Trans-Harbour Link (MTHL) & Upcoming Metro Lines.",
    },
    {
      number: "03",
      name: "Demand",
      detail: "Sub-3% vacancy rates in Grade-A luxury corridors with persistent NRI & CXO demand.",
    },
    {
      number: "04",
      name: "Potential",
      detail: "Projected 12% - 16.5% annual blended returns through appreciation and rental yields.",
    },
  ],
  stats: [
    { label: "Portfolio Transacted", value: 2400, prefix: "₹", suffix: " Cr+", decimals: 0 },
    { label: "Avg Annual Return", value: 14.8, suffix: "%", decimals: 1 },
    { label: "Clear Title Rate", value: 100, suffix: "%", decimals: 0 },
    { label: "Ultra-HNI Families", value: 480, suffix: "+", decimals: 0 },
  ],
};

export const PROPERTIES_LISTING: PropertyItem[] = [
  {
    id: "prop-1",
    title: "The Worli Skydeck Penthouse",
    location: "Worli Sea Face",
    city: "Mumbai",
    category: "Penthouse",
    bhk: "4 BHK Duplex",
    price: "₹24.5 Cr",
    rawPrice: 245000000,
    area: "4,850 sq.ft",
    status: "Ready Possession",
    image: "https://images.unsplash.com/photo-1545324418-cc1a3fa10c00?auto=format&fit=crop&w=1200&q=85",
    badge: "Sea View",
    description: "Panoramic Arabian sea vistas, private splash pool, and 4 dedicated car parking bays.",
  },
  {
    id: "prop-2",
    title: "Pali Hill Manor Residences",
    location: "Bandra West",
    city: "Mumbai",
    category: "Residential",
    bhk: "3 & 4 BHK",
    price: "₹14.2 Cr",
    rawPrice: 142000000,
    area: "3,100 sq.ft",
    status: "Exclusive Pre-Launch",
    image: "https://images.unsplash.com/photo-1600585154340-be6161a56a0c?auto=format&fit=crop&w=1200&q=85",
    badge: "Bespoke Enclave",
    description: "Quiet green avenue living with private elevator access and Italian marble interiors.",
  },
  {
    id: "prop-3",
    title: "Apex Corporate One",
    location: "BKC (Bandra Kurla Complex)",
    city: "Mumbai",
    category: "Commercial",
    bhk: "Grade-A Suite",
    price: "₹38.0 Cr",
    rawPrice: 380000000,
    area: "7,500 sq.ft",
    status: "Ready Possession",
    image: "https://images.unsplash.com/photo-1486406146926-c627a92ad1ab?auto=format&fit=crop&w=1200&q=85",
    badge: "Pre-Leased 8.4%",
    description: "Pre-leased to Fortune 500 MNC with 9-year lock-in and high annual escalation.",
  },
  {
    id: "prop-4",
    title: "The Lakefront Pavilions",
    location: "Powai",
    city: "Mumbai",
    category: "Residential",
    bhk: "3 BHK Luxury",
    price: "₹6.8 Cr",
    rawPrice: 68000000,
    area: "2,050 sq.ft",
    status: "Under Construction",
    image: "https://images.unsplash.com/photo-1580587771525-78b9dba3b914?auto=format&fit=crop&w=1200&q=85",
    badge: "Lake Facing",
    description: "Floor-to-ceiling glass balconies overlooking Powai Lake, close to international schools.",
  },
  {
    id: "prop-5",
    title: "Mandwa Coastal Acreage Estate",
    location: "Alibaug",
    city: "Mumbai Coastal",
    category: "Investment",
    bhk: "5 BHK Villa",
    price: "₹28.0 Cr",
    rawPrice: 280000000,
    area: "2.5 Acres",
    status: "Ready Possession",
    image: "https://images.unsplash.com/photo-1613490493576-7fde63acd811?auto=format&fit=crop&w=1200&q=85",
    badge: "Private Jetty",
    description: "20-minute speedboat from Gateway of India, private coconut grove, and heated pool.",
  },
  {
    id: "prop-6",
    title: "One Platinum Tower",
    location: "Thane Platinum Corridor",
    city: "Mumbai MMR",
    category: "Residential",
    bhk: "3 & 4 BHK",
    price: "₹4.4 Cr",
    rawPrice: 44000000,
    area: "1,850 sq.ft",
    status: "Under Construction",
    image: "https://images.unsplash.com/photo-1600607687939-ce8a6c25118c?auto=format&fit=crop&w=1200&q=85",
    badge: "Metro Adjacent",
    description: "Direct access to Eastern Express Highway, Yeoor Hills views, 40,000 sq.ft club.",
  },
];
