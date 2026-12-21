import type { SharedCollectionsQuery } from "@/graphql/generated";
import { getSharedCollections } from "@/lib/datocms";

export type BlockData = {
  news: Pick<SharedCollectionsQuery, "allNews">;
  guidelines: Pick<SharedCollectionsQuery, "allGuidelines">;
  updates: Pick<SharedCollectionsQuery, "allUpdates">;
  misuras: Pick<SharedCollectionsQuery, "allMisuras">;
  enteBeneficiarios: Pick<SharedCollectionsQuery, "allEnteBeneficiarios">;
  entePromotores: Pick<SharedCollectionsQuery, "allEntePromotores">;
};

/** How many items of an ordered collection a page needs ("all" = everything). */
type Amount = number | "all";

export type BlockNeeds = {
  news: Amount;
  guidelines: boolean;
  updates: Amount;
  misuras: boolean;
  enteBeneficiarios: boolean;
  entePromotores: boolean;
};

const emptyNeeds = (): BlockNeeds => ({
  news: 0,
  guidelines: false,
  updates: 0,
  misuras: false,
  enteBeneficiarios: false,
  entePromotores: false,
});

const maxAmount = (a: Amount, b: Amount): Amount =>
  a === "all" || b === "all" ? "all" : Math.max(a, b);

const hasItems = (value: unknown) => Array.isArray(value) && value.length > 0;

/**
 * Walks the page data at any depth (blocks can be nested in structured text,
 * sidebars, tabs, ...) and records which shared collections its blocks read.
 * Rules mirror the consumers in src/components.
 */
export function collectBlockNeeds(content: unknown): BlockNeeds {
  const needs = emptyNeeds();

  const visit = (node: unknown) => {
    if (Array.isArray(node)) {
      for (const item of node) visit(item);
      return;
    }
    if (node === null || typeof node !== "object") return;

    const record = node as Record<string, unknown>;
    switch (record.__typename) {
      case "CardsGridNewsRecord":
        // CardsGrid: own news win; otherwise global news, sliced for latest_3/6
        if (!hasItems(record.news)) {
          const amount: Amount =
            record.newsSelection === "latest_3"
              ? 3
              : record.newsSelection === "latest_6"
                ? 6
                : "all";
          needs.news = maxAmount(needs.news, amount);
        }
        break;
      case "CardsGridGuidelineRecord":
        // CardsGrid: own guidelines win; otherwise all guidelines
        if (!hasItems(record.guidelines)) needs.guidelines = true;
        break;
      case "TableListUpdateRecord":
        // TableListUpdates: filters by institute first, then slices to 6 (showLastItems)
        needs.updates = maxAmount(
          needs.updates,
          record.showLastItems && !hasItems(record.filterByInstitute)
            ? 6
            : "all",
        );
        break;
      case "CardsListFilterRecord":
        needs.enteBeneficiarios = true;
        needs.entePromotores = true;
        break;
      case "AccordionsFilterRecord":
        needs.misuras = true;
        needs.enteBeneficiarios = true;
        break;
      case "LayoutSidebarFilterRecord":
        needs.enteBeneficiarios = true;
        break;
    }

    for (const value of Object.values(record)) visit(value);
  };

  visit(content);
  return needs;
}

const take = <T>(items: T[], amount: Amount): T[] =>
  amount === "all" ? items : items.slice(0, amount);

/** Pure: returns the subset of `collections` described by `needs`. */
export function selectBlockData(
  needs: BlockNeeds,
  collections: SharedCollectionsQuery,
): BlockData {
  return {
    news: { allNews: take(collections.allNews, needs.news) },
    guidelines: {
      allGuidelines: needs.guidelines ? collections.allGuidelines : [],
    },
    updates: { allUpdates: take(collections.allUpdates, needs.updates) },
    misuras: { allMisuras: needs.misuras ? collections.allMisuras : [] },
    enteBeneficiarios: {
      allEnteBeneficiarios: needs.enteBeneficiarios
        ? collections.allEnteBeneficiarios
        : [],
    },
    entePromotores: {
      allEntePromotores: needs.entePromotores
        ? collections.allEntePromotores
        : [],
    },
  };
}

export const emptyBlockData: BlockData = {
  news: { allNews: [] },
  guidelines: { allGuidelines: [] },
  updates: { allUpdates: [] },
  misuras: { allMisuras: [] },
  enteBeneficiarios: { allEnteBeneficiarios: [] },
  entePromotores: { allEntePromotores: [] },
};

/** Shared collections needed by the blocks of a page, trimmed to what they read. */
export async function getBlockData(content: unknown): Promise<BlockData> {
  const needs = collectBlockNeeds(content);
  if (
    needs.news === 0 &&
    needs.updates === 0 &&
    !needs.guidelines &&
    !needs.misuras &&
    !needs.enteBeneficiarios &&
    !needs.entePromotores
  ) {
    return emptyBlockData;
  }
  const collections = (await getSharedCollections()) as SharedCollectionsQuery;
  return selectBlockData(needs, collections);
}
