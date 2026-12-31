import {
  executeQuery,
  executeQueryWithAutoPagination,
} from "@datocms/cda-client";
import { unstable_cache } from "next/cache";
import {
  AlgoliaFaqDocument,
  type AlgoliaFaqQueryVariables,
  AlgoliaNewsDocument,
  type AlgoliaNewsQueryVariables,
  AlgoliaPageDocument,
  type AlgoliaPageQueryVariables,
  AlgoliaResourceDocument,
  type AlgoliaResourceQueryVariables,
  AllFaqsSlugDocument,
  ArgomentoDocument,
  type ArgomentoQueryVariables,
  BreadcrumbTitlesDocument,
  DatiDocument,
  FaqDocument,
  FooterDocument,
  GuidelineDocument,
  HeaderDocument,
  MisuraDocument,
  type MisuraQueryVariables,
  NewsDocument,
  PageDocument,
  type PageQueryVariables,
  ResourceDocument,
  SharedCollectionsDocument,
  SitemapDatisDocument,
  SitemapFaqsDocument,
  SitemapNewsDocument,
  SitemapPagesDocument,
  SitemapResourcesDocument,
  SitemapSupportosDocument,
  StaticParamsNewsDocument,
  StaticParamsPagesDocument,
  StaticParamsResourcesDocument,
  StaticParamsSupportosDocument,
  SupportoDocument,
  UpdateDocument,
  type UpdateQueryVariables,
} from "@/graphql/generated";

// Cache revalidation time in seconds (2 minutes)
// const CACHE_REVALIDATION_TIME = 120;

if (!process.env.DATOCMS_API_TOKEN) {
  throw new Error(
    "DatoCMS API Token is not defined. Please check your .env file and next.config.js",
  );
}

const baseOptions = {
  token: process.env.DATOCMS_API_TOKEN,
  includeDrafts: process.env.DATOCMS_INCLUDE_DRAFTS === "true",
  environment: process.env.DATOCMS_ENVIRONMENT || "main",
};

function getOptions(referer: string) {
  const baseUrl =
    process.env.NEXT_PUBLIC_SITE_URL || "https://padigitale2026.gov.it";
  // The referer ends up in an HTTP header, which only accepts byte strings:
  // percent-encode anything outside printable ASCII (e.g. slugs from
  // non-Latin URLs) so lookups of unknown pages return 404 instead of 500.
  const safeReferer = referer.replace(/[^\x21-\x7e]+/g, encodeURIComponent);
  const refererUrl = `${baseUrl}/api/${safeReferer}`;

  return {
    ...baseOptions,
    referer: refererUrl,
    requestInitOptions: {
      referrer: refererUrl,
    },
  };
}

// Original cached functions
export const page = unstable_cache(
  async (slug: string) => {
    return await executeQuery(PageDocument, {
      ...getOptions(`fn_name:page|slug:${slug}`),
      variables: {
        slug: slug,
        index: "2",
      } as PageQueryVariables,
    });
  },
  ["page"],
  {
    tags: ["pages"],
  },
);

export const supporto = unstable_cache(
  async (slug: string) => {
    return await executeQuery(SupportoDocument, {
      ...getOptions(`fn_name:supporto|slug:${slug}`),
      variables: {
        slug: slug,
        index: "2",
      } as PageQueryVariables,
    });
  },
  ["faq"],
  {
    tags: ["faqs"],
  },
);

export const faq = unstable_cache(
  async (slug: string) => {
    return await executeQuery(FaqDocument, {
      ...getOptions(`fn_name:faq|slug:${slug}`),
      variables: {
        slug: slug,
        index: "2",
      } as PageQueryVariables,
    });
  },
  ["faq"],
  {
    tags: ["faqs"],
  },
);

