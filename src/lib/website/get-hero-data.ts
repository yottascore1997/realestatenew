import { prisma } from "@/lib/prisma";

export type HeroSearchData = {
  cities: string[];
  propertyTypes: { value: string; label: string; count: number }[];
  stats: {
    propertyCount: number;
    projectCount: number;
    launchCount: number;
    cityCount: number;
  };
};

const TYPE_LABELS: Record<string, string> = {
  APARTMENT: "Apartment",
  VILLA: "Villa",
  HOUSE: "Independent House",
  COMMERCIAL: "Commercial",
  LAND: "Plot / Land",
  PENTHOUSE: "Penthouse",
};

export async function getHeroSearchData(): Promise<HeroSearchData> {
  const [propertyCities, projectCities, propertyCount, projectCount, launchCount, typeGroups] =
    await Promise.all([
      prisma.property.findMany({ select: { city: true }, distinct: ["city"], where: { city: { not: "" } } }),
      prisma.project.findMany({ select: { city: true }, distinct: ["city"], where: { city: { not: "" } } }),
      prisma.property.count(),
      prisma.project.count(),
      prisma.launch.count(),
      prisma.property.groupBy({ by: ["type"], _count: { type: true } }),
    ]);

  const citySet = new Set<string>();
  [...propertyCities, ...projectCities].forEach(({ city }) => {
    if (city?.trim()) citySet.add(city.trim());
  });

  const cities = Array.from(citySet).sort((a, b) => a.localeCompare(b));

  const propertyTypes: HeroSearchData["propertyTypes"] = typeGroups
    .map(({ type, _count }) => ({
      value: type,
      label: TYPE_LABELS[type] ?? type,
      count: _count.type,
    }))
    .sort((a, b) => b.count - a.count);

  return {
    cities,
    propertyTypes,
    stats: {
      propertyCount,
      projectCount,
      launchCount,
      cityCount: cities.length,
    },
  };
}

export const HERO_BUDGET_OPTIONS = [
  { value: "", label: "Any Budget", minPrice: null, maxPrice: null },
  { value: "under-50l", label: "Under ₹50 L", minPrice: 0, maxPrice: 5000000 },
  { value: "50l-1cr", label: "₹50 L – ₹1 Cr", minPrice: 5000000, maxPrice: 10000000 },
  { value: "1cr-2cr", label: "₹1 Cr – ₹2 Cr", minPrice: 10000000, maxPrice: 20000000 },
  { value: "2cr-5cr", label: "₹2 Cr – ₹5 Cr", minPrice: 20000000, maxPrice: 50000000 },
  { value: "5cr-plus", label: "₹5 Cr+", minPrice: 50000000, maxPrice: null },
] as const;
