import { unstable_cache } from "next/cache";
import { connectToSalesforce, getSalesforceConfig } from "./salesforce-auth";
import type { PAdigitale2026 } from "./salesforce-schema";

export type Sort = "ASC" | "DESC";

type FundingProgram =
  PAdigitale2026["SObjects"]["outfunds__Funding_Program__c"]["Fields"] & {
    // Campi letti dal sito che possono mancare nello schema esportato.
    Fondi_disponibili__c?: number | null;
    Fondi_disponibili_Padre_1__c?: number | null;
    Fondi_disponibili_Padre_2__c?: number | null;
    Platea_potenziale__c?: string | null;
    Oggetto_Bando__c?: string | null;
  };

function toAvviso(record: FundingProgram, misura?: string | null) {
  return {
    id: record.Id,
    name: record.Name,
    startDate: record.outfunds__Start_Date__c,
    endDate: record.outfunds__End_Date__c,
    status: record.outfunds__Status__c,
    entePromotore: record.Ente_Promotore_CMS__c,
    fondiDisponibili: record.Fondi_disponibili__c,
    fondiDisponibili1: record.Fondi_disponibili_Padre_1__c,
    fondiDisponibili2: record.Fondi_disponibili_Padre_2__c,
    totalProgramAmount: record.outfunds__Total_Program_Amount__c,
    beneficiari: record.Enti_Beneficiari_CMS__c?.split(";"),
    plateaPotenziale: record.Platea_potenziale__c,
    oggettoBando: record.Oggetto_Bando__c,
    url: `${process.env.AVVISI_URL}?id=${record.Id}`,
    misura,
  };
}

export type Avviso = ReturnType<typeof toAvviso>;

/** Cache tag of the avvisi list; revalidate it when avvisi change. */
export const AVVISI_CACHE_TAG = "avvisi";

/** Seconds after which the cached avvisi list is refreshed in background. */
const AVVISI_CACHE_REVALIDATE = 3600;

/**
 * Fetches all avvisi from Salesforce, with the name of their parent misura.
 * Throws on failure, so errors are never cached.
 */
async function fetchAllAvvisi(): Promise<Avviso[]> {
  const conn = await connectToSalesforce();

  const records = await conn
    .sobject("outfunds__Funding_Program__c")
    .find<FundingProgram>({})
    .autoFetch(true);

  const misure = records.filter(
    (r) => r.outfunds__Parent_Funding_Program__c === null,
  );

  return records
    .filter((r) => r.outfunds__Parent_Funding_Program__c !== null)
    .map((r) =>
      toAvviso(
        r,
        misure.find(({ Id }) => r.outfunds__Parent_Funding_Program__c === Id)
          ?.Name,
      ),
    );
}

/**
 * Returns all avvisi from the Next.js data cache, falling back to Salesforce.
 *
 * The whole list is cached once and filtered in memory by the callers. The
 * cache key includes the Salesforce org host because environments connected
 * to different orgs (e.g. production and a sandbox) may share the cache.
 */
function getCachedAvvisi(): Promise<Avviso[]> {
  const orgHost = new URL(getSalesforceConfig().loginUrl).host;
  return unstable_cache(fetchAllAvvisi, ["avvisi", orgHost], {
    tags: [AVVISI_CACHE_TAG],
    revalidate: AVVISI_CACHE_REVALIDATE,
  })();
}

/**
 * Retrieves the avvisi, sorted by end date.
 * @param n Maximum number of avvisi to return. If 0, returns all of them.
 * @param sort Sort order by end date, ASC or DESC.
 * @param beneficiari If set, keeps only avvisi for these beneficiaries.
 * @param useCache If false, reads straight from Salesforce (default: true).
 * @returns The avvisi, or an empty array on error.
 */
export async function getAvvisi(
  n: number = 0,
  sort: Sort = "DESC",
  beneficiari?: string[],
  useCache: boolean = true,
): Promise<Avviso[]> {
  try {
    let avvisi = useCache ? await getCachedAvvisi() : await fetchAllAvvisi();

    if (beneficiari && beneficiari.length > 0) {
      const wanted = beneficiari.map((b) => b.trim().toLowerCase());
      avvisi = avvisi.filter((avviso) =>
        avviso.beneficiari?.some((b) =>
          wanted.includes(b.trim().toLowerCase()),
        ),
      );
    }

    // Sort a copy: the cached array must not be mutated.
    const sorted = [...avvisi].sort((a, b) => {
      const dateA = new Date(a.endDate || "").getTime();
      const dateB = new Date(b.endDate || "").getTime();
      return sort === "ASC" ? dateA - dateB : dateB - dateA;
    });

    return n > 0 ? sorted.slice(0, n) : sorted;
  } catch (error) {
    console.error(error);
    return [];
  }
}
