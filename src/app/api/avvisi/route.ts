import type { NextRequest } from "next/server";
import { getAvvisi } from "@/lib/salesforce";

export const runtime = "nodejs";

// Bounds for the public query parameters, to keep the CDN cache key space small.
const MAX_LIMIT = 100;
const MAX_BENEFICIARI = 20;
const MAX_BENEFICIARIO_LENGTH = 200;

// Avvisi are in the Next.js data cache for one hour; a short CDN cache
// absorbs bursts.
const CACHE_CONTROL = "public, s-maxage=300, stale-while-revalidate=600";

/**
 * Public read endpoint for the announcements grid.
 *
 * Query parameters:
 * - `limit`: maximum number of avvisi to return; 0 or missing returns all.
 * - `beneficiario`: repeatable, filters avvisi by beneficiary label.
 *
 * A Route Handler is used instead of a Server Action because its URL is
 * stable across deployments, so clients built by an older deployment keep
 * working after a new one goes live.
 */
export async function GET(request: NextRequest) {
  if (!process.env.AVVISI_URL) {
    console.error("AVVISI_URL must be defined.");
    return Response.json([], { status: 500 });
  }

  const { searchParams } = request.nextUrl;

  const parsedLimit = Number.parseInt(searchParams.get("limit") ?? "", 10);
  const limit = Number.isNaN(parsedLimit)
    ? 0
    : Math.min(Math.max(parsedLimit, 0), MAX_LIMIT);

  const beneficiari = searchParams
    .getAll("beneficiario")
    .map((label) => label.trim())
    .filter((label) => label && label.length <= MAX_BENEFICIARIO_LENGTH)
    .slice(0, MAX_BENEFICIARI);

  // getAvvisi logs and returns an empty array on failure, so empty results
  // are not cached at the edge to avoid pinning a transient Salesforce error.
  const avvisi = await getAvvisi(limit, "DESC", beneficiari);

  return Response.json(avvisi, {
    headers: {
      "Cache-Control": avvisi.length > 0 ? CACHE_CONTROL : "no-store",
    },
  });
}
