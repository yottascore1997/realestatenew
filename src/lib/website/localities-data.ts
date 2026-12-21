import { prisma } from "@/lib/prisma";
import { PLACEHOLDER_LAUNCHES } from "@/lib/website/constants";

export interface LocalityAmenity {
  name: string;
  distance: string;
  kind: "school" | "hospital" | "mall" | "metro" | "park";
}

export interface LocalityLandmark {
  label: string;
  sub?: string;
  x: number;
  y: number;
  kind: "center" | "metro" | "hub" | "school" | "hospital" | "mall";
}

export interface LocalityProfile {
  slug: string;
  name: string;
  city: string;
  state: string;
  badge: string;
  rating: number;
  reviewCountLabel: string;
  distanceNote: string;
  description: string;
  heroImage: string;
  avgPriceRange: string;
  compactPrice: string;
  rentalYield: string;
  avgRent: string;
  yoyGrowth: string;
  connectivityScore: string;
  greenCover: string;
  nearbyMetro: string;
  amenities: LocalityAmenity[];
  reasons: string[];
  priceHistory: { year: string; pricePerSqft: number }[];
  livability: { label: string; score: number }[];
  mapLandmarks: LocalityLandmark[];
}

export interface LocalityProjectCard {
  id: string;
  slug: string;
  name: string;
  location: string;
  city: string;
  bhk: string;
  priceFrom: number | null;
  priceTo: number | null;
  image: string;
  href: string;
}

