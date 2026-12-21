import type { Metadata } from "next";
import { getLocalityPageData } from "@/lib/website/localities-data";
import { LocalityExplorerView } from "@/components/website/locality-explorer-view";

export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title: "Explore Localities in Nagpur | Property Prices, Amenities & Projects",
  description:
    "Explore Manish Nagar, Dharampeth, Besa, Wardha Road, MIHAN and Somalwada with live property rates, rental yield, nearby schools, metro connectivity and RERA projects.",
};

export default async function LocalitiesIndexPage() {
  const data = await getLocalityPageData("manish-nagar");
  return (
    <LocalityExplorerView
      profile={data.profile}
      projects={data.projects}
      allLocalities={data.allLocalities}
    />
  );
}
