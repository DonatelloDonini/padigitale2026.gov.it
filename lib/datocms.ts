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
  const refererUrl = `${baseUrl}/api/${referer}`;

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
    await sendPostToBetterStack({
      message: "page called",
      level: "info",
      metadata: {
        function: "page",
        slug,
      },
    });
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
    await sendPostToBetterStack({
      message: "supporto called",
      level: "info",
      metadata: {
        function: "supporto",
        slug,
      },
    });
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
    await sendPostToBetterStack({
      message: "faq called",
      level: "info",
      metadata: {
        function: "faq",
        slug,
      },
    });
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
    await sendPostToBetterStack({
      message: "getSharedCollections called",
      level: "info",
      metadata: {
        function: "getSharedCollections",
      },
    });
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
    await sendPostToBetterStack({
      message: "getBreadcrumbTitles called",
      level: "info",
      metadata: {
        function: "getBreadcrumbTitles",
      },
    });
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
    await sendPostToBetterStack({
      message: "news called",
      level: "info",
      metadata: {
        function: "news",
        slug,
      },
    });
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
    await sendPostToBetterStack({
      message: "dati called",
      level: "info",
      metadata: {
        function: "dati",
        slug,
      },
    });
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
    await sendPostToBetterStack({
      message: "resource called",
      level: "info",
      metadata: {
        function: "resource",
        slug,
      },
    });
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
    await sendPostToBetterStack({
      message: "getFooter called",
      level: "info",
      metadata: {
        function: "getFooter",
      },
    });
    return await executeQuery(FooterDocument, getOptions(`fn_name:getFooter`));
  },
  ["getFooter"],
  {
    tags: ["footer"],
  },
);

export const getHeader = unstable_cache(
  async () => {
    await sendPostToBetterStack({
      message: "getHeader called",
      level: "info",
      metadata: {
        function: "getHeader",
      },
    });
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
    await sendPostToBetterStack({
      message: "getSitemapPages called",
      level: "info",
      metadata: {
        function: "getSitemapPages",
      },
    });
    return await fetchAllSitemapRecords();
  },
  ["getSitemapPages"],
  {
    tags: ["sitemap"],
  },
);

export const misura = unstable_cache(
  async (id: string) => {
    await sendPostToBetterStack({
      message: "msiura called",
      level: "info",
      metadata: {
        function: "misura",
        id,
      },
    });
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
    await sendPostToBetterStack({
      message: "update called",
      level: "info",
      metadata: {
        function: "update",
        id,
      },
    });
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
    await sendPostToBetterStack({
      message: "guideline called",
      level: "info",
      metadata: {
        function: "update",
        id,
      },
    });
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
    await sendPostToBetterStack({
      message: "argomento called",
      level: "info",
      metadata: {
        function: "argomento",
        id,
      },
    });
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
    await sendPostToBetterStack({
      message: "page called (no cache)",
      level: "info",
      metadata: {
        function: "page",
        slug,
        useCache: false,
      },
    });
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
    await sendPostToBetterStack({
      message: "supporto called (no cache)",
      level: "info",
      metadata: {
        function: "supporto",
        slug,
        useCache: false,
      },
    });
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
  await sendPostToBetterStack({
    message: "getAllFaqsSlug called (no cache)",
    level: "info",
    metadata: {
      function: "getAllFaqsSlug",
      useCache: false,
    },
  });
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
    await sendPostToBetterStack({
      message: "faq called (no cache)",
      level: "info",
      metadata: {
        function: "faq",
        slug,
        useCache: false,
      },
    });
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
    await sendPostToBetterStack({
      message: "news called (no cache)",
      level: "info",
      metadata: {
        function: "news",
        slug,
        useCache: false,
      },
    });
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
    await sendPostToBetterStack({
      message: "dati called (no cache)",
      level: "info",
      metadata: {
        function: "dati",
        slug,
        useCache: false,
      },
    });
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
    await sendPostToBetterStack({
      message: "resource called (no cache)",
      level: "info",
      metadata: {
        function: "resource",
        slug,
        useCache: false,
      },
    });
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
    await sendPostToBetterStack({
      message: "getFooter called (no cache)",
      level: "info",
      metadata: {
        function: "getFooter",
        useCache: false,
      },
    });
    return await executeQuery(FooterDocument, getOptions(`fn_name:getFooter`));
  }
}