export const LOCALITIES_CATALOG: LocalityProfile[] = [
  {
    slug: "manish-nagar",
    name: "Manish Nagar",
    city: "Nagpur",
    state: "Maharashtra",
    badge: "Popular",
    rating: 4.6,
    reviewCountLabel: "1.2k reviews",
    distanceNote: "4.5 km from Central Nagpur",
    description:
      "A prime residential locality with excellent connectivity to Wardha Road, Airport, top CBSE schools and modern lifestyle hubs.",
    heroImage:
      "https://images.unsplash.com/photo-1545324418-cc1a3fa10c00?auto=format&fit=crop&w=1200&q=85",
    avgPriceRange: "₹6,500 – ₹8,500 /sq.ft",
    compactPrice: "₹6.5K – ₹8.5K",
    rentalYield: "2.5% – 3.5%",
    avgRent: "₹18K – ₹28K",
    yoyGrowth: "▲ 12% YoY",
    connectivityScore: "Excellent",
    greenCover: "High",
    nearbyMetro: "2.5 km",
    amenities: [
      { name: "DPS School", distance: "1.2 km", kind: "school" },
      { name: "Orange City Hospital", distance: "1.5 km", kind: "hospital" },
      { name: "Empress Mall", distance: "2.0 km", kind: "mall" },
      { name: "Jaiprakash Nagar Metro", distance: "2.5 km", kind: "metro" },
      { name: "Central Park", distance: "1.0 km", kind: "park" },
    ],
    reasons: [
      "Excellent connectivity to Wardha Road & Airport",
      "Top CBSE schools & multi-specialty healthcare nearby",
      "Steady 12% YoY capital value appreciation",
      "Peaceful, well-planned residential neighbourhood",
    ],
    priceHistory: [
      { year: "2022", pricePerSqft: 5100 },
      { year: "2023", pricePerSqft: 5650 },
      { year: "2024", pricePerSqft: 6350 },
      { year: "2025", pricePerSqft: 7050 },
      { year: "2026", pricePerSqft: 7650 },
    ],
    livability: [
      { label: "Connectivity & Transit", score: 9.2 },
      { label: "Schools & Education", score: 9.0 },
      { label: "Healthcare Access", score: 8.8 },
      { label: "Safety & Livability", score: 9.1 },
    ],
    mapLandmarks: [
      { label: "Manish Nagar", sub: "4.6 ★", x: 56, y: 54, kind: "center" },
      { label: "Wardha Road", x: 18, y: 78, kind: "metro" },
      { label: "Nagpur Central", x: 76, y: 20, kind: "metro" },
      { label: "Sitabuldi", x: 86, y: 48, kind: "hub" },
      { label: "DPS School", x: 26, y: 36, kind: "school" },
      { label: "Orange City Hosp.", x: 38, y: 66, kind: "hospital" },
      { label: "Metro Link", x: 74, y: 68, kind: "mall" },
    ],
  },
  {
    slug: "dharampeth",
    name: "Dharampeth",
    city: "Nagpur",
    state: "Maharashtra",
    badge: "Ultra-Prime",
    rating: 4.8,
    reviewCountLabel: "980 reviews",
    distanceNote: "2.0 km from Zero Mile",
    description:
      "Nagpur's prestigious heritage & luxury residential hub featuring tree-lined avenues, boutique high-rises and vibrant high-street retail.",
    heroImage:
      "https://images.unsplash.com/photo-1600585154340-be6161a56a0c?auto=format&fit=crop&w=1200&q=85",
    avgPriceRange: "₹11,000 – ₹15,500 /sq.ft",
    compactPrice: "₹11K – ₹15.5K",
    rentalYield: "3.0% – 3.8%",
    avgRent: "₹35K – ₹60K",
    yoyGrowth: "▲ 11% YoY",
    connectivityScore: "Prime",
    greenCover: "Lush",
    nearbyMetro: "0.9 km",
    amenities: [
      { name: "Bhavan's B.P. Vidya Mandir", distance: "1.4 km", kind: "school" },
      { name: "Wockhardt Heart Hospital", distance: "0.8 km", kind: "hospital" },
      { name: "Eternity & Traffic Park", distance: "1.1 km", kind: "mall" },
      { name: "Dharampeth College Metro", distance: "0.9 km", kind: "metro" },
      { name: "Ambazari Lake Garden", distance: "1.8 km", kind: "park" },
    ],
    reasons: [
      "Most sought-after luxury address in Central Nagpur",
      "Walkable access to Metro Station & Ambazari Lake",
      "High-street cafes, banks & flagship retail",
      "Strong resale liquidity & NRI buyer demand",
    ],
    priceHistory: [
      { year: "2022", pricePerSqft: 9200 },
      { year: "2023", pricePerSqft: 10100 },
      { year: "2024", pricePerSqft: 11200 },
      { year: "2025", pricePerSqft: 12400 },
      { year: "2026", pricePerSqft: 13600 },
    ],
    livability: [
      { label: "Connectivity & Transit", score: 9.5 },
      { label: "Schools & Education", score: 9.3 },
      { label: "Healthcare Access", score: 9.4 },
      { label: "Safety & Livability", score: 9.4 },
    ],
    mapLandmarks: [
      { label: "Dharampeth", sub: "4.8 ★", x: 52, y: 50, kind: "center" },
      { label: "Dharampeth Metro", x: 35, y: 32, kind: "metro" },
      { label: "Zero Mile Hub", x: 78, y: 30, kind: "hub" },
      { label: "Wockhardt Hosp.", x: 25, y: 65, kind: "hospital" },
      { label: "Ambazari Park", x: 72, y: 74, kind: "mall" },
    ],
  },
  {
    slug: "besa",
    name: "Besa",
    city: "Nagpur",
    state: "Maharashtra",
    badge: "Value Growth",
    rating: 4.5,
    reviewCountLabel: "840 reviews",
    distanceNote: "7.5 km from Central Nagpur",
    description:
      "Fast-expanding residential zone popular for spacious gated townships, modern 2 & 3 BHK communities and affordable luxury pricing.",
    heroImage:
      "https://images.unsplash.com/photo-1600596542815-ffad4c1539a9?auto=format&fit=crop&w=1200&q=85",
    avgPriceRange: "₹4,600 – ₹6,200 /sq.ft",
    compactPrice: "₹4.6K – ₹6.2K",
    rentalYield: "3.2% – 4.1%",
    avgRent: "₹14K – ₹22K",
    yoyGrowth: "▲ 14% YoY",
    connectivityScore: "High",
    greenCover: "High",
    nearbyMetro: "3.8 km",
    amenities: [
      { name: "Podar International School", distance: "1.6 km", kind: "school" },
      { name: "Aureus Institute of Medical", distance: "2.2 km", kind: "hospital" },
      { name: "DMart & Reliance Smart", distance: "0.7 km", kind: "mall" },
      { name: "Airport South Metro", distance: "3.8 km", kind: "metro" },
      { name: "Besa Community Park", distance: "0.6 km", kind: "park" },
    ],
    reasons: [
      "Best entry pricing for first-time homebuyers & young families",
      "Large gated societies with clubhouses & swimming pools",
      "10-minute drive to MIHAN IT Park & Nagpur Airport",
      "14% YoY appreciation driven by Outer Ring Road",
    ],
    priceHistory: [
      { year: "2022", pricePerSqft: 3600 },
      { year: "2023", pricePerSqft: 4050 },
      { year: "2024", pricePerSqft: 4550 },
      { year: "2025", pricePerSqft: 5100 },
      { year: "2026", pricePerSqft: 5650 },
    ],
    livability: [
      { label: "Connectivity & Transit", score: 8.6 },
      { label: "Schools & Education", score: 8.7 },
      { label: "Healthcare Access", score: 8.3 },
      { label: "Value for Money", score: 9.5 },
    ],
    mapLandmarks: [
      { label: "Besa", sub: "4.5 ★", x: 54, y: 52, kind: "center" },
      { label: "Airport South Metro", x: 24, y: 42, kind: "metro" },
      { label: "Manish Nagar", x: 28, y: 24, kind: "hub" },
      { label: "Podar Intl.", x: 75, y: 38, kind: "school" },
      { label: "MIHAN Link", x: 70, y: 76, kind: "mall" },
    ],
  },
  {
    slug: "wardha-road",
    name: "Wardha Road",
    city: "Nagpur",
    state: "Maharashtra",
    badge: "Metro Spine",
    rating: 4.7,
    reviewCountLabel: "1.1k reviews",
    distanceNote: "Airport & MIHAN Corridor",
    description:
      "Nagpur's premier growth corridor anchored by Metro Line 1, Dr. Babasaheb Ambedkar International Airport, AIIMS and MIHAN SEZ.",
    heroImage:
      "https://images.unsplash.com/photo-1512917774080-9991f1c4c750?auto=format&fit=crop&w=1200&q=85",
    avgPriceRange: "₹6,200 – ₹9,200 /sq.ft",
    compactPrice: "₹6.2K – ₹9.2K",
    rentalYield: "3.5% – 4.4%",
    avgRent: "₹22K – ₹36K",
    yoyGrowth: "▲ 15% YoY",
    connectivityScore: "Superb",
    greenCover: "Moderate",
    nearbyMetro: "0.5 km",
    amenities: [
      { name: "Narayana Vidyalayam", distance: "1.4 km", kind: "school" },
      { name: "AIIMS Nagpur", distance: "4.2 km", kind: "hospital" },
      { name: "Chinchbhavan Retail Hub", distance: "1.1 km", kind: "mall" },
      { name: "Airport / Ujjwal Nagar Metro", distance: "0.5 km", kind: "metro" },
      { name: "MIHAN Central Green", distance: "3.0 km", kind: "park" },
    ],
    reasons: [
      "Direct Metro connectivity along the entire Wardha Road stretch",
      "Strong corporate & medical tenant demand near AIIMS & MIHAN",
      "High rental yield & flagship Grade-A residential towers",
      "5 minutes from Nagpur International Airport",
    ],
    priceHistory: [
      { year: "2022", pricePerSqft: 4900 },
      { year: "2023", pricePerSqft: 5500 },
      { year: "2024", pricePerSqft: 6300 },
      { year: "2025", pricePerSqft: 7200 },
      { year: "2026", pricePerSqft: 8150 },
    ],
    livability: [
      { label: "Connectivity & Transit", score: 9.7 },
      { label: "Investment ROI", score: 9.5 },
      { label: "Healthcare Access", score: 9.2 },
      { label: "Safety & Livability", score: 8.9 },
    ],
    mapLandmarks: [
      { label: "Wardha Road", sub: "4.7 ★", x: 50, y: 50, kind: "center" },
      { label: "Ujjwal Nagar Metro", x: 30, y: 26, kind: "metro" },
      { label: "Nagpur Airport", x: 76, y: 36, kind: "hub" },
      { label: "AIIMS Nagpur", x: 64, y: 78, kind: "hospital" },
      { label: "Narayana School", x: 24, y: 70, kind: "school" },
    ],
  },
  {
    slug: "mihan",
    name: "MIHAN",
    city: "Nagpur",
    state: "Maharashtra",
    badge: "IT & SEZ Hub",
    rating: 4.6,
    reviewCountLabel: "760 reviews",
    distanceNote: "11 km from Central Nagpur",
    description:
      "Multi-modal International Cargo Hub & Airport at Nagpur — home to TCS, Infosys, HCL, AIIMS, and integrated smart townships.",
    heroImage:
      "https://images.unsplash.com/photo-1600607687939-ce8a6c25118c?auto=format&fit=crop&w=1200&q=85",
    avgPriceRange: "₹4,900 – ₹7,000 /sq.ft",
    compactPrice: "₹4.9K – ₹7.0K",
    rentalYield: "3.8% – 4.8%",
    avgRent: "₹18K – ₹30K",
    yoyGrowth: "▲ 16% YoY",
    connectivityScore: "Excellent",
    greenCover: "High",
    nearbyMetro: "1.8 km",
    amenities: [
      { name: "Delhi Public School MIHAN", distance: "1.5 km", kind: "school" },
      { name: "AIIMS Nagpur Campus", distance: "2.0 km", kind: "hospital" },
      { name: "First City High Street", distance: "1.2 km", kind: "mall" },
      { name: "Khapri Metro Station", distance: "1.8 km", kind: "metro" },
      { name: "Samruddhi Expressway Entry", distance: "2.4 km", kind: "park" },
    ],
    reasons: [
      "Highest long-term job & rental growth belt in Central India",
      "Direct access to Samruddhi Mahamarg & Khapri Metro",
      "Integrated smart townships by national developers",
      "Top institutional anchors: IIM Nagpur, AIIMS, TCS, Infosys",
    ],
    priceHistory: [
      { year: "2022", pricePerSqft: 3900 },
      { year: "2023", pricePerSqft: 4400 },
      { year: "2024", pricePerSqft: 5000 },
      { year: "2025", pricePerSqft: 5700 },
      { year: "2026", pricePerSqft: 6350 },
    ],
    livability: [
      { label: "Employment & Rental", score: 9.6 },
      { label: "Connectivity & Transit", score: 9.2 },
      { label: "Planned Infrastructure", score: 9.5 },
      { label: "Green Open Spaces", score: 9.1 },
    ],
    mapLandmarks: [
      { label: "MIHAN SEZ", sub: "4.6 ★", x: 52, y: 52, kind: "center" },
      { label: "Khapri Metro", x: 24, y: 34, kind: "metro" },
      { label: "AIIMS & IIM", x: 74, y: 28, kind: "hospital" },
      { label: "DPS MIHAN", x: 30, y: 74, kind: "school" },
      { label: "IT Park Campus", x: 78, y: 70, kind: "hub" },
    ],
  },
  {
    slug: "somalwada",
    name: "Somalwada",
    city: "Nagpur",
    state: "Maharashtra",
    badge: "Family Favourite",
    rating: 4.5,
    reviewCountLabel: "690 reviews",
    distanceNote: "5.2 km from Central Nagpur",
    description:
      "Established South Nagpur residential enclave sandwiched between Wardha Road & Besa, offering quiet streets and strong urban convenience.",
    heroImage:
      "https://images.unsplash.com/photo-1600210492486-724fe5c67fb0?auto=format&fit=crop&w=1200&q=85",
    avgPriceRange: "₹6,000 – ₹8,200 /sq.ft",
    compactPrice: "₹6.0K – ₹8.2K",
    rentalYield: "2.8% – 3.6%",
    avgRent: "₹19K – ₹30K",
    yoyGrowth: "▲ 11% YoY",
    connectivityScore: "Excellent",
    greenCover: "High",
    nearbyMetro: "1.6 km",
    amenities: [
      { name: "Somwar Bazar & Pride Schools", distance: "1.0 km", kind: "school" },
      { name: "Alexis & Care Hospitals", distance: "2.4 km", kind: "hospital" },
      { name: "Wardha Road High Street", distance: "1.3 km", kind: "mall" },
      { name: "Chhatrapati Square Metro", distance: "1.6 km", kind: "metro" },
      { name: "Somalwada Garden", distance: "0.7 km", kind: "park" },
    ],
    reasons: [
      "Seamless access to Wardha Road, Manish Nagar & Airport",
      "Ready social ecosystem of banks, markets & clinics",
      "Balanced mix of luxury 3 BHK flats and boutique floors",
      "Low congestion compared to central business districts",
    ],
    priceHistory: [
      { year: "2022", pricePerSqft: 4950 },
      { year: "2023", pricePerSqft: 5450 },
      { year: "2024", pricePerSqft: 6050 },
      { year: "2025", pricePerSqft: 6700 },
      { year: "2026", pricePerSqft: 7300 },
    ],
    livability: [
      { label: "Connectivity & Transit", score: 9.0 },
      { label: "Social Ecosystem", score: 9.1 },
      { label: "Healthcare Access", score: 8.7 },
      { label: "Safety & Livability", score: 9.0 },
    ],
    mapLandmarks: [
      { label: "Somalwada", sub: "4.5 ★", x: 54, y: 52, kind: "center" },
      { label: "Chhatrapati Metro", x: 26, y: 28, kind: "metro" },
      { label: "Manish Nagar", x: 74, y: 66, kind: "hub" },
      { label: "Pride School", x: 32, y: 68, kind: "school" },
    ],
  },
];

