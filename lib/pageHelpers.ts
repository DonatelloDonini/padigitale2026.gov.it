import {
  dati,
  faq,
  getAllFaqsSlug,
  getNewsStaticParams,
  getPagesStaticParams,
  getResourcesStaticParams,
  getSupportosStaticParams,
  news,
  page as pageQuery,
  resource,
  supporto,
} from "@/lib/datocms";

// Type guard that keeps only records with a non-empty slug
function hasSlug<T extends { slug?: string | null }>(
  item: T,
): item is T & { slug: string } {
  return Boolean(item.slug);
}

export type PageContentType =
  "page" | "faq" | "news" | "resource" | "supporto" | "dati";

// Helper per le pagine normali
export async function getPageData(slug: string) {
  const { page } = await pageQuery(slug);

  if (!page) return null;

  return { page };
}

// Helper per le FAQ
export async function getFaqData(slug: string) {
  // Cerca il slug completo (incluso il prefisso supporto/domande-frequenti/)
  const { faq: page } = await faq(`supporto/domande-frequenti/${slug}`);

  if (!page) return null;

  return { page };
}

// Helper per le notizie
export async function getNewsData(slug: string) {
  const { news: page } = await news(slug);

  if (!page) return null;

  return { page };
}

// Helper per le risorse
export async function getResourceData(slug: string) {
  // Cerca il slug completo (incluso il prefisso guide-e-risorse/)
  const { resource: page } = await resource(`guide-e-risorse/${slug}`);

  if (!page) return null;

  return { page };
}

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

// Helper per il supporto
export async function getSupportoData(slug: string) {
  // Cerca il slug completo (incluso il prefisso supporto/)
  const { supporto: page } = await supporto(`supporto/${slug}`);

  if (!page) return null;

  return { page };
}

// Helper per i dati (open-data)
export async function getDatiData(slug: string) {
  const { dati: page } = await dati(slug);

  if (!page) return null;

  return { page };
}

// Funzione per generare parametri statici specifici per le FAQ
export async function generateFaqStaticParams() {
  const faqs = await getAllFaqsSlug();

  return faqs.allFaqs
    .filter(hasSlug)
    .filter((faq) => !supportoFaqExceptions.includes(faq.slug))
    .map((faq) => ({
      slug: faq.slug.split("/").slice(2), // Rimuovi "supporto/domande-frequenti" dal slug
    }));
}

// Funzione per generare parametri statici specifici per il supporto
export async function generateSupportoStaticParams() {
  const supportos = await getSupportosStaticParams();

  return supportos.allSupportos.filter(hasSlug).map((supporto) => {
    let cleanSlug: string;

    if (supporto.slug.startsWith("supporto/")) {
      // Se il slug già inizia con "supporto/", rimuovi il prefisso
      cleanSlug = supporto.slug.replace("supporto/", "");
    } else {
      // Altrimenti usa il slug così com'è
      cleanSlug = supporto.slug;
    }

    return {
      slug: cleanSlug.split("/"),
    };
  });
}

// Funzione per generare parametri statici specifici per le notizie
export async function generateNewsStaticParams() {
  const news = await getNewsStaticParams();

  // News with an external link redirect away: no need to prerender them
  return news.allNews
    .filter(hasSlug)
    .filter((news) => !news.externalLink)
    .map((news) => {
      let cleanSlug: string;

      if (news.slug.startsWith("notizie/")) {
        // Se il slug già inizia con "notizie/", rimuovi il prefisso
        cleanSlug = news.slug.replace("notizie/", "");
      } else {
        // Altrimenti usa il slug così com'è
        cleanSlug = news.slug;
      }

      // Se il cleanSlug contiene ancora "/", prendi solo l'ultima parte
      if (cleanSlug.includes("/")) {
        cleanSlug = cleanSlug.split("/").pop() || cleanSlug;
      }

      return {
        slug: [cleanSlug],
        customUpdateDate: news.customUpdateDate,
      };
    });
}

// Funzione per generare parametri statici specifici per le risorse
export async function generateResourceStaticParams() {
  const resources = await getResourcesStaticParams();

  return resources.allResources.filter(hasSlug).map((resource) => {
    let cleanSlug: string;

    if (resource.slug.startsWith("guide-e-risorse/")) {
      // Se il slug già inizia con "guide-e-risorse/", rimuovi il prefisso
      cleanSlug = resource.slug.replace("guide-e-risorse/", "");
    } else {
      // Altrimenti usa il slug così com'è
      cleanSlug = resource.slug;
    }

    return {
      slug: cleanSlug.split("/"),
      customUpdateDate: resource.customUpdateDate,
    };
  });
}

// Funzione per generare parametri statici per le pagine normali
export async function generatePageStaticParams() {
  const pages = await getPagesStaticParams();

  return pages.allPages.filter(hasSlug).map((page) => ({
    slug: page.slug.split("/"),
    customUpdateDate: page.customUpdateDate,
  }));
}
