import type { Metadata } from "next";
import { PropertyDetail } from "@/components/property-detail";
import { photoUrl } from "@/lib/photo-url";
import { seedProperties } from "@/lib/seed";

interface Props {
  params: Promise<{ slug: string }>;
}

export const dynamicParams = false;
export const generateStaticParams = () => seedProperties.map((p) => ({ slug: p.id }));

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { slug } = await params;
  const p = seedProperties.find((x) => x.id === slug);
  if (!p) return {};
  return {
    title: `${p.title}, ${p.city}`,
    description: p.summary,
    openGraph: { title: p.title, description: p.summary, images: [photoUrl(p.images[0], 1100)] },
  };
}

export default async function PropertyPage({ params }: Props) {
  return <PropertyDetail id={(await params).slug} />;
}
