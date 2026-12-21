import type { Metadata } from "next";
import { getLocalityPageData } from "@/lib/website/localities-data";
import { LocalityExplorerView } from "@/components/website/locality-explorer-view";

export const dynamic = "force-dynamic";

type PageProps = {
  params: Promise<{ slug: string }> | { slug: string };
};

export async function generateMetadata({ params }: PageProps): Promise<Metadata> {
  const resolved = await Promise.resolve(params);
  const { profile } = await getLocalityPageData(resolved.slug);
  return {
    title: `${profile.name}, ${profile.city} — Property Rates, Rental Yield & Projects | Triyards`,
    description: `Discover ${profile.name} (${profile.city}): avg property price ${profile.avgPriceRange}, rental yield ${profile.rentalYield}, nearby metro (${profile.nearbyMetro}), top schools, hospitals and verified new launches.`,
  };
}

export default async function LocalityDetailPage({ params }: PageProps) {
  const resolved = await Promise.resolve(params);
  const data = await getLocalityPageData(resolved.slug);

  return (
    <LocalityExplorerView
      profile={data.profile}
      projects={data.projects}
      allLocalities={data.allLocalities}
    />
  );
}
