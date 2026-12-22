import { prisma } from "@/lib/prisma";
import type { LaunchLandingData } from "@/lib/website/launch-types";

function mapDbLaunch(
  l: Awaited<ReturnType<typeof prisma.launch.findFirst>> & object
): LaunchLandingData {
  const project = "project" in l ? (l.project as { id: string; name: string } | null) : null;
  const imagesRaw = "images" in l && l.images;
  const images = Array.isArray(imagesRaw) ? (imagesRaw as string[]) : [];

  return {
    id: l.id,
    slug: l.slug,
    name: l.name,
    description: l.description,
    location: l.location,
    city: l.city,
    status: l.status,
    launchDate: l.launchDate?.toISOString() ?? null,
    image: l.image,
    images: images.length > 0 ? images : l.image ? [l.image] : [],
    priceFrom: l.priceFrom ? Number(l.priceFrom) : null,
    priceTo: l.priceTo ? Number(l.priceTo) : null,
    builder: l.builder ?? project?.name ?? null,
    bhk: l.bhk,
    possession: l.possession,
    offer: l.offer,
    projectId: l.projectId,
    projectName: project?.name ?? null,
  };
}

export async function getLaunchBySlug(slug: string): Promise<LaunchLandingData | null> {
  const launch = await prisma.launch.findUnique({
    where: { slug },
    include: { project: { include: { builder: true } } },
  });
  if (!launch) return null;

  const mapped = mapDbLaunch(launch);
  mapped.builder = launch.builder ?? launch.project?.builder?.name ?? mapped.builder;
  mapped.projectName = launch.project?.name ?? null;
  return mapped;
}

export async function getAllLaunchSlugs(): Promise<string[]> {
  const rows = await prisma.launch.findMany({ select: { slug: true } });
  return rows.map((r) => r.slug);
}

export async function getSimilarLaunches(
  city: string,
  currentSlug: string,
  limit = 3
): Promise<LaunchLandingData[]> {
  const dbLaunches = await prisma.launch.findMany({
    where: {
      city: { contains: city },
      slug: { not: currentSlug },
    },
    take: limit,
    include: { project: { include: { builder: true } } },
  });

  return dbLaunches.map((l) => {
    const mapped = mapDbLaunch(l);
    mapped.builder = l.builder ?? l.project?.builder?.name ?? mapped.builder;
    mapped.projectName = l.project?.name ?? null;
    return mapped;
  });
}
