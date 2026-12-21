import type { Metadata } from "next";
import { TriyardsScrollHomepage } from "@/components/triyards-scroll/triyards-scroll-homepage";

export const metadata: Metadata = {
  title: "Triyards Realty — Spaces That Shape Better Living",
  description:
    "Discover exceptional homes, investments and spaces. High-end developer and realty brand scroll experience for bespoke residences and prime assets in Mumbai.",
  keywords: [
    "Triyards Realty",
    "Luxury Real Estate Mumbai",
    "Bespoke Residences",
    "Worli Penthouses",
    "Bandra Luxury Homes",
    "Commercial Investments",
  ],
  openGraph: {
    title: "Triyards Realty — Spaces That Shape Better Living",
    description:
      "Discover exceptional homes, investments and spaces across Mumbai's prime corridors.",
    images: [
      {
        url: "https://images.unsplash.com/photo-1600596542815-ffad4c1539a9?auto=format&fit=crop&w=1200&q=80",
        width: 1200,
        height: 630,
        alt: "Triyards Realty",
      },
    ],
  },
};

export default function HomePage() {
  return <TriyardsScrollHomepage />;
}
