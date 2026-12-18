import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { type SeoOrFaviconTag, toNextMetadata } from "react-datocms";
import { getBlockData } from "@/lib/blockData";
import { getBreadcrumbs } from "@/lib/breadcrumbs";
import {
  generateResourceStaticParams,
  getResourceData,
} from "@/lib/pageHelpers";
import { ModularContent } from "@/src/components/ModularContent";

export async function generateMetadata({
  params,
}: {
  params: Promise<{ slug: string[] }>;
}): Promise<Metadata> {
  const { slug } = await params;
  const fullSlug = slug.join("/");

  const pageData = await getResourceData(fullSlug);

  if (!pageData) {
    return {
      title: "Risorsa non trovata - PA digitale 2026",
      description: "La risorsa richiesta non esiste.",
    };
  }

  const { page } = pageData;
  const seo = page.seo;

  const nextSeo = toNextMetadata(seo as SeoOrFaviconTag[]);

  return nextSeo;
}

export async function generateStaticParams() {
  return await generateResourceStaticParams();
}

export default async function ResourcePage({
  params,
}: {
  params: Promise<{ slug: string[] }>;
}) {
  const { slug } = await params;
  const fullSlug = slug.join("/");

  const pageData = await getResourceData(fullSlug);

  if (!pageData) return notFound();

  const { page } = pageData;

  return (
    <ModularContent
      content={{ page }}
      blockData={await getBlockData({ page })}
      pageContentType="resource"
      breadcrumbs={await getBreadcrumbs(`/guide-e-risorse/${fullSlug}`)}
    />
  );
}