export function slugifyLocality(input: string): string {
  return input
    .toLowerCase()
    .trim()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-|-$/g, "");
}

function buildDynamicFallbackProfile(slug: string): LocalityProfile {
  const cleanName = slug
    .split("-")
    .filter(Boolean)
    .map((w) => w.charAt(0).toUpperCase() + w.slice(1))
    .join(" ") || "Manish Nagar";

  return {
    ...LOCALITIES_CATALOG[0],
    slug,
    name: cleanName,
    badge: "Emerging Hub",
    distanceNote: `Key residential hub · ${cleanName}`,
    description: `Explore verified residential towers, upcoming new launches, connectivity insights and rental yield potential in ${cleanName}.`,
    amenities: [
      { name: `${cleanName} International School`, distance: "1.4 km", kind: "school" },
      { name: "City Multi-Specialty Hospital", distance: "1.8 km", kind: "hospital" },
      { name: `${cleanName} Galleria Mall`, distance: "2.2 km", kind: "mall" },
      { name: "Nearest Metro Transit", distance: "2.0 km", kind: "metro" },
      { name: "Central Landscaped Park", distance: "0.9 km", kind: "park" },
    ],
    reasons: [
      `Direct connectivity from ${cleanName} to major IT & business hubs`,
      "RERA-registered residential projects with modern amenities",
      "Strong rental absorption and long-term capital growth",
      "Verified schools, hospitals and retail within 10 minutes",
    ],
    mapLandmarks: [
      { label: cleanName, sub: "4.6 ★", x: 54, y: 52, kind: "center" },
      { label: "Metro Link", x: 24, y: 34, kind: "metro" },
      { label: "Business District", x: 78, y: 28, kind: "hub" },
      { label: "Intl. School", x: 30, y: 72, kind: "school" },
      { label: "City Hospital", x: 74, y: 70, kind: "hospital" },
    ],
  };
}