export const getSharedCollections = unstable_cache(
  async () => {
    return await executeQueryWithAutoPagination(
      SharedCollectionsDocument,
      getOptions(`fn_name:getSharedCollections`),
    );
  },
  ["getSharedCollections"],
  {
    tags: [
      "news",
      "updates",
      "guidelines",
      "misura",
      "beneficiari",
      "promotores",
    ],
  },
);

export const getBreadcrumbTitles = unstable_cache(
  async () => {
    return await executeQueryWithAutoPagination(
      BreadcrumbTitlesDocument,
      getOptions(`fn_name:getBreadcrumbTitles`),
    );
  },
  ["getBreadcrumbTitles"],
  {
    tags: ["pages", "faqs", "supportos", "resources", "dati", "news"],
  },
);

export const news = unstable_cache(
  async (slug: string) => {
    return await executeQuery(NewsDocument, {
      ...getOptions(`fn_name:news|slug:${slug}`),
      variables: {
        slug: slug,
        index: "2",
      } as PageQueryVariables,
    });
  },
  ["news"],
  {
    tags: ["news"],
  },
);

export const dati = unstable_cache(
  async (slug: string) => {
    return await executeQuery(DatiDocument, {
      ...getOptions(`fn_name:dati|slug:${slug}`),
      variables: {
        slug: slug,
        index: "2",
      } as PageQueryVariables,
    });
  },
  ["dati"],
  {
    tags: ["dati"],
  },
);

export const resource = unstable_cache(
  async (slug: string) => {
    return await executeQuery(ResourceDocument, {
      ...getOptions(`fn_name:resource|slug:${slug}`),
      variables: {
        slug: slug,
        index: "2",
      } as PageQueryVariables,
    });
  },
  ["resource"],
  {
    tags: ["resources"],
  },
);

export const getFooter = unstable_cache(
  async () => {
    return await executeQuery(FooterDocument, getOptions(`fn_name:getFooter`));
  },
  ["getFooter"],
  {
    tags: ["footer"],
  },
);

export const getHeader = unstable_cache(
  async () => {
    return await executeQuery(HeaderDocument, getOptions(`fn_name:getHeader`));
  },
  ["getHeader"],
  {
    tags: ["header"],
  },
);

export type SitemapRecord = { slug?: string | null; _updatedAt: string };

// Each collection is fetched with its own auto-paginated query, because
// executeQueryWithAutoPagination does not support multiple selections.
async function fetchAllSitemapRecords(): Promise<SitemapRecord[]> {
  const options = getOptions(`fn_name:getSitemapPages`);
  const [pages, news, supportos, faqs, resources, datis] = await Promise.all([
    executeQueryWithAutoPagination(SitemapPagesDocument, options),
    executeQueryWithAutoPagination(SitemapNewsDocument, options),
    executeQueryWithAutoPagination(SitemapSupportosDocument, options),
    executeQueryWithAutoPagination(SitemapFaqsDocument, options),
    executeQueryWithAutoPagination(SitemapResourcesDocument, options),
    executeQueryWithAutoPagination(SitemapDatisDocument, options),
  ]);
  return [
    ...pages.allPages,
    // News with an external link redirect away: keep them out of the sitemap
    ...news.allNews.filter((n) => !n.externalLink),
    ...supportos.allSupportos,
    ...faqs.allFaqs,
    ...resources.allResources,
    ...datis.allDatis,
  ];
}

export const getSitemapPages = unstable_cache(
  async () => {
    return await fetchAllSitemapRecords();
  },
  ["getSitemapPages"],
  {
    tags: ["sitemap"],
  },
);

export const misura = unstable_cache(
  async (id: string) => {
    return await executeQuery(MisuraDocument, {
      ...getOptions(`fn_name:misura|id:${id}`),
      variables: {
        id: id,
        index: "2",
      } as MisuraQueryVariables,
    });
  },
  ["misura"],
  {
    tags: ["misura"],
  },
);

