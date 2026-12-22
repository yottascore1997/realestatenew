import { Prisma } from "@prisma/client";
import { prisma } from "@/lib/prisma";
import {
  PropertiesPageContent,
  type PropertyListing,
} from "@/components/website/properties-page-content";
import { getHeroSearchData } from "@/lib/website/get-hero-data";

export const dynamic = "force-dynamic";

type PropertyWithProject = Prisma.PropertyGetPayload<{ include: { project: true } }>;

function parseAmenities(raw: unknown): string[] {
  if (!Array.isArray(raw)) return [];
  return raw.filter((a): a is string => typeof a === "string");
}

function toListing(p: PropertyWithProject): PropertyListing {
  const created = new Date(p.createdAt);
  const daysOld = (Date.now() - created.getTime()) / (1000 * 60 * 60 * 24);
  const images = parseAmenities(p.images);

  return {
    id: p.id,
    slug: p.slug,
    title: p.title,
    address: p.address,
    city: p.city,
    price: Number(p.price),
    type: p.type,
    status: p.status,
    bedrooms: p.bedrooms,
    bathrooms: p.bathrooms,
    sqft: p.sqft,
    image: p.image,
    featured: p.featured,
    isNewLaunch: daysOld <= 90 && !p.featured,
    photoCount: images.length > 0 ? images.length : 8 + (p.bedrooms % 5),
    amenities: parseAmenities(p.amenities),
    createdAt: created.toISOString(),
  };
}

export default async function PropertiesPage({
  searchParams,
}: {
  searchParams: {
    search?: string;
    type?: string;
    status?: string;
    budget?: string;
  };
}) {
  const heroData = await getHeroSearchData();
  const rows = await prisma.property.findMany({
    orderBy: [{ featured: "desc" }, { createdAt: "desc" }],
    include: { project: true },
  });
  const properties: PropertyListing[] = rows.map(toListing);

  return (
    <PropertiesPageContent
      properties={properties}
      cities={heroData.cities}
      initialFilters={{
        search: searchParams.search,
        type: searchParams.type,
        status: searchParams.status,
        budget: searchParams.budget,
      }}
    />
  );
}
