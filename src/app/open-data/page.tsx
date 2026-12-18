import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { type SeoOrFaviconTag, toNextMetadata } from "react-datocms";
import { getBlockData } from "@/lib/blockData";
import { getBreadcrumbs } from "@/lib/breadcrumbs";
import { getDatiData } from "@/lib/pageHelpers";
import { ModularContent } from "@/src/components/ModularContent";

export async function generateMetadata(): Promise<Metadata> {
  const pageData = await getDatiData("open-data");

  if (!pageData) {
    return {
      title: "Open Data - PA digitale 2026",
      description:
        "Dati aperti e trasparenti sui finanziamenti per la transizione digitale della PA.",
    };
  }

  const { page } = pageData;
  const seo = page.seo;

  const nextSeo = toNextMetadata(seo as SeoOrFaviconTag[]);

  return nextSeo;
}

export default async function OpenDataPage() {
  const pageData = await getDatiData("open-data");

  if (!pageData) return notFound();

  const { page } = pageData;

  return (
    <ModularContent
      content={{ page }}
      blockData={await getBlockData({ page })}
      pageContentType="dati"
      breadcrumbs={await getBreadcrumbs("/open-data")}
    />
  );
}