export async function getHeaderWithOption(useCache: boolean = true) {
  if (useCache) {
    return await getHeader();
  } else {
    await sendPostToBetterStack({
      message: "getHeader called (no cache)",
      level: "info",
      metadata: {
        function: "getHeader",
        useCache: false,
      },
    });
    return await executeQuery(HeaderDocument, getOptions(`fn_name:getHeader`));
  }
}

export async function getSitemapPagesWithOption(useCache: boolean = true) {
  if (useCache) {
    return await getSitemapPages();
  } else {
    await sendPostToBetterStack({
      message: "getSitemapPages called (no cache)",
      level: "info",
      metadata: {
        function: "getSitemapPages",
        useCache: false,
      },
    });
    return await fetchAllSitemapRecords();
  }
}

export async function misuraWithOption(id: string, useCache: boolean = true) {
  if (useCache) {
    return await misura(id);
  } else {
    await sendPostToBetterStack({
      message: "misura called (no cache)",
      level: "info",
      metadata: {
        function: "misura",
        id,
        useCache: false,
      },
    });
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
    await sendPostToBetterStack({
      message: "update called (no cache)",
      level: "info",
      metadata: {
        function: "update",
        id,
        useCache: false,
      },
    });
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
    await sendPostToBetterStack({
      message: "guideline called (no cache)",
      level: "info",
      metadata: {
        function: "guideline",
        id,
        useCache: false,
      },
    });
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
    await sendPostToBetterStack({
      message: "argomento called (no cache)",
      level: "info",
      metadata: {
        function: "argomento",
        id,
        useCache: false,
      },
    });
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

export type JsonValue =
  string | number | boolean | null | JsonValue[] | { [key: string]: JsonValue };

/**
 * Sends a log message to Better Stack with metadata and caller information
 * @param data - The log data object containing:
 *   - message: The main log message
 *   - level: Optional log level ('info', 'warning', 'error')
 *   - metadata: Optional additional metadata to include in the log
 * @returns Promise<boolean> - Returns true if the log was sent successfully, false otherwise
 */
export async function sendPostToBetterStack(data: {
  message: string;
  level?: "info" | "warning" | "error";
  metadata?: Record<string, JsonValue>;
}) {
  // Get Better Stack configuration from environment variables
  const enable = process.env.BETTERSTACK_ENABLE === "true";
  const url = process.env.BETTERSTACK_URL;
  const token = process.env.BETTERSTACK_TOKEN;

  // Return false if configuration is missing
  if (!url || !token || !enable) {
    return false;
  }

  // Format current timestamp in UTC
  const now = new Date();
  const dt = now
    .toISOString()
    .replace("T", " ")
    .replace(/\.\d+Z$/, " UTC");

  // Get caller information from stack trace
  const stack = new Error().stack;

  // Get all stack lines, skipping the first line (Error:)
  const stackLines = stack?.split("\n").slice(1) || [];

  // Find the first line that doesn't contain internal Next.js or Node.js paths
  const relevantStack = stackLines
    .map((line) => line.trim().replace("at ", ""))
    .filter((line) => {
      // Only filter out pure Node.js internals
      const isInternal =
        line.includes("node:async_hooks") ||
        line.includes("AsyncLocalStorage") ||
        line.includes("unstable-cache.js");
      return !isInternal;
    })
    .slice(0, 6); // Take the first 6 relevant lines

  // Clean up each line in the stack
  const cleanStack = relevantStack.map(
    (line) =>
      line
        .replace("webpack-internal:///(rsc)/", "")
        .replace("webpack-internal:///(ssr)/", "")
        .replace("./", ""), // Remove leading ./
  );

  // Prepare the log payload
  const body = JSON.stringify({
    message: data.message,
    level: data.level || "info",
    metadata: {
      ...data.metadata,
      environment: process.env.NODE_ENV,
      timestamp: dt,
      user: process.env.BETTERSTACK_USER,
      callStack: cleanStack,
    },
  });

  // Send the log to Better Stack
  const response = await fetch(url, {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
      Authorization: `Bearer ${token}`,
    },
    body,
  });

  // Return true if the request was successful, false otherwise
  if (!response.ok) {
    return false;
  }
  return true;
}
