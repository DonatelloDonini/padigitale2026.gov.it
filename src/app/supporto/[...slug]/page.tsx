import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { type SeoOrFaviconTag, toNextMetadata } from "react-datocms";
import { getBlockData } from "@/lib/blockData";
import { getBreadcrumbs } from "@/lib/breadcrumbs";
import {
  generateSupportoStaticParams,
  getPageData,
  getSupportoData,
} from "@/lib/pageHelpers";
import { ModularContent } from "@/src/components/ModularContent";

export async function generateMetadata({
  params,
}: {
  params: Promise<{ slug: string[] }>;
}): Promise<Metadata> {
  const { slug } = await params;
  const fullSlug = slug.join("/");

  const pageData =
    fullSlug === "domande-frequenti"
      ? await getPageData(`supporto/${fullSlug}`)
      : await getSupportoData(fullSlug);

  if (!pageData) {
    return {
      title: "Pagina di supporto non trovata - PA digitale 2026",
      description: "La pagina di supporto richiesta non esiste.",
    };
  }

  const { page } = pageData;
  const seo = page.seo;

  const nextSeo = toNextMetadata(seo as SeoOrFaviconTag[]);

  return nextSeo;
}

export async function generateStaticParams() {
  return await generateSupportoStaticParams();
}

export default async function SupportoPage({
  params,
}: {
  params: Promise<{ slug: string[] }>;
}) {
  const { slug } = await params;
  const fullSlug = slug.join("/");

  const pageData =
    fullSlug === "domande-frequenti"
      ? await getPageData(`supporto/${fullSlug}`)
      : await getSupportoData(fullSlug);

  if (!pageData) return notFound();

  const { page } = pageData;

  return (
    <ModularContent
      content={{ page }}
      blockData={await getBlockData({ page })}
      pageContentType="supporto"
      breadcrumbs={await getBreadcrumbs(`/supporto/${fullSlug}`)}
    />
  );
}
