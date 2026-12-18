import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { type SeoOrFaviconTag, toNextMetadata } from "react-datocms";
import { getBlockData } from "@/lib/blockData";
import { getBreadcrumbs } from "@/lib/breadcrumbs";
import { faq, faqWithOption } from "@/lib/datocms";
import { generateFaqStaticParams } from "@/lib/pageHelpers";
import { ModularContent } from "@/src/components/ModularContent";

// Lista delle eccezioni che devono essere gestite come supporto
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

  // Costruisci il slug completo per il controllo delle eccezioni
  const fullSlugForCheck = `supporto/domande-frequenti/${fullSlug}`;

  // Se è un'eccezione, gestiscila come supporto
  if (supportoFaqExceptions.includes(fullSlugForCheck)) {
    const { getSupportoData } = await import("@/lib/pageHelpers");
    const exceptionSlug = `domande-frequenti/${fullSlug}`;
    const pageData = await getSupportoData(exceptionSlug);

    const seo = pageData?.page?.seo;
    if (seo) {
      return toNextMetadata(seo as SeoOrFaviconTag[]);
    }
  } else {
    const pageData = await faq(fullSlugForCheck);

    // Missing FAQ (unpublished/deleted): fall through to the not-found metadata
    const seo = pageData?.faq?.seo;
    if (seo) {
      return toNextMetadata(seo as SeoOrFaviconTag[]);
    }
  }

  return {
    title: "FAQ non trovata - PA digitale 2026",
    description: "La FAQ richiesta non esiste.",
  };
}

export async function generateStaticParams() {
  return await generateFaqStaticParams();
}

export default async function FaqPage({
  params,
}: {
  params: Promise<{ slug: string[] }>;
}) {
  const { slug } = await params;
  const fullSlug = slug.join("/");

  // Costruisci il slug completo per il controllo delle eccezioni
  const fullSlugForCheck = `supporto/domande-frequenti/${fullSlug}`;

  // Se è un'eccezione, gestiscila come supporto
  if (supportoFaqExceptions.includes(fullSlugForCheck)) {
    const { getSupportoData } = await import("@/lib/pageHelpers");
    // Per le eccezioni, passa solo domande-frequenti/misure-e-avvisi (senza il prefisso supporto/)
    const exceptionSlug = `domande-frequenti/${fullSlug}`;
    const pageData = await getSupportoData(exceptionSlug);

    if (!pageData) return notFound();

    const { page } = pageData;

    return (
      <ModularContent
        content={{ page }}
        blockData={await getBlockData({ page })}
        pageContentType="supporto"
        breadcrumbs={
          await getBreadcrumbs(`/supporto/domande-frequenti/${fullSlug}`)
        }
      />
    );
  }

  // Per le FAQ vere, usa getFaqData
  const pageData = await faqWithOption(fullSlugForCheck, false);

  if (!pageData?.faq) return notFound();

  const faq = pageData.faq;

  return (
    <ModularContent
      content={{ page: faq }}
      blockData={await getBlockData({ page: faq })}
      pageContentType="faq"
      breadcrumbs={
        await getBreadcrumbs(`/supporto/domande-frequenti/${fullSlug}`)
      }
    />
  );
}