export async function getLocalityPageData(slug: string): Promise<{
  profile: LocalityProfile;
  projects: LocalityProjectCard[];
  allLocalities: LocalityProfile[];
}> {
  const normalizedSlug = slugifyLocality(slug || "manish-nagar");
  const matched =
    LOCALITIES_CATALOG.find((l) => l.slug === normalizedSlug) ??
    buildDynamicFallbackProfile(normalizedSlug);

  // Query live DB projects & launches matching the locality or city
  let dbCards: LocalityProjectCard[] = [];
  try {
    const [dbProjects, dbLaunches] = await Promise.all([
      prisma.project.findMany({
        where: {
          OR: [
            { location: { contains: matched.name } },
            { city: { contains: matched.city } },
            { name: { contains: matched.name } },
          ],
        },
        orderBy: [{ featured: "desc" }, { createdAt: "desc" }],
        take: 4,
      }),
      prisma.launch.findMany({
        where: {
          OR: [
            { location: { contains: matched.name } },
            { city: { contains: matched.city } },
          ],
        },
        orderBy: [{ featured: "desc" }, { createdAt: "desc" }],
        take: 4,
      }),
    ]);

    const fromLaunches: LocalityProjectCard[] = dbLaunches.map((l) => ({
      id: l.id,
      slug: l.slug,
      name: l.name,
      location: l.location,
      city: l.city,
      bhk: l.bhk || "2 & 3 BHK Apartments",
      priceFrom: l.priceFrom ? Number(l.priceFrom) : null,
      priceTo: l.priceTo ? Number(l.priceTo) : null,
      image:
        l.image ||
        "https://images.unsplash.com/photo-1545324418-cc1a3fa10c00?auto=format&fit=crop&w=900&q=80",
      href: `/launches/${l.slug}`,
    }));

    const fromProjects: LocalityProjectCard[] = dbProjects.map((p) => ({
      id: p.id,
      slug: p.slug,
      name: p.name,
      location: p.location,
      city: p.city,
      bhk: p.totalUnits ? `${p.totalUnits} Units` : "2, 3 & 4 BHK Residences",
      priceFrom: p.priceFrom ? Number(p.priceFrom) : null,
      priceTo: p.priceTo ? Number(p.priceTo) : null,
      image:
        p.image ||
        "https://images.unsplash.com/photo-1600585154340-be6161a56a0c?auto=format&fit=crop&w=900&q=80",
      href: `/projects?search=${encodeURIComponent(p.name)}`,
    }));

    dbCards = [...fromLaunches, ...fromProjects].slice(0, 4);
  } catch {
    // Graceful fallback if DB is temporarily unavailable
  }

  // Pad to 4 cards cleanly with curated regional showcase projects so UI stays balanced
  const curatedFallback: LocalityProjectCard[] = PLACEHOLDER_LAUNCHES.map((ph, i) => ({
    id: `loc-${matched.slug}-${i}`,
    slug: ph.slug,
    name: ph.name,
    location: i === 0 ? matched.name : ph.location,
    city: matched.city,
    bhk: ph.bhk || "2 & 3 BHK Apartments",
    priceFrom: ph.priceFrom,
    priceTo: ph.priceTo ?? null,
    image: ph.image,
    href: `/launches/${ph.slug}`,
  }));

  const projects = [...dbCards, ...curatedFallback].slice(0, 4);

  return {
    profile: matched,
    projects,
    allLocalities: LOCALITIES_CATALOG,
  };
}