export const update = unstable_cache(
  async (id: string) => {
    return await executeQuery(UpdateDocument, {
      ...getOptions(`fn_name:update|id:${id}`),
      variables: {
        id: id,
        index: "2",
      } as UpdateQueryVariables,
    });
  },
  ["update"],
  {
    tags: ["update"],
  },
);

export const guideline = unstable_cache(
  async (id: string) => {
    return await executeQuery(GuidelineDocument, {
      ...getOptions(`fn_name:guideline|id:${id}`),
      variables: {
        id: id,
        index: "2",
      } as UpdateQueryVariables,
    });
  },
  ["guideline"],
  {
    tags: ["guidelines"],
  },
);

export const argomento = unstable_cache(
  async (id: string) => {
    return await executeQuery(ArgomentoDocument, {
      ...getOptions(`fn_name:argomento|id:${id}`),
      variables: {
        id: id,
        index: "2",
      } as ArgomentoQueryVariables,
    });
  },
  ["argomento"],
  {
    tags: ["argomento"],
  },
);

// Wrapper functions with useCache parameter
export async function pageWithOption(slug: string, useCache: boolean = true) {
  if (useCache) {
    return await page(slug);
  } else {
    return await executeQuery(PageDocument, {
      ...getOptions(`fn_name:page|slug:${slug}`),
      variables: {
        slug: slug,
        index: "2",
      } as PageQueryVariables,
    });
  }
}

export async function supportoWithOption(
  slug: string,
  useCache: boolean = true,
) {
  if (useCache) {
    return await supporto(slug);
  } else {
    return await executeQuery(SupportoDocument, {
      ...getOptions(`fn_name:supporto|slug:${slug}`),
      variables: {
        slug: slug,
        index: "2",
      } as PageQueryVariables,
    });
  }
}

// Slug lists for generateStaticParams (build time, auto-paginated, no cache).
export async function getAllFaqsSlug() {
  return await executeQueryWithAutoPagination(
    AllFaqsSlugDocument,
    getOptions(`fn_name:getAllFaqsSlug`),
  );
}

export async function getPagesStaticParams() {
  return await executeQueryWithAutoPagination(
    StaticParamsPagesDocument,
    getOptions(`fn_name:getPagesStaticParams`),
  );
}

export async function getNewsStaticParams() {
  return await executeQueryWithAutoPagination(
    StaticParamsNewsDocument,
    getOptions(`fn_name:getNewsStaticParams`),
  );
}

export async function getSupportosStaticParams() {
  return await executeQueryWithAutoPagination(
    StaticParamsSupportosDocument,
    getOptions(`fn_name:getSupportosStaticParams`),
  );
}

export async function getResourcesStaticParams() {
  return await executeQueryWithAutoPagination(
    StaticParamsResourcesDocument,
    getOptions(`fn_name:getResourcesStaticParams`),
  );
}

export async function faqWithOption(slug: string, useCache: boolean = true) {
  if (useCache) {
    return await faq(slug);
  } else {
    return await executeQuery(FaqDocument, {
      ...getOptions(`fn_name:faq|slug:${slug}`),
      variables: {
        slug: slug,
        index: "2",
      } as PageQueryVariables,
    });
  }
}

export async function newsWithOption(slug: string, useCache: boolean = true) {
  if (useCache) {
    return await news(slug);
  } else {
    return await executeQuery(NewsDocument, {
      ...getOptions(`fn_name:news|slug:${slug}`),
      variables: {
        slug: slug,
        index: "2",
      } as PageQueryVariables,
    });
  }
}

export async function datiWithOption(slug: string, useCache: boolean = true) {
  if (useCache) {
    return await dati(slug);
  } else {
    return await executeQuery(DatiDocument, {
      ...getOptions(`fn_name:dati|slug:${slug}`),
      variables: {
        slug: slug,
        index: "2",
      } as PageQueryVariables,
    });
  }
}

