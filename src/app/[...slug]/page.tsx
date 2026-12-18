import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { type SeoOrFaviconTag, toNextMetadata } from "react-datocms";
import { getBlockData } from "@/lib/blockData";
import { getBreadcrumbs } from "@/lib/breadcrumbs";
import {
  generatePageStaticParams,
  getPageData,
  getSupportoData,
} from "@/lib/pageHelpers";
import { ModularContent } from "@/src/components/ModularContent";

// Gestione delle eccezioni per supporto
const supportoFaqExceptions = [
  "supporto/domande-frequenti/misure-e-avvisi",
  "supporto/domande-frequenti/utilizzo-piattaforma",
  "supporto/domande-frequenti/piani-di-migrazione",
  "supporto/domande-frequenti/fondo-innovazione",
  "supporto/domande-frequenti/generali",
  "supporto/domande-frequenti/classificazione-dati-e-servizi",
  "supporto/domande-frequenti/rendicontazione",
  "supporto/domande-frequenti/progetti",
  "supporto/domande-frequenti/questionari",
];

export async function generateMetadata({
  params,
}: {
  params: Promise<{ slug: string[] }>;
}): Promise<Metadata> {
  const { slug } = await params;
  const fullSlug = slug.join("/");

  const pageData = supportoFaqExceptions.includes(fullSlug)
    ? await getSupportoData(fullSlug)
    : await getPageData(fullSlug);

  if (!pageData) {
    return {
      title: "Pagina non trovata",
      description: "La pagina richiesta non esiste.",
    };
  }

  const { page } = pageData;
  const seo = page.seo;

  const nextSeo = toNextMetadata(seo as SeoOrFaviconTag[]);

  return nextSeo;
}

export async function generateStaticParams() {
  return await generatePageStaticParams();
}

export default async function Page({
  params,
}: {
  params: Promise<{ slug: string[] }>;
}) {
  const { slug } = await params;
  const fullSlug = slug.join("/");

  // Se è un'eccezione, usa getSupportoData
  if (supportoFaqExceptions.includes(fullSlug)) {
    const pageData = await getSupportoData(fullSlug);

    if (!pageData) return notFound();

    const { page } = pageData;

    return (
      <ModularContent
        content={{ page }}
        blockData={await getBlockData({ page })}
        pageContentType="supporto"
        breadcrumbs={await getBreadcrumbs(`/${slug.join("/")}`)}
      />
    );
  }

  // Per tutte le altre pagine, usa getPageData
  const pageData = await getPageData(fullSlug);

  if (!pageData) return notFound();

  const { page } = pageData;

  return (
    <ModularContent
      content={{ page }}
      blockData={await getBlockData({ page })}
      pageContentType="page"
      breadcrumbs={await getBreadcrumbs(`/${slug.join("/")}`)}
    />
  );
}
