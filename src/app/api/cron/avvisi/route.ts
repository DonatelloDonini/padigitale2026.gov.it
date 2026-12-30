import { algoliasearch } from "algoliasearch";
import { revalidateTag } from "next/cache";
import { AVVISI_CACHE_TAG, fetchAllAvvisi } from "@/lib/salesforce";

export const maxDuration = 60;

/**
 * Syncs the avvisi from Salesforce to Algolia (upsert + removal of stale ones).
 * Called daily by Vercel Schedules (`avvisi-sync` in `vercel.json`), which
 * sends a POST with the `Authorization: Bearer <CRON_SECRET>` header. It can
 * also be run from the Vercel dashboard, or manually with the same header,
 * but only on the production deployment.
 */
export async function POST(request: Request) {
  // Only production has the right Salesforce org, AVVISI_URL and index:
  // a sync from a preview or a local run would write wrong data to Algolia.
  if (process.env.VERCEL_ENV !== "production") {
    return Response.json({ message: "Forbidden" }, { status: 403 });
  }

  const secret = process.env.CRON_SECRET;

  if (!secret || request.headers.get("authorization") !== `Bearer ${secret}`) {
    return Response.json({ message: "Unauthorized" }, { status: 401 });
  }

  try {
    const { indexed, removed } = await syncAvvisi();
    // Refresh the cached list read by the site too.
    revalidateTag(AVVISI_CACHE_TAG, "max");
    return Response.json({
      message: `${indexed} avvisi indexed, ${removed} removed.`,
    });
  } catch (error) {
    console.error("Avvisi sync failed:", error);
    return Response.json({ message: `${error}` }, { status: 500 });
  }
}

async function syncAvvisi() {
  const appId = process.env.NEXT_PUBLIC_ALGOLIA_APP_ID;
  const writeKey = process.env.ALGOLIA_WRITE_API_KEY;
  const indexName = process.env.NEXT_PUBLIC_ALGOLIA_INDEX_NAME;

  if (!appId || !writeKey || !indexName) {
    throw Error(
      "NEXT_PUBLIC_ALGOLIA_APP_ID, ALGOLIA_WRITE_API_KEY and NEXT_PUBLIC_ALGOLIA_INDEX_NAME must be defined.",
    );
  }

  const client = algoliasearch(appId, writeKey);

  // Not getAvvisi: it returns [] on error, which would wipe the index below.
  const avvisi = await fetchAllAvvisi();

  if (avvisi.length === 0) {
    throw Error("Salesforce returned no avvisi, sync aborted");
  }

  await client.chunkedBatch({
    indexName,
    action: "partialUpdateObject",
    objects: avvisi.map((avviso) => ({
      objectID: avviso.id,
      url: avviso.url,
      title: avviso.name,
      content: avviso.oggettoBando,
      content_type: "avviso",
      beneficiari: avviso.beneficiari,
      misura: avviso.misura,
      status: avviso.status,
      start_date: avviso.startDate,
      end_date: avviso.endDate,
      ente_promotore: avviso.entePromotore,
    })),
  });

  // The filter is essential: the index also holds DatoCMS records.
  const existingIds: string[] = [];
  await client.browseObjects<{ objectID: string }>({
    indexName,
    browseParams: {
      filters: "content_type:avviso",
      attributesToRetrieve: ["objectID"],
    },
    aggregator: (res) => {
      for (const hit of res.hits) {
        existingIds.push(hit.objectID);
      }
    },
  });

  const currentIds = new Set(avvisi.map((avviso) => avviso.id));
  const objectIDs = existingIds.filter((id) => !currentIds.has(id));

  if (objectIDs.length > 0) {
    await client.deleteObjects({ indexName, objectIDs });
  }

  return { indexed: avvisi.length, removed: objectIDs.length };
}