export async function resourceWithOption(
  slug: string,
  useCache: boolean = true,
) {
  if (useCache) {
    return await resource(slug);
  } else {
    return await executeQuery(ResourceDocument, {
      ...getOptions(`fn_name:resource|slug:${slug}`),
      variables: {
        slug: slug,
        index: "2",
      } as PageQueryVariables,
    });
  }
}

export async function getFooterWithOption(useCache: boolean = true) {
  if (useCache) {
    return await getFooter();
  } else {
    return await executeQuery(FooterDocument, getOptions(`fn_name:getFooter`));
  }
}

export async function getHeaderWithOption(useCache: boolean = true) {
  if (useCache) {
    return await getHeader();
  } else {
    return await executeQuery(HeaderDocument, getOptions(`fn_name:getHeader`));
  }
}

export async function getSitemapPagesWithOption(useCache: boolean = true) {
  if (useCache) {
    return await getSitemapPages();
  } else {
    return await fetchAllSitemapRecords();
  }
}

export async function misuraWithOption(id: string, useCache: boolean = true) {
  if (useCache) {
    return await misura(id);
  } else {
    return await executeQuery(MisuraDocument, {
      ...getOptions(`fn_name:misura|id:${id}`),
      variables: {
        id: id,
        index: "2",
      } as MisuraQueryVariables,
    });
  }
}

export async function updateWithOption(id: string, useCache: boolean = true) {
  if (useCache) {
    return await update(id);
  } else {
    return await executeQuery(UpdateDocument, {
      ...getOptions(`fn_name:update|id:${id}`),
      variables: {
        id: id,
        index: "2",
      } as UpdateQueryVariables,
    });
  }
}

export async function guidelineWithOption(
  id: string,
  useCache: boolean = true,
) {
  if (useCache) {
    return await guideline(id);
  } else {
    return await executeQuery(GuidelineDocument, {
      ...getOptions(`fn_name:guideline|id:${id}`),
      variables: {
        id: id,
        index: "2",
      } as UpdateQueryVariables,
    });
  }
}

export async function argomentoWithOption(
  id: string,
  useCache: boolean = true,
) {
  if (useCache) {
    return await argomento(id);
  } else {
    return await executeQuery(ArgomentoDocument, {
      ...getOptions(`fn_name:argomento|id:${id}`),
      variables: {
        id: id,
        index: "2",
      } as ArgomentoQueryVariables,
    });
  }
}

// ------------------------------------- //
// Funzioni di indicizzazione in Algolia //
// ------------------------------------- //

export async function getAlgoliaPage(id: string) {
  return executeQuery(AlgoliaPageDocument, {
    ...getOptions(`https://fn.getAlgoliaPage.org/${id}`),
    includeDrafts: false, // Forzato a false perche' indicizziamo solo record pubblicati.
    variables: {
      id: id,
    } as AlgoliaPageQueryVariables,
  });
}

export async function getAlgoliaResource(id: string) {
  return executeQuery(AlgoliaResourceDocument, {
    ...getOptions(`https://fn.getAlgoliaResource.org/${id}`),
    includeDrafts: false, // Forzato a false perche' indicizziamo solo record pubblicati.
    variables: {
      id: id,
    } as AlgoliaResourceQueryVariables,
  });
}

export async function getAlgoliaNews(id: string) {
  return executeQuery(AlgoliaNewsDocument, {
    ...getOptions(`https://fn.getAlgoliaNews.org/${id}`),
    includeDrafts: false, // Forzato a false perche' indicizziamo solo record pubblicati.
    variables: {
      id: id,
    } as AlgoliaNewsQueryVariables,
  });
}

export async function getAlgoliaFaq(id: string) {
  return executeQuery(AlgoliaFaqDocument, {
    ...getOptions(`https://fn.getAlgoliaFaq.org/${id}`),
    includeDrafts: false, // Forzato a false perche' indicizziamo solo record pubblicati.
    variables: {
      id: id,
    } as AlgoliaFaqQueryVariables,
  });
}
