import type { Metadata } from "next";
import { notFound, redirect } from "next/navigation";
import { type SeoOrFaviconTag, toNextMetadata } from "react-datocms";
import { getBlockData } from "@/lib/blockData";
import { getBreadcrumbs } from "@/lib/breadcrumbs";
import { generateNewsStaticParams, getNewsData } from "@/lib/pageHelpers";
import { ModularContent } from "@/src/components/ModularContent";

export async function generateMetadata({
  params,
}: {
  params: Promise<{ slug: string[] }>;
}): Promise<Metadata> {
  const { slug } = await params;
  const fullSlug = slug.join("/");

  const pageData = await getNewsData(`novita/notizie/${fullSlug}`);

  if (!pageData) {
    return {
      title: "Notizia non trovata - PA digitale 2026",
      description: "La notizia richiesta non esiste.",
    };
  }

  const { page } = pageData;
  const seo = page.seo;

  const nextSeo = toNextMetadata(seo as SeoOrFaviconTag[]);

  return nextSeo;
}

export async function generateStaticParams() {
  return await generateNewsStaticParams();
}

export default async function NewsPage({
  params,
}: {
  params: Promise<{ slug: string[] }>;
}) {
  const { slug } = await params;
  const fullSlug = slug.join("/");

  const pageData = await getNewsData(`novita/notizie/${fullSlug}`);

  if (!pageData) return notFound();

  const { page } = pageData;

  // News pointing to an external page have no body: redirect (temporary,
  // editors may later add content and remove the link)
  if (page.externalLink) redirect(page.externalLink);

  return (
    <ModularContent
      content={{ page }}
      blockData={await getBlockData({ page })}
      pageContentType="news"
      breadcrumbs={await getBreadcrumbs(`/novita/notizie/${fullSlug}`)}
    />
  );
}
